use std::collections::{BTreeMap, BTreeSet, HashSet, VecDeque};
use std::time::Instant;

use lumen_core::error::{FailureReason, LumenError, LumenResult};
use lumen_core::limits::Limits;
use lumen_core::model::{ProblemModel, Quantity};
use lumen_core::trace::{
    CandidateSolution, CheckOutcome, EquationSolution, InequalitySolution, SearchMetadata,
    SolutionAssignment, Step, StepResult, TransformRecord,
};
use lumen_core::value::{rational_to_f64, FloatValue, Value};
use lumen_expr::{
    eval_expression_exact, eval_expression_float, eval_inequality_exact, eval_inequality_float,
    parse_equation, parse_expression, parse_inequality, Equation, EvalEnv, EvalValue, Expr,
};
use lumen_knowledge::Rule;
use lumen_units::{Dimension, Scale, Unit, UnitRegistry};
use serde_json::json;

use crate::context::SolverContext;

#[derive(Clone, Debug, PartialEq)]
pub struct FactValue {
    pub value: Value,
    pub dimension: Dimension,
}

pub fn quantity_fact(quantity: &Quantity, registry: &UnitRegistry) -> LumenResult<FactValue> {
    let unit = match &quantity.unit {
        Some(symbol) if !symbol.trim().is_empty() => Some(registry.parse(symbol).map_err(|error| {
            LumenError::invalid_model(format!(
                "invalid unit '{}' for '{}': {error}",
                symbol, quantity.symbol
            ))
        })?),
        _ => None,
    };
    let declared = match &quantity.dimension {
        Some(text) if !text.trim().is_empty() => Some(Dimension::parse(text).map_err(|error| {
            LumenError::invalid_model(format!(
                "invalid dimension '{}' for '{}': {error}",
                text, quantity.symbol
            ))
        })?),
        _ => None,
    };
    let dimension = match (&unit, &declared) {
        (Some(unit), Some(declared)) => {
            if unit.dimension != *declared {
                return Err(LumenError::invalid_model(format!(
                    "unit '{}' has dimension {} but '{}' declares {}",
                    unit.symbol, unit.dimension, quantity.symbol, declared
                )));
            }
            unit.dimension.clone()
        }
        (Some(unit), None) => unit.dimension.clone(),
        (None, Some(declared)) => declared.clone(),
        (None, None) => Dimension::dimensionless(),
    };
    let value = match &unit {
        Some(unit) => convert_to_base(&quantity.value, unit)?,
        None => quantity.value.clone(),
    };
    Ok(FactValue { value, dimension })
}

fn convert_to_base(value: &Value, unit: &Unit) -> LumenResult<Value> {
    let base = Unit::linear("base", unit.dimension.clone(), Scale::one());
    match value {
        Value::Rational(rational) => {
            if let Ok(converted) = unit.convert_exact(rational, &base) {
                return Ok(Value::Rational(converted));
            }
            let as_f64 = rational_to_f64(rational).unwrap_or(f64::NAN);
            let converted = unit.convert_f64(as_f64, &base).map_err(|error| {
                LumenError::invalid_model(format!("unit conversion failed: {error}"))
            })?;
            Ok(Value::float(converted))
        }
        Value::Float(float) => {
            let converted = unit.convert_f64(float.value, &base).map_err(|error| {
                LumenError::invalid_model(format!("unit conversion failed: {error}"))
            })?;
            Ok(Value::Float(FloatValue::with_tolerances(
                converted,
                float.abs_tol,
                float.rel_tol,
            )))
        }
        other => Ok(other.clone()),
    }
}

pub fn normalize_domain(domain: &str) -> String {
    let trimmed = domain.trim().to_lowercase();
    match trimmed.as_str() {
        "math" | "mathematics" | "maths" => "mathematics".to_string(),
        other => other.to_string(),
    }
}

pub fn solve(problem: &ProblemModel, context: &SolverContext) -> LumenResult<CandidateSolution> {
    problem.validate()?;
    let started = Instant::now();
    let limits = &context.limits;
    let registry = UnitRegistry::si();
    let equation_texts = problem.equation_texts()?;
    let unknown_symbols: Vec<String> = problem
        .unknowns
        .iter()
        .map(|unknown| unknown.symbol.clone())
        .collect();

    let initial = initial_state(problem, &registry)?;

    if !equation_texts.is_empty() && !unknown_symbols.is_empty() {
        match solve_equations_direct(problem, &equation_texts, &unknown_symbols, &initial, context) {
            DirectOutcome::Solved(candidate) => return Ok(candidate),
            DirectOutcome::Failed(reason) => {
                return Ok(CandidateSolution::unsolved(problem.problem_id.clone(), reason));
            }
            DirectOutcome::Unsupported => {}
        }
    }

    if !problem.inequalities.is_empty() && unknown_symbols.len() == 1 {
        match solve_inequalities_direct(problem, &unknown_symbols[0], context) {
            DirectOutcome::Solved(candidate) => return Ok(candidate),
            DirectOutcome::Failed(reason) => {
                return Ok(CandidateSolution::unsolved(problem.problem_id.clone(), reason));
            }
            DirectOutcome::Unsupported => {}
        }
    }

    let normalized = normalize_domain(&problem.domain);
    let all_rules = context.knowledge.rules_for_domain(&normalized);
    let topic = problem.topic.trim().to_lowercase();
    let topic_rules: Vec<&lumen_knowledge::rule::Rule> = all_rules
        .iter()
        .copied()
        .filter(|rule| {
            let rule_topic = rule.topic.trim().to_lowercase();
            rule_topic == topic
                || rule_topic.starts_with(&format!("{topic}."))
                || topic.starts_with(&format!("{rule_topic}."))
        })
        .collect();
    let rules = if topic.is_empty() || topic_rules.is_empty() {
        all_rules
    } else {
        topic_rules
    };
    let goals: Vec<String> = if problem.requested_outputs.is_empty() {
        unknown_symbols.clone()
    } else {
        problem.requested_outputs.clone()
    };
    let producers = build_producers(&rules, &normalized);
    rule_search(problem, &rules, &producers, &initial, &goals, limits, started)
}

enum DirectOutcome {
    Solved(CandidateSolution),
    Unsupported,
    Failed(FailureReason),
}

fn initial_state(problem: &ProblemModel, registry: &UnitRegistry) -> LumenResult<SearchState> {
    let mut state = SearchState {
        facts: BTreeMap::new(),
        fact_ids: BTreeMap::new(),
        step_of_symbol: BTreeMap::new(),
        steps: Vec::new(),
    };
    for (index, known) in problem.knowns.iter().enumerate() {
        let fact = quantity_fact(known, registry)?;
        if state.facts.contains_key(&known.symbol) {
            continue;
        }
        state.facts.insert(known.symbol.clone(), fact);
        state
            .fact_ids
            .insert(known.symbol.clone(), format!("fact-{}", index + 1));
    }
    Ok(state)
}

fn solve_equations_direct(
    problem: &ProblemModel,
    equation_texts: &[String],
    unknown_symbols: &[String],
    initial: &SearchState,
    context: &SolverContext,
) -> DirectOutcome {
    let started = Instant::now();
    let limits = &context.limits;

    if unknown_symbols.len() >= 2 && equation_texts.len() >= 2 {
        match context
            .domain
            .solve_system(equation_texts, unknown_symbols, limits)
        {
            Ok(solution) => {
                return DirectOutcome::Solved(candidate_from_equation_solution(
                    problem,
                    solution,
                    "domain_system",
                    started,
                ));
            }
            Err(LumenError::Failure(FailureReason::UnsupportedExpression(_))) => {}
            Err(LumenError::Failure(reason)) => return DirectOutcome::Failed(reason),
            Err(error) => return DirectOutcome::Failed(error_to_reason(&error)),
        }
    }

    let mut chosen: Option<EquationSolution> = None;
    let mut last_failure: Option<FailureReason> = None;

    for text in equation_texts {
        let Some(unknown) = pick_unknown_for_equation(text, unknown_symbols) else {
            continue;
        };
        let substituted = substitute_knowns(text, &unknown, &initial.facts);
        let mut attempts: Vec<String> = Vec::new();
        if let Some(ref substituted_text) = substituted {
            if substituted_text != text {
                attempts.push(substituted_text.clone());
            }
        }
        attempts.push(text.clone());

        for attempt in attempts {
            match context.domain.solve_equation(&attempt, &unknown, limits) {
                Ok(solution) => {
                    let has_solutions = !solution.solutions.is_empty();
                    if chosen.is_none() || has_solutions {
                        chosen = Some(solution);
                    }
                }
                Err(LumenError::Failure(FailureReason::UnsupportedExpression(_))) => continue,
                Err(LumenError::Failure(reason)) => {
                    last_failure = Some(reason);
                }
                Err(error) => {
                    last_failure = Some(error_to_reason(&error));
                }
            }
            if chosen
                .as_ref()
                .map(|solution| !solution.solutions.is_empty())
                .unwrap_or(false)
            {
                break;
            }
        }
        if chosen
            .as_ref()
            .map(|solution| !solution.solutions.is_empty())
            .unwrap_or(false)
        {
            break;
        }
    }

    if let Some(solution) = chosen {
        return DirectOutcome::Solved(candidate_from_equation_solution(
            problem,
            solution,
            "domain_equation",
            started,
        ));
    }
    if let Some(reason) = last_failure {
        return DirectOutcome::Failed(reason);
    }
    DirectOutcome::Unsupported
}

fn solve_inequalities_direct(
    problem: &ProblemModel,
    unknown: &str,
    context: &SolverContext,
) -> DirectOutcome {
    let started = Instant::now();
    let limits = &context.limits;
    let mut last_failure: Option<FailureReason> = None;
    for text in &problem.inequalities {
        match context.domain.solve_inequality(text, unknown, limits) {
            Ok(solution) => {
                return DirectOutcome::Solved(candidate_from_inequality_solution(
                    problem,
                    solution,
                    "domain_inequality",
                    started,
                ));
            }
            Err(LumenError::Failure(FailureReason::UnsupportedExpression(_))) => continue,
            Err(LumenError::Failure(reason)) => last_failure = Some(reason),
            Err(error) => last_failure = Some(error_to_reason(&error)),
        }
    }
    match last_failure {
        Some(reason) => DirectOutcome::Failed(reason),
        None => DirectOutcome::Unsupported,
    }
}

fn pick_unknown_for_equation(text: &str, unknown_symbols: &[String]) -> Option<String> {
    if unknown_symbols.len() == 1 {
        return Some(unknown_symbols[0].clone());
    }
    let symbols = parse_equation(text).ok()?.symbols();
    unknown_symbols
        .iter()
        .find(|unknown| symbols.contains(unknown))
        .cloned()
}

fn substitute_knowns(
    text: &str,
    unknown: &str,
    facts: &BTreeMap<String, FactValue>,
) -> Option<String> {
    let equation = parse_equation(text).ok()?;
    let symbols = equation.symbols();
    if !symbols
        .iter()
        .any(|symbol| symbol != unknown && facts.contains_key(symbol))
    {
        return None;
    }
    let lhs = substitute_expr(&equation.lhs, unknown, facts);
    let rhs = substitute_expr(&equation.rhs, unknown, facts);
    Some(Equation::new(lhs, rhs).to_expression())
}

fn substitute_expr(expression: &Expr, unknown: &str, facts: &BTreeMap<String, FactValue>) -> Expr {
    match expression {
        Expr::Number(value) => Expr::Number(value.clone()),
        Expr::Symbol(name) => {
            if name != unknown {
                if let Some(fact) = facts.get(name) {
                    if let Some(rational) = fact.value.as_rational() {
                        return Expr::Number(rational.clone());
                    }
                }
            }
            Expr::Symbol(name.clone())
        }
        Expr::Add(terms) => Expr::Add(
            terms
                .iter()
                .map(|term| substitute_expr(term, unknown, facts))
                .collect(),
        ),
        Expr::Sub(left, terms) => Expr::Sub(
            Box::new(substitute_expr(left, unknown, facts)),
            terms
                .iter()
                .map(|term| substitute_expr(term, unknown, facts))
                .collect(),
        ),
        Expr::Mul(factors) => Expr::Mul(
            factors
                .iter()
                .map(|factor| substitute_expr(factor, unknown, facts))
                .collect(),
        ),
        Expr::Div(left, right) => Expr::Div(
            Box::new(substitute_expr(left, unknown, facts)),
            Box::new(substitute_expr(right, unknown, facts)),
        ),
        Expr::Pow(base, exponent) => Expr::Pow(
            Box::new(substitute_expr(base, unknown, facts)),
            Box::new(substitute_expr(exponent, unknown, facts)),
        ),
        Expr::Neg(inner) => Expr::Neg(Box::new(substitute_expr(inner, unknown, facts))),
        Expr::Sqrt(inner) => Expr::Sqrt(Box::new(substitute_expr(inner, unknown, facts))),
        Expr::Root(inner, degree) => {
            Expr::Root(Box::new(substitute_expr(inner, unknown, facts)), *degree)
        }
        Expr::Abs(inner) => Expr::Abs(Box::new(substitute_expr(inner, unknown, facts))),
        Expr::Min(terms) => Expr::Min(
            terms
                .iter()
                .map(|term| substitute_expr(term, unknown, facts))
                .collect(),
        ),
        Expr::Max(terms) => Expr::Max(
            terms
                .iter()
                .map(|term| substitute_expr(term, unknown, facts))
                .collect(),
        ),
        Expr::Func(name, args) => Expr::Func(
            name.clone(),
            args.iter()
                .map(|arg| substitute_expr(arg, unknown, facts))
                .collect(),
        ),
    }
}

fn error_to_reason(error: &LumenError) -> FailureReason {
    match error {
        LumenError::Failure(reason) => reason.clone(),
        other => FailureReason::InvalidInput(other.to_string()),
    }
}

fn elapsed_ms(started: Instant) -> u64 {
    started.elapsed().as_millis() as u64
}

fn steps_from_transforms(transforms: &[TransformRecord]) -> Vec<Step> {
    transforms
        .iter()
        .enumerate()
        .map(|(index, record)| {
            let mut step = Step::new(index as u32 + 1);
            step.operation = Some(record.operation.clone());
            step.expression = Some(record.result.clone());
            step.explanation_key = Some(format!("math.symbolic.{}", record.operation));
            step.constraints = record.restrictions.clone();
            if !record.equivalence_condition.trim().is_empty() {
                step.preconditions.push(record.equivalence_condition.clone());
            }
            step.depends_on = if index == 0 {
                Vec::new()
            } else {
                vec![index as u32]
            };
            step.visualization_data = Some(json!({
                "original": record.original,
                "result": record.result,
                "equivalence_condition": record.equivalence_condition,
            }));
            step
        })
        .collect()
}

fn candidate_from_equation_solution(
    problem: &ProblemModel,
    solution: EquationSolution,
    strategy: &str,
    started: Instant,
) -> CandidateSolution {
    let steps = steps_from_transforms(&solution.transforms);
    let depth = steps.len();
    let complete = solution.complete;
    CandidateSolution {
        problem_id: problem.problem_id.clone(),
        solutions: solution.solutions,
        intervals: None,
        steps,
        failure_reason: None,
        complete,
        search: SearchMetadata {
            strategy: strategy.to_string(),
            states_explored: depth.max(1),
            depth,
            elapsed_ms: elapsed_ms(started),
            path_score: Some(1.0),
        },
    }
}

fn candidate_from_inequality_solution(
    problem: &ProblemModel,
    solution: InequalitySolution,
    strategy: &str,
    started: Instant,
) -> CandidateSolution {
    let steps = steps_from_transforms(&solution.transforms);
    let depth = steps.len();
    let complete = solution.complete;
    CandidateSolution {
        problem_id: problem.problem_id.clone(),
        solutions: Vec::new(),
        intervals: Some(solution),
        steps,
        failure_reason: None,
        complete,
        search: SearchMetadata {
            strategy: strategy.to_string(),
            states_explored: depth.max(1),
            depth,
            elapsed_ms: elapsed_ms(started),
            path_score: Some(1.0),
        },
    }
}

fn candidate_from_state(
    problem: &ProblemModel,
    state: SearchState,
    goals: &[String],
    strategy: &str,
    states_explored: usize,
    started: Instant,
) -> CandidateSolution {
    let mut values = BTreeMap::new();
    for goal in goals {
        if let Some(fact) = state.facts.get(goal) {
            values.insert(goal.clone(), fact.value.clone());
        }
    }
    let complete = goals.iter().all(|goal| values.contains_key(goal));
    let solutions = if values.is_empty() {
        Vec::new()
    } else {
        vec![SolutionAssignment { values }]
    };
    let depth = state.steps.len();
    CandidateSolution {
        problem_id: problem.problem_id.clone(),
        solutions,
        intervals: None,
        steps: state.steps,
        failure_reason: None,
        complete,
        search: SearchMetadata {
            strategy: strategy.to_string(),
            states_explored,
            depth,
            elapsed_ms: elapsed_ms(started),
            path_score: Some(1.0),
        },
    }
}

#[derive(Clone, Debug)]
struct SearchState {
    facts: BTreeMap<String, FactValue>,
    fact_ids: BTreeMap<String, String>,
    step_of_symbol: BTreeMap<String, u32>,
    steps: Vec<Step>,
}

impl SearchState {
    fn key(&self) -> String {
        let mut parts: Vec<String> = self
            .facts
            .iter()
            .map(|(symbol, fact)| format!("{symbol}={}", fact.value.to_display_string()))
            .collect();
        parts.sort();
        parts.join(";")
    }
}

#[derive(Clone, Debug)]
struct Producer {
    rule_index: usize,
    target: String,
    expression: Expr,
    expression_text: String,
    required: Vec<String>,
    direct: bool,
}

fn build_producers(rules: &[&Rule], domain: &str) -> Vec<Producer> {
    let mut producers = Vec::new();
    for (rule_index, rule) in rules.iter().enumerate() {
        if rule.domain != domain {
            continue;
        }
        let output_symbols: Vec<String> = rule
            .outputs
            .iter()
            .map(|spec| spec.symbol.clone())
            .collect();
        let input_symbols: Vec<String> = rule
            .inputs
            .iter()
            .map(|spec| spec.symbol.clone())
            .collect();
        if let Ok(equation) = parse_equation(&rule.expression) {
            if let Some((target, expression)) =
                pick_direct_side(&equation.lhs, &equation.rhs, &output_symbols)
            {
                let required = required_symbols(&expression, &target);
                producers.push(Producer {
                    rule_index,
                    target,
                    expression_text: expression.to_string(),
                    expression,
                    required,
                    direct: true,
                });
            }
        }
        for inverse_text in &rule.inverse_forms {
            let Ok(equation) = parse_equation(inverse_text) else {
                continue;
            };
            if let Some((target, expression)) =
                pick_inverse_side(&equation.lhs, &equation.rhs, &input_symbols)
            {
                let required = required_symbols(&expression, &target);
                if required.iter().any(|symbol| symbol == &target) {
                    continue;
                }
                producers.push(Producer {
                    rule_index,
                    target,
                    expression_text: expression.to_string(),
                    expression,
                    required,
                    direct: false,
                });
            }
        }
    }
    producers.sort_by(|left, right| {
        right
            .required
            .len()
            .cmp(&left.required.len())
            .then(right.direct.cmp(&left.direct))
            .then(left.rule_index.cmp(&right.rule_index))
            .then_with(|| left.target.cmp(&right.target))
            .then_with(|| left.expression_text.cmp(&right.expression_text))
    });
    producers
}

fn pick_direct_side(lhs: &Expr, rhs: &Expr, outputs: &[String]) -> Option<(String, Expr)> {
    if let Expr::Symbol(name) = lhs {
        if outputs.iter().any(|symbol| symbol == name) {
            return Some((name.clone(), rhs.clone()));
        }
    }
    if let Expr::Symbol(name) = rhs {
        if outputs.iter().any(|symbol| symbol == name) {
            return Some((name.clone(), lhs.clone()));
        }
    }
    None
}

fn pick_inverse_side(lhs: &Expr, rhs: &Expr, inputs: &[String]) -> Option<(String, Expr)> {
    if let Expr::Symbol(name) = lhs {
        if inputs.iter().any(|symbol| symbol == name) {
            return Some((name.clone(), rhs.clone()));
        }
    }
    if let Expr::Symbol(name) = rhs {
        if inputs.iter().any(|symbol| symbol == name) {
            return Some((name.clone(), lhs.clone()));
        }
    }
    None
}

fn required_symbols(expression: &Expr, target: &str) -> Vec<String> {
    expression
        .symbols()
        .into_iter()
        .filter(|symbol| symbol != target && symbol != "pi" && symbol != "e")
        .collect()
}

fn evaluate_producer(
    rule: &Rule,
    producer: &Producer,
    facts: &BTreeMap<String, FactValue>,
    limits: &Limits,
) -> Option<FactValue> {
    let dim_env = rule.dim_env().ok()?;
    let mut env = EvalEnv::new();
    for symbol in &producer.required {
        let fact = facts.get(symbol)?;
        let declared = dim_env.get(symbol)?.clone();
        if fact.dimension != declared {
            return None;
        }
        env.insert(
            symbol.clone(),
            EvalValue::new(fact.value.clone(), fact.dimension.clone(), None),
        );
    }
    let evaluated = match eval_expression_exact(&producer.expression, &env, limits) {
        Ok(value) => value,
        Err(_) => eval_expression_float(&producer.expression, &env, limits).ok()?,
    };
    let target_dimension = dim_env.get(&producer.target)?.clone();
    if evaluated.dimension != target_dimension {
        return None;
    }
    let target_fact = FactValue {
        value: evaluated.value,
        dimension: target_dimension,
    };
    let mut extended = facts.clone();
    extended.insert(producer.target.clone(), target_fact.clone());
    for condition in rule.preconditions.iter().chain(rule.constraints.iter()) {
        if !evaluate_rule_condition(rule, condition, &extended, limits) {
            return None;
        }
    }
    Some(target_fact)
}

fn evaluate_rule_condition(
    rule: &Rule,
    text: &str,
    facts: &BTreeMap<String, FactValue>,
    limits: &Limits,
) -> bool {
    let Ok(dim_env) = rule.dim_env() else {
        return false;
    };
    let mut env = EvalEnv::new();
    for (symbol, fact) in facts {
        if let Some(dimension) = dim_env.get(symbol) {
            if *dimension != fact.dimension {
                return false;
            }
            env.insert(
                symbol.clone(),
                EvalValue::new(fact.value.clone(), fact.dimension.clone(), None),
            );
        }
    }
    if let Ok(inequality) = parse_inequality(text) {
        return match eval_inequality_exact(&inequality, &env, limits) {
            Ok(result) => result,
            Err(_) => eval_inequality_float(&inequality, &env, limits).unwrap_or(false),
        };
    }
    match parse_expression(text) {
        Ok(expression) => {
            let value = match eval_expression_exact(&expression, &env, limits) {
                Ok(value) => value,
                Err(_) => match eval_expression_float(&expression, &env, limits) {
                    Ok(value) => value,
                    Err(_) => return false,
                },
            };
            !value
                .value
                .is_zero(limits.float_abs_tol, limits.float_rel_tol, 1.0)
        }
        Err(_) => false,
    }
}

fn apply_producer(
    rules: &[&Rule],
    producer: &Producer,
    state: &SearchState,
    limits: &Limits,
) -> Option<SearchState> {
    let rule = rules[producer.rule_index];
    let target_fact = evaluate_producer(rule, producer, &state.facts, limits)?;
    let mut next = state.clone();
    let step_id = next.steps.len() as u32 + 1;
    let mut step = Step::new(step_id);
    step.rule_id = Some(rule.id.clone());
    step.rule_version = Some(rule.version);
    step.operation = Some(rule.kind.clone());
    step.expression = Some(producer.expression_text.clone());
    step.inputs = producer
        .required
        .iter()
        .filter_map(|symbol| state.fact_ids.get(symbol).cloned())
        .collect();
    let mut depends_on: Vec<u32> = producer
        .required
        .iter()
        .filter_map(|symbol| state.step_of_symbol.get(symbol).copied())
        .collect();
    depends_on.sort_unstable();
    depends_on.dedup();
    step.depends_on = depends_on;
    step.preconditions = rule.preconditions.clone();
    step.constraints = rule.constraints.clone();
    step.explanation_key = Some(if rule.explanation_key.is_empty() {
        format!("rule.{}", rule.id)
    } else {
        rule.explanation_key.clone()
    });
    if !rule.explanation_data.is_null() {
        step.explanation_data = Some(rule.explanation_data.clone());
    }
    step.result = Some(StepResult {
        symbol: producer.target.clone(),
        value: target_fact.value.clone(),
        unit: None,
        dimension: target_fact.dimension.to_string(),
    });
    step.verification_status = CheckOutcome::Pending;
    next.steps.push(step);
    next.facts.insert(producer.target.clone(), target_fact);
    next.fact_ids
        .insert(producer.target.clone(), format!("step-{step_id}"));
    next.step_of_symbol.insert(producer.target.clone(), step_id);
    Some(next)
}

fn forward_search(
    rules: &[&Rule],
    producers: &[Producer],
    initial: &SearchState,
    goals: &[String],
    limits: &Limits,
) -> Result<Option<SearchState>, FailureReason> {
    if goals.iter().all(|goal| initial.facts.contains_key(goal)) {
        return Ok(Some(initial.clone()));
    }
    let started = Instant::now();
    let mut queue: VecDeque<SearchState> = VecDeque::new();
    let mut visited: HashSet<String> = HashSet::new();
    visited.insert(initial.key());
    queue.push_back(initial.clone());
    let mut explored = 0usize;
    let max_branches = limits.max_branches.max(1);
    while let Some(state) = queue.pop_front() {
        if explored >= limits.max_states || elapsed_ms(started) > limits.max_time_ms {
            return Err(FailureReason::SearchLimitExceeded(format!(
                "state limit {} or time limit {} ms exceeded",
                limits.max_states, limits.max_time_ms
            )));
        }
        if state.steps.len() >= limits.max_depth {
            continue;
        }
        explored += 1;
        let mut applied = 0usize;
        for producer in producers {
            if state.facts.contains_key(&producer.target) {
                continue;
            }
            if applied >= max_branches {
                break;
            }
            let Some(next) = apply_producer(rules, producer, &state, limits) else {
                continue;
            };
            if !visited.insert(next.key()) {
                continue;
            }
            applied += 1;
            if goals.iter().all(|goal| next.facts.contains_key(goal)) {
                return Ok(Some(next));
            }
            queue.push_back(next);
        }
    }
    Ok(None)
}

fn backward_search(
    rules: &[&Rule],
    producers: &[Producer],
    initial: &SearchState,
    goals: &[String],
    limits: &Limits,
) -> Option<SearchState> {
    let mut known: BTreeSet<String> = initial.facts.keys().cloned().collect();
    let mut plan: Vec<usize> = Vec::new();
    let mut budget: usize = 512;
    for goal in goals {
        if known.contains(goal) {
            continue;
        }
        let mut visiting: BTreeSet<String> = BTreeSet::new();
        if !plan_symbol(
            goal,
            producers,
            &mut known,
            &mut visiting,
            &mut plan,
            &mut budget,
            limits,
        ) {
            return None;
        }
    }
    let mut state = initial.clone();
    for producer_index in plan {
        let producer = producers.get(producer_index)?;
        state = apply_producer(rules, producer, &state, limits)?;
    }
    if goals.iter().all(|goal| state.facts.contains_key(goal)) {
        Some(state)
    } else {
        None
    }
}

fn plan_symbol(
    symbol: &str,
    producers: &[Producer],
    known: &mut BTreeSet<String>,
    visiting: &mut BTreeSet<String>,
    plan: &mut Vec<usize>,
    budget: &mut usize,
    limits: &Limits,
) -> bool {
    let _ = limits;
    if known.contains(symbol) {
        return true;
    }
    if *budget == 0 {
        return false;
    }
    if !visiting.insert(symbol.to_string()) {
        return false;
    }
    for (index, producer) in producers.iter().enumerate() {
        if producer.target != symbol {
            continue;
        }
        if producer.required.iter().any(|required| required == symbol) {
            continue;
        }
        let snapshot_known = known.clone();
        let snapshot_plan_len = plan.len();
        let snapshot_visiting = visiting.clone();
        let mut ok = true;
        for required in &producer.required {
            if !plan_symbol(required, producers, known, visiting, plan, budget, limits) {
                ok = false;
                break;
            }
        }
        if ok {
            *budget -= 1;
            plan.push(index);
            known.insert(symbol.to_string());
            visiting.remove(symbol);
            return true;
        }
        *known = snapshot_known;
        plan.truncate(snapshot_plan_len);
        *visiting = snapshot_visiting;
    }
    visiting.remove(symbol);
    false
}

fn rule_search(
    problem: &ProblemModel,
    rules: &[&Rule],
    producers: &[Producer],
    initial: &SearchState,
    goals: &[String],
    limits: &Limits,
    started: Instant,
) -> LumenResult<CandidateSolution> {
    if goals.iter().all(|goal| initial.facts.contains_key(goal)) {
        return Ok(candidate_from_state(
            problem,
            initial.clone(),
            goals,
            "known",
            0,
            started,
        ));
    }
    let forward = forward_search(rules, producers, initial, goals, limits);
    let backward = backward_search(rules, producers, initial, goals, limits);
    let mut limit_exceeded = false;
    let forward_state = match forward {
        Ok(state) => state,
        Err(_) => {
            limit_exceeded = true;
            None
        }
    };
    let chosen = match (forward_state, backward) {
        (Some(f), Some(b)) => Some(if b.steps.len() < f.steps.len() {
            (b, "backward_search")
        } else {
            (f, "forward_search")
        }),
        (Some(f), None) => Some((f, "forward_search")),
        (None, Some(b)) => Some((b, "backward_search")),
        (None, None) => None,
    };
    if let Some((state, strategy)) = chosen {
        let explored = state.steps.len().max(1);
        return Ok(candidate_from_state(
            problem, state, goals, strategy, explored, started,
        ));
    }
    if limit_exceeded {
        return Ok(CandidateSolution::unsolved(
            problem.problem_id.clone(),
            FailureReason::SearchLimitExceeded(format!(
                "rule search exhausted {} states or {} ms",
                limits.max_states, limits.max_time_ms
            )),
        ));
    }
    let reason = if initial.facts.is_empty() {
        FailureReason::InsufficientData(format!(
            "no known quantities to derive [{}]",
            goals.join(", ")
        ))
    } else {
        FailureReason::NoApplicableRule(format!(
            "no rule chain derives [{}] from known quantities",
            goals.join(", ")
        ))
    };
    Ok(CandidateSolution::unsolved(problem.problem_id.clone(), reason))
}
