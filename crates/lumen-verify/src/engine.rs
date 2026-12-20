use std::cmp::Ordering;
use std::collections::{BTreeMap, HashSet};

use lumen_core::domain::DomainModule;
use lumen_core::limits::Limits;
use lumen_core::model::{Constraint, ProblemModel};
use lumen_core::trace::{
    CandidateSolution, CheckResult, InequalityInterval, InequalitySolution, SolutionAssignment,
    Step, StepResult, VerificationLevel, VerificationReport, VerificationStatus,
};
use lumen_core::value::Value;
use lumen_expr::{
    eval_equation_exact, eval_equation_float, eval_expression_exact, eval_expression_float,
    eval_inequality_exact, eval_inequality_float, parse_equation, parse_expression,
    parse_inequality, Equation, EvalEnv, Expr, ExprError, IneqOp, Inequality,
};
use lumen_knowledge::KnowledgeSnapshot;
use lumen_solver::quantity_fact;
use lumen_units::{Dimension, UnitRegistry};
use num_rational::BigRational;
use num_traits::Zero;
use serde_json::json;

pub fn verify(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    knowledge: &KnowledgeSnapshot,
    domain: &dyn DomainModule,
    limits: &Limits,
) -> VerificationReport {
    if !candidate.is_solved() {
        let message = match &candidate.failure_reason {
            Some(reason) => format!("candidate is not solved: {reason}"),
            None => "candidate is not solved".to_string(),
        };
        return VerificationReport::from_checks(VerificationStatus::NotSolved, Vec::new(), message);
    }

    let registry = UnitRegistry::si();
    let mut checks: Vec<CheckResult> = Vec::new();
    checks.extend(check_level_a(candidate, knowledge, domain));
    checks.extend(check_level_b(candidate));
    checks.extend(check_level_c(problem, candidate, &registry, limits));

    for domain_check in domain.validate_solution(problem, candidate, limits) {
        checks.push(CheckResult {
            id: domain_check.id,
            level: domain_check.level,
            passed: domain_check.passed,
            message: domain_check.message,
            independent: domain_check.independent,
            details: domain_check.details,
        });
    }

    let repeated = has_repeated_chain(candidate);
    let failed: Vec<String> = checks
        .iter()
        .filter(|check| !check.passed)
        .map(|check| check.id.clone())
        .collect();

    let (status, message) = if !failed.is_empty() {
        (
            VerificationStatus::Failed,
            format!("verification failed: {}", failed.join(", ")),
        )
    } else {
        let a_performed = checks.iter().any(|check| check.level == VerificationLevel::A);
        let b_performed = checks.iter().any(|check| check.level == VerificationLevel::B);
        let c_performed = checks.iter().any(|check| check.level == VerificationLevel::C);
        let independent_d = checks
            .iter()
            .any(|check| check.level == VerificationLevel::D && check.independent && check.passed);
        let needs_ab = !candidate.steps.is_empty();
        if (needs_ab && (!a_performed || !b_performed)) || !c_performed {
            (
                VerificationStatus::VerificationIncomplete,
                "required verification levels were not performed".to_string(),
            )
        } else if repeated {
            (
                VerificationStatus::PartiallyVerified,
                "the same rule chain was repeated; repetition is not counted as verification"
                    .to_string(),
            )
        } else if !independent_d {
            (
                VerificationStatus::PartiallyVerified,
                "checks A-C passed; no independent level D check was performed".to_string(),
            )
        } else {
            (
                VerificationStatus::Verified,
                "checks of levels A-D passed".to_string(),
            )
        }
    };

    let mut report = VerificationReport::from_checks(status, checks, message);
    for step in &candidate.steps {
        if let Some(rule_id) = &step.rule_id {
            if let Some(rule) = knowledge.rule(rule_id) {
                report.rule_versions.insert(rule_id.clone(), rule.version);
            }
        }
    }
    report
}

fn has_repeated_chain(candidate: &CandidateSolution) -> bool {
    let mut seen: HashSet<String> = HashSet::new();
    for step in &candidate.steps {
        if step.rule_id.is_none() {
            continue;
        }
        let signature = step_signature(step);
        if !seen.insert(signature) {
            return true;
        }
    }
    false
}

fn step_signature(step: &Step) -> String {
    let result = match &step.result {
        Some(result) => format!(
            "{}={}:{}",
            result.symbol,
            result.value.to_display_string(),
            result.dimension
        ),
        None => String::new(),
    };
    format!(
        "{}|{}|{}|{}",
        step.rule_id.clone().unwrap_or_default(),
        step.operation.clone().unwrap_or_default(),
        step.expression.clone().unwrap_or_default(),
        result
    )
}

fn check_level_a(
    candidate: &CandidateSolution,
    knowledge: &KnowledgeSnapshot,
    domain: &dyn DomainModule,
) -> Vec<CheckResult> {
    let mut checks = Vec::new();
    let operations: HashSet<String> = domain
        .operations()
        .into_iter()
        .map(|spec| spec.id)
        .collect();
    for step in &candidate.steps {
        let step_id = step.step_id;
        match (&step.rule_id, &step.operation) {
            (Some(rule_id), _) => {
                let Some(rule) = knowledge.rule(rule_id) else {
                    checks.push(CheckResult {
                        id: format!("A.step{step_id}.rule"),
                        level: VerificationLevel::A,
                        passed: false,
                        message: format!("step {step_id} references unknown rule '{rule_id}'"),
                        independent: false,
                        details: Some(json!({ "rule_id": rule_id })),
                    });
                    continue;
                };
                let version_ok = match step.rule_version {
                    Some(version) => version == rule.version,
                    None => true,
                };
                checks.push(CheckResult {
                    id: format!("A.step{step_id}.rule"),
                    level: VerificationLevel::A,
                    passed: version_ok,
                    message: if version_ok {
                        format!("rule '{rule_id}' v{} found in knowledge snapshot", rule.version)
                    } else {
                        format!(
                            "rule '{rule_id}' version mismatch: step has {:?}, snapshot has {}",
                            step.rule_version, rule.version
                        )
                    },
                    independent: false,
                    details: Some(json!({ "rule_id": rule_id, "version": rule.version })),
                });
                if let Some(operation) = &step.operation {
                    let operation_ok = operations.contains(operation);
                    checks.push(CheckResult {
                        id: format!("A.step{step_id}.operation"),
                        level: VerificationLevel::A,
                        passed: operation_ok,
                        message: if operation_ok {
                            format!(
                                "operation '{operation}' is registered by domain '{}'",
                                domain.id()
                            )
                        } else {
                            format!(
                                "operation '{operation}' is not registered by domain '{}'",
                                domain.id()
                            )
                        },
                        independent: false,
                        details: None,
                    });
                }
                if let Some(result) = &step.result {
                    let symbol_ok = rule.symbol_spec(&result.symbol).is_some();
                    let dimension_ok = match rule.declared_dimension(&result.symbol) {
                        Some(expected) => Dimension::parse(&result.dimension)
                            .map(|actual| actual == expected)
                            .unwrap_or(false),
                        None => true,
                    };
                    let passed = symbol_ok && dimension_ok;
                    checks.push(CheckResult {
                        id: format!("A.step{step_id}.result"),
                        level: VerificationLevel::A,
                        passed,
                        message: if passed {
                            format!(
                                "result '{}' is declared by the rule with matching dimension",
                                result.symbol
                            )
                        } else if !symbol_ok {
                            format!(
                                "step {step_id} produced '{}' which is not declared by rule '{rule_id}'",
                                result.symbol
                            )
                        } else {
                            format!(
                                "step {step_id} result dimension '{}' does not match rule output",
                                result.dimension
                            )
                        },
                        independent: false,
                        details: Some(json!({
                            "symbol": result.symbol,
                            "dimension": result.dimension,
                        })),
                    });
                }
            }
            (None, Some(operation)) => {
                let passed = operations.contains(operation);
                checks.push(CheckResult {
                    id: format!("A.step{step_id}.operation"),
                    level: VerificationLevel::A,
                    passed,
                    message: if passed {
                        format!(
                            "operation '{operation}' is registered by domain '{}'",
                            domain.id()
                        )
                    } else {
                        format!(
                            "operation '{operation}' is not registered by domain '{}'",
                            domain.id()
                        )
                    },
                    independent: false,
                    details: None,
                });
            }
            (None, None) => {
                checks.push(CheckResult {
                    id: format!("A.step{step_id}.operation"),
                    level: VerificationLevel::A,
                    passed: false,
                    message: format!("step {step_id} has neither a rule nor an operation"),
                    independent: false,
                    details: None,
                });
            }
        }
    }
    checks
}

fn check_level_b(candidate: &CandidateSolution) -> Vec<CheckResult> {
    let mut checks = Vec::new();
    if candidate.steps.is_empty() {
        return checks;
    }

    let mut previous_id = 0u32;
    let mut sequence_problems: Vec<String> = Vec::new();
    for step in &candidate.steps {
        if step.step_id != previous_id + 1 {
            sequence_problems.push(format!(
                "step {} does not follow step {}",
                step.step_id, previous_id
            ));
        }
        previous_id = step.step_id;
    }
    checks.push(CheckResult {
        id: "B.step_sequence".to_string(),
        level: VerificationLevel::B,
        passed: sequence_problems.is_empty(),
        message: if sequence_problems.is_empty() {
            "step ids are consecutive".to_string()
        } else {
            sequence_problems.join("; ")
        },
        independent: false,
        details: None,
    });

    let ids: HashSet<u32> = candidate.steps.iter().map(|step| step.step_id).collect();
    let mut dependency_problems: Vec<String> = Vec::new();
    for step in &candidate.steps {
        for dependency in &step.depends_on {
            if *dependency >= step.step_id || !ids.contains(dependency) {
                dependency_problems.push(format!(
                    "step {} depends on unknown or later step {}",
                    step.step_id, dependency
                ));
            }
        }
    }
    checks.push(CheckResult {
        id: "B.depends_on".to_string(),
        level: VerificationLevel::B,
        passed: dependency_problems.is_empty(),
        message: if dependency_problems.is_empty() {
            "all step dependencies point to earlier steps".to_string()
        } else {
            dependency_problems.join("; ")
        },
        independent: false,
        details: None,
    });

    let mut input_problems: Vec<String> = Vec::new();
    for step in &candidate.steps {
        for input in &step.inputs {
            if let Some(rest) = input.strip_prefix("step-") {
                match rest.parse::<u32>() {
                    Ok(id)
                        if id < step.step_id
                            && candidate.steps.iter().any(|other| other.step_id == id) => {}
                    _ => input_problems.push(format!(
                        "step {} references invalid input '{}'",
                        step.step_id, input
                    )),
                }
            } else if !input.starts_with("fact-") {
                input_problems.push(format!(
                    "step {} has unknown input reference '{}'",
                    step.step_id, input
                ));
            }
        }
    }
    checks.push(CheckResult {
        id: "B.inputs".to_string(),
        level: VerificationLevel::B,
        passed: input_problems.is_empty(),
        message: if input_problems.is_empty() {
            "all step inputs reference known facts or earlier steps".to_string()
        } else {
            input_problems.join("; ")
        },
        independent: false,
        details: None,
    });

    let mut result_problems: Vec<String> = Vec::new();
    for step in &candidate.steps {
        if step.rule_id.is_some() && step.result.is_none() {
            result_problems.push(format!("rule step {} has no result", step.step_id));
        }
    }
    checks.push(CheckResult {
        id: "B.step_results".to_string(),
        level: VerificationLevel::B,
        passed: result_problems.is_empty(),
        message: if result_problems.is_empty() {
            "every rule step records a result".to_string()
        } else {
            result_problems.join("; ")
        },
        independent: false,
        details: None,
    });

    checks
}

#[derive(Clone, Debug, Default)]
struct Substitutions {
    values: BTreeMap<String, Expr>,
    problems: Vec<String>,
}

fn build_substitutions(
    problem: &ProblemModel,
    assignment: &SolutionAssignment,
    registry: &UnitRegistry,
) -> Substitutions {
    let mut substitutions = Substitutions::default();
    for known in &problem.knowns {
        match quantity_fact(known, registry) {
            Ok(fact) => match value_to_expr(&fact.value) {
                Some(expression) => {
                    substitutions
                        .values
                        .insert(known.symbol.clone(), expression);
                }
                None => substitutions.problems.push(format!(
                    "known '{}' cannot be substituted into equations",
                    known.symbol
                )),
            },
            Err(error) => substitutions
                .problems
                .push(format!("known '{}': {error}", known.symbol)),
        }
    }
    for (symbol, value) in &assignment.values {
        match value_to_expr(value) {
            Some(expression) => {
                substitutions.values.insert(symbol.clone(), expression);
            }
            None => substitutions.problems.push(format!(
                "value of '{symbol}' cannot be substituted into equations"
            )),
        }
    }
    substitutions
}

fn value_to_expr(value: &Value) -> Option<Expr> {
    match value {
        Value::Rational(rational) => Some(Expr::Number(rational.clone())),
        Value::Float(float) => BigRational::from_float(float.value).map(Expr::Number),
        Value::Symbolic(text) => parse_expression(text).ok(),
        _ => None,
    }
}

fn substitute(expression: &Expr, values: &BTreeMap<String, Expr>) -> Expr {
    match expression {
        Expr::Number(_) => expression.clone(),
        Expr::Symbol(name) => values
            .get(name)
            .cloned()
            .unwrap_or_else(|| expression.clone()),
        Expr::Add(terms) => Expr::Add(terms.iter().map(|term| substitute(term, values)).collect()),
        Expr::Sub(left, terms) => Expr::Sub(
            Box::new(substitute(left, values)),
            terms.iter().map(|term| substitute(term, values)).collect(),
        ),
        Expr::Mul(factors) => {
            Expr::Mul(factors.iter().map(|factor| substitute(factor, values)).collect())
        }
        Expr::Div(left, right) => Expr::Div(
            Box::new(substitute(left, values)),
            Box::new(substitute(right, values)),
        ),
        Expr::Pow(base, exponent) => Expr::Pow(
            Box::new(substitute(base, values)),
            Box::new(substitute(exponent, values)),
        ),
        Expr::Neg(inner) => Expr::Neg(Box::new(substitute(inner, values))),
        Expr::Sqrt(inner) => Expr::Sqrt(Box::new(substitute(inner, values))),
        Expr::Root(inner, degree) => Expr::Root(Box::new(substitute(inner, values)), *degree),
        Expr::Abs(inner) => Expr::Abs(Box::new(substitute(inner, values))),
        Expr::Min(terms) => Expr::Min(terms.iter().map(|term| substitute(term, values)).collect()),
        Expr::Max(terms) => Expr::Max(terms.iter().map(|term| substitute(term, values)).collect()),
        Expr::Func(name, args) => Expr::Func(
            name.clone(),
            args.iter().map(|arg| substitute(arg, values)).collect(),
        ),
    }
}

fn check_level_c(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    registry: &UnitRegistry,
    limits: &Limits,
) -> Vec<CheckResult> {
    let mut checks = Vec::new();
    let equation_texts = problem.equation_texts().unwrap_or_default();

    checks.push(check_requested_outputs(problem, candidate));

    if let Some(interval_solution) = &candidate.intervals {
        checks.push(check_inequality_solution(
            problem,
            interval_solution,
            limits,
        ));
    }

    if candidate.solutions.is_empty() {
        if !equation_texts.is_empty() {
            checks.push(CheckResult {
                id: "C.equations".to_string(),
                level: VerificationLevel::C,
                passed: candidate.complete,
                message: if candidate.complete {
                    "no solutions claimed; completeness is checked at level D".to_string()
                } else {
                    "equations are present but the candidate has no solutions".to_string()
                },
                independent: false,
                details: None,
            });
        }
        return checks;
    }

    for (index, assignment) in candidate.solutions.iter().enumerate() {
        let substitutions = build_substitutions(problem, assignment, registry);
        let label = index + 1;

        if !equation_texts.is_empty() {
            let mut failures: Vec<String> = Vec::new();
            if !substitutions.problems.is_empty() {
                failures.extend(substitutions.problems.clone());
            } else {
                for (equation_index, text) in equation_texts.iter().enumerate() {
                    if let Err(message) = check_equation_text(text, &substitutions, limits) {
                        failures.push(format!(
                            "equation {} ('{}'): {}",
                            equation_index + 1,
                            text,
                            message
                        ));
                    }
                }
            }
            checks.push(CheckResult {
                id: format!("C.equations.solution{label}"),
                level: VerificationLevel::C,
                passed: failures.is_empty(),
                message: if failures.is_empty() {
                    "substitution into the original equations holds".to_string()
                } else {
                    failures.join("; ")
                },
                independent: false,
                details: Some(json!({ "solution": label })),
            });
        }

        if candidate.intervals.is_none() {
            for (inequality_index, text) in problem.inequalities.iter().enumerate() {
                let mut failures: Vec<String> = Vec::new();
                if !substitutions.problems.is_empty() {
                    failures.extend(substitutions.problems.clone());
                } else if let Err(message) =
                    check_inequality_text(text, &substitutions, limits)
                {
                    failures.push(format!("inequality '{}': {}", text, message));
                }
                checks.push(CheckResult {
                    id: format!("C.inequalities.solution{label}.{}", inequality_index + 1),
                    level: VerificationLevel::C,
                    passed: failures.is_empty(),
                    message: if failures.is_empty() {
                        "substitution into the original inequality holds".to_string()
                    } else {
                        failures.join("; ")
                    },
                    independent: false,
                    details: None,
                });
            }
        }

        let mut constraint_failures: Vec<String> = Vec::new();
        for constraint in &problem.constraints {
            if let Err(message) =
                check_constraint(constraint, None, &substitutions, limits)
            {
                constraint_failures.push(format!("constraint: {message}"));
            }
        }
        for unknown in &problem.unknowns {
            for constraint in &unknown.constraints {
                if let Err(message) = check_constraint(
                    constraint,
                    Some(&unknown.symbol),
                    &substitutions,
                    limits,
                ) {
                    constraint_failures.push(format!(
                        "constraint on '{}': {message}",
                        unknown.symbol
                    ));
                }
            }
        }
        if !problem.constraints.is_empty()
            || problem
                .unknowns
                .iter()
                .any(|unknown| !unknown.constraints.is_empty())
        {
            checks.push(CheckResult {
                id: format!("C.constraints.solution{label}"),
                level: VerificationLevel::C,
                passed: constraint_failures.is_empty(),
                message: if constraint_failures.is_empty() {
                    "all constraints hold".to_string()
                } else {
                    constraint_failures.join("; ")
                },
                independent: false,
                details: None,
            });
        }

        if let Some(derived_check) = check_derived_values(candidate, assignment, label, limits) {
            checks.push(derived_check);
        }
    }

    checks
}

fn check_derived_values(
    candidate: &CandidateSolution,
    assignment: &SolutionAssignment,
    label: usize,
    limits: &Limits,
) -> Option<CheckResult> {
    let mut derived: BTreeMap<&str, &StepResult> = BTreeMap::new();
    for step in &candidate.steps {
        if let Some(result) = &step.result {
            derived.insert(result.symbol.as_str(), result);
        }
    }
    if derived.is_empty() {
        return None;
    }
    let mut compared = 0usize;
    let mut failures: Vec<String> = Vec::new();
    for (symbol, result) in &derived {
        let Some(value) = assignment.values.get(*symbol) else {
            continue;
        };
        compared += 1;
        if !value_matches(value, &result.value, limits) {
            failures.push(format!(
                "'{symbol}' = {}, but the derived step gives {}",
                value.to_display_string(),
                result.value.to_display_string()
            ));
        }
    }
    if compared == 0 {
        return None;
    }
    Some(CheckResult {
        id: format!("C.derived_values.solution{label}"),
        level: VerificationLevel::C,
        passed: failures.is_empty(),
        message: if failures.is_empty() {
            "answer values match the derived step results".to_string()
        } else {
            failures.join("; ")
        },
        independent: false,
        details: None,
    })
}

fn value_matches(left: &Value, right: &Value, limits: &Limits) -> bool {
    if left == right {
        return true;
    }
    match (left.as_f64(), right.as_f64()) {
        (Some(a), Some(b)) => {
            let diff = (a - b).abs();
            diff <= limits
                .float_abs_tol
                .max(limits.float_rel_tol * a.abs().max(b.abs()))
        }
        _ => left.to_display_string().trim() == right.to_display_string().trim(),
    }
}

fn check_requested_outputs(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
) -> CheckResult {
    let mut missing = Vec::new();
    let complete_empty_solution = candidate.solutions.is_empty()
        && candidate.complete
        && candidate.failure_reason.is_none()
        && candidate.intervals.is_none();
    for output in &problem.requested_outputs {
        let in_solutions = candidate
            .solutions
            .iter()
            .any(|assignment| assignment.values.contains_key(output));
        let is_known = problem.knowns.iter().any(|known| &known.symbol == output);
        let is_interval_unknown = candidate
            .intervals
            .as_ref()
            .map(|solution| &solution.unknown == output)
            .unwrap_or(false);
        let is_declared_unknown = problem
            .unknowns
            .iter()
            .any(|unknown| &unknown.symbol == output);
        let answered_by_empty_set = complete_empty_solution && is_declared_unknown;
        if !in_solutions && !is_known && !is_interval_unknown && !answered_by_empty_set {
            missing.push(output.clone());
        }
    }
    CheckResult {
        id: "C.requested_outputs".to_string(),
        level: VerificationLevel::C,
        passed: missing.is_empty(),
        message: if missing.is_empty() {
            "all requested outputs are present".to_string()
        } else {
            format!("missing requested outputs: {}", missing.join(", "))
        },
        independent: false,
        details: None,
    }
}

fn check_equation_text(
    text: &str,
    substitutions: &Substitutions,
    limits: &Limits,
) -> Result<(), String> {
    let equation =
        parse_equation(text).map_err(|error| format!("cannot parse equation: {error}"))?;
    let lhs = substitute(&equation.lhs, &substitutions.values);
    let rhs = substitute(&equation.rhs, &substitutions.values);
    evaluate_equation_exprs(&lhs, &rhs, limits)
}

fn evaluate_equation_exprs(lhs: &Expr, rhs: &Expr, limits: &Limits) -> Result<(), String> {
    let equation = Equation::new(lhs.clone(), rhs.clone());
    let env = EvalEnv::new();
    match eval_equation_exact(&equation, &env, limits) {
        Ok(true) => return Ok(()),
        Ok(false) => {}
        Err(ExprError::DivisionByZero) => {
            return Err("division by zero at the candidate value".to_string())
        }
        Err(ExprError::DimensionMismatch(message)) => {
            return Err(format!("dimension mismatch: {message}"))
        }
        Err(_) => {}
    }
    match eval_equation_float(&equation, &env, limits) {
        Ok(true) => Ok(()),
        Ok(false) => Err("equation is not satisfied by the candidate value".to_string()),
        Err(ExprError::DivisionByZero) => {
            Err("division by zero at the candidate value".to_string())
        }
        Err(error) => Err(format!("equation cannot be evaluated: {error}")),
    }
}

fn check_inequality_text(
    text: &str,
    substitutions: &Substitutions,
    limits: &Limits,
) -> Result<(), String> {
    let inequality =
        parse_inequality(text).map_err(|error| format!("cannot parse inequality: {error}"))?;
    let lhs = substitute(&inequality.lhs, &substitutions.values);
    let rhs = substitute(&inequality.rhs, &substitutions.values);
    evaluate_inequality_exprs(&lhs, inequality.op, &rhs, limits)
}

fn evaluate_inequality_exprs(
    lhs: &Expr,
    op: IneqOp,
    rhs: &Expr,
    limits: &Limits,
) -> Result<(), String> {
    let inequality = Inequality {
        lhs: lhs.clone(),
        op,
        rhs: rhs.clone(),
    };
    let env = EvalEnv::new();
    match eval_inequality_exact(&inequality, &env, limits) {
        Ok(true) => return Ok(()),
        Ok(false) => {}
        Err(ExprError::DivisionByZero) => return Err("division by zero".to_string()),
        Err(_) => {}
    }
    match eval_inequality_float(&inequality, &env, limits) {
        Ok(true) => Ok(()),
        Ok(false) => Err("inequality is not satisfied by the candidate value".to_string()),
        Err(ExprError::DivisionByZero) => Err("division by zero".to_string()),
        Err(error) => Err(format!("inequality cannot be evaluated: {error}")),
    }
}

fn check_inequality_solution(
    problem: &ProblemModel,
    solution: &InequalitySolution,
    limits: &Limits,
) -> CheckResult {
    let mut texts: Vec<String> = problem.inequalities.clone();
    if texts.is_empty() && !solution.original.trim().is_empty() {
        texts.push(solution.original.clone());
    }
    if solution.intervals.is_empty() {
        return CheckResult {
            id: "C.inequalities".to_string(),
            level: VerificationLevel::C,
            passed: solution.complete,
            message: if solution.complete {
                "no solution intervals claimed; completeness is checked at level D".to_string()
            } else {
                "inequality has no intervals but the solution is incomplete".to_string()
            },
            independent: false,
            details: None,
        };
    }
    let mut failures: Vec<String> = Vec::new();
    let mut samples = 0usize;
    for interval in &solution.intervals {
        let Some(sample) = interval_sample(interval) else {
            continue;
        };
        samples += 1;
        let mut values: BTreeMap<String, Expr> = BTreeMap::new();
        match value_to_expr(&sample) {
            Some(expression) => {
                values.insert(solution.unknown.clone(), expression);
            }
            None => {
                failures.push("sample point is not representable".to_string());
                continue;
            }
        }
        for text in &texts {
            let Ok(inequality) = parse_inequality(text) else {
                failures.push(format!("cannot parse inequality '{}'", text));
                continue;
            };
            let lhs = substitute(&inequality.lhs, &values);
            let rhs = substitute(&inequality.rhs, &values);
            if let Err(message) = evaluate_inequality_exprs(&lhs, inequality.op, &rhs, limits) {
                failures.push(format!(
                    "sample {} violates '{}': {}",
                    sample.to_display_string(),
                    text,
                    message
                ));
            }
        }
    }
    if samples == 0 {
        return CheckResult {
            id: "C.inequalities".to_string(),
            level: VerificationLevel::C,
            passed: false,
            message: "no sample point could be taken from the solution intervals".to_string(),
            independent: false,
            details: None,
        };
    }
    CheckResult {
        id: "C.inequalities".to_string(),
        level: VerificationLevel::C,
        passed: failures.is_empty(),
        message: if failures.is_empty() {
            format!("{samples} sample point(s) inside the intervals satisfy the inequality")
        } else {
            failures.join("; ")
        },
        independent: false,
        details: None,
    }
}

fn interval_sample(interval: &InequalityInterval) -> Option<Value> {
    match (&interval.lower, &interval.upper) {
        (Some(lower), Some(upper)) => {
            if lower == upper {
                if interval.lower_inclusive && interval.upper_inclusive {
                    Some(lower.clone())
                } else {
                    None
                }
            } else if let (Some(left), Some(right)) = (lower.as_rational(), upper.as_rational()) {
                let two = BigRational::from_integer(2.into());
                Some(Value::Rational((left + right) / two))
            } else {
                let left = lower.as_f64()?;
                let right = upper.as_f64()?;
                Some(Value::float((left + right) / 2.0))
            }
        }
        (Some(lower), None) => {
            if let Some(left) = lower.as_rational() {
                Some(Value::Rational(left + BigRational::from_integer(1.into())))
            } else {
                Some(Value::float(lower.as_f64()? + 1.0))
            }
        }
        (None, Some(upper)) => {
            if let Some(right) = upper.as_rational() {
                Some(Value::Rational(right - BigRational::from_integer(1.into())))
            } else {
                Some(Value::float(upper.as_f64()? - 1.0))
            }
        }
        (None, None) => Some(Value::integer(0)),
    }
}

fn sign_of(value: &Value, limits: &Limits) -> Option<Ordering> {
    if let Some(rational) = value.as_rational() {
        return Some(rational.cmp(&BigRational::zero()));
    }
    let number = value.as_f64()?;
    let tolerance = limits
        .float_abs_tol
        .max(limits.float_rel_tol * number.abs());
    if number.abs() <= tolerance {
        Some(Ordering::Equal)
    } else if number < 0.0 {
        Some(Ordering::Less)
    } else {
        Some(Ordering::Greater)
    }
}

fn compare_numeric(value: &Value, expected: &Value, limits: &Limits) -> Option<Ordering> {
    if let (Some(left), Some(right)) = (value.as_rational(), expected.as_rational()) {
        return Some(left.cmp(right));
    }
    let left = value.as_f64()?;
    let right = expected.as_f64()?;
    let tolerance = limits
        .float_abs_tol
        .max(limits.float_rel_tol * left.abs().max(right.abs()));
    if (left - right).abs() <= tolerance {
        Some(Ordering::Equal)
    } else if left < right {
        Some(Ordering::Less)
    } else {
        Some(Ordering::Greater)
    }
}

fn evaluate_expression(expression: &Expr, limits: &Limits) -> Result<Value, String> {
    let env = EvalEnv::new();
    match eval_expression_exact(expression, &env, limits) {
        Ok(evaluated) => Ok(evaluated.value),
        Err(ExprError::DivisionByZero) => Err("division by zero".to_string()),
        Err(_) => match eval_expression_float(expression, &env, limits) {
            Ok(evaluated) => Ok(evaluated.value),
            Err(error) => Err(format!("expression cannot be evaluated: {error}")),
        },
    }
}

fn check_constraint(
    constraint: &Constraint,
    default_symbol: Option<&str>,
    substitutions: &Substitutions,
    limits: &Limits,
) -> Result<(), String> {
    let kind = constraint.kind.trim().to_lowercase();

    if let Some(expression_text) = &constraint.expression {
        if let Ok(inequality) = parse_inequality(expression_text) {
            let lhs = substitute(&inequality.lhs, &substitutions.values);
            let rhs = substitute(&inequality.rhs, &substitutions.values);
            return evaluate_inequality_exprs(&lhs, inequality.op, &rhs, limits);
        }
        let expression = parse_expression(expression_text)
            .map_err(|error| format!("cannot parse expression '{expression_text}': {error}"))?;
        let substituted = substitute(&expression, &substitutions.values);
        let value = evaluate_expression(&substituted, limits)?;
        if let Some(expected) = &constraint.value {
            return match compare_numeric(&value, expected, limits) {
                Some(Ordering::Equal) => Ok(()),
                _ => Err(format!(
                    "expression '{}' evaluates to {} but is required to equal {}",
                    expression_text,
                    value.to_display_string(),
                    expected.to_display_string()
                )),
            };
        }
        return match sign_of(&value, limits) {
            Some(Ordering::Equal) => Err(format!(
                "constraint expression '{expression_text}' evaluates to zero"
            )),
            Some(_) => Ok(()),
            None => Err(format!(
                "constraint expression '{expression_text}' is not numeric"
            )),
        };
    }

    let symbol = constraint.symbol.as_deref().or(default_symbol);
    let Some(symbol) = symbol else {
        return Ok(());
    };
    let Some(expression) = substitutions.values.get(symbol) else {
        return Err(format!("no value available for constrained symbol '{symbol}'"));
    };
    let value = evaluate_expression(expression, limits)?;

    match kind.as_str() {
        "positive" | "greater_than_zero" | "gt_zero" => match sign_of(&value, limits) {
            Some(Ordering::Greater) => Ok(()),
            _ => Err(format!(
                "'{symbol}' = {} must be positive",
                value.to_display_string()
            )),
        },
        "nonnegative" | "non_negative" | "greater_or_equal_zero" | "gte_zero" => {
            match sign_of(&value, limits) {
                Some(Ordering::Greater) | Some(Ordering::Equal) => Ok(()),
                _ => Err(format!(
                    "'{symbol}' = {} must be non-negative",
                    value.to_display_string()
                )),
            }
        }
        "negative" | "less_than_zero" | "lt_zero" => match sign_of(&value, limits) {
            Some(Ordering::Less) => Ok(()),
            _ => Err(format!(
                "'{symbol}' = {} must be negative",
                value.to_display_string()
            )),
        },
        "nonpositive" | "non_positive" | "less_or_equal_zero" | "lte_zero" => {
            match sign_of(&value, limits) {
                Some(Ordering::Less) | Some(Ordering::Equal) => Ok(()),
                _ => Err(format!(
                    "'{symbol}' = {} must be non-positive",
                    value.to_display_string()
                )),
            }
        }
        "nonzero" | "not_zero" | "non_zero" => match sign_of(&value, limits) {
            Some(Ordering::Equal) | None => Err(format!(
                "'{symbol}' = {} must be non-zero",
                value.to_display_string()
            )),
            Some(_) => Ok(()),
        },
        "integer" => {
            let is_integer = if let Some(rational) = value.as_rational() {
                rational.is_integer()
            } else if let Some(number) = value.as_f64() {
                (number - number.round()).abs() <= limits.float_abs_tol
            } else {
                false
            };
            if is_integer {
                Ok(())
            } else {
                Err(format!(
                    "'{symbol}' = {} must be an integer",
                    value.to_display_string()
                ))
            }
        }
        "range" | "between" | "bounds" => {
            let inclusive = constraint.inclusive.unwrap_or(true);
            if let Some(lower) = &constraint.lower {
                let ok = match compare_numeric(&value, lower, limits) {
                    Some(Ordering::Greater) => true,
                    Some(Ordering::Equal) => inclusive,
                    _ => false,
                };
                if !ok {
                    return Err(format!(
                        "'{symbol}' = {} is below lower bound {}",
                        value.to_display_string(),
                        lower.to_display_string()
                    ));
                }
            }
            if let Some(upper) = &constraint.upper {
                let ok = match compare_numeric(&value, upper, limits) {
                    Some(Ordering::Less) => true,
                    Some(Ordering::Equal) => inclusive,
                    _ => false,
                };
                if !ok {
                    return Err(format!(
                        "'{symbol}' = {} is above upper bound {}",
                        value.to_display_string(),
                        upper.to_display_string()
                    ));
                }
            }
            Ok(())
        }
        "equals" | "equal" | "value" | "fixed" => match &constraint.value {
            Some(expected) => match compare_numeric(&value, expected, limits) {
                Some(Ordering::Equal) => Ok(()),
                _ => Err(format!(
                    "'{symbol}' = {} must equal {}",
                    value.to_display_string(),
                    expected.to_display_string()
                )),
            },
            None => Ok(()),
        },
        "greater_than" | "above" => match &constraint.value {
            Some(expected) => match compare_numeric(&value, expected, limits) {
                Some(Ordering::Greater) => Ok(()),
                _ => Err(format!(
                    "'{symbol}' = {} must be greater than {}",
                    value.to_display_string(),
                    expected.to_display_string()
                )),
            },
            None => Ok(()),
        },
        "at_least" | "greater_or_equal" => match &constraint.value {
            Some(expected) => match compare_numeric(&value, expected, limits) {
                Some(Ordering::Greater) | Some(Ordering::Equal) => Ok(()),
                _ => Err(format!(
                    "'{symbol}' = {} must be at least {}",
                    value.to_display_string(),
                    expected.to_display_string()
                )),
            },
            None => Ok(()),
        },
        "less_than" | "below" => match &constraint.value {
            Some(expected) => match compare_numeric(&value, expected, limits) {
                Some(Ordering::Less) => Ok(()),
                _ => Err(format!(
                    "'{symbol}' = {} must be less than {}",
                    value.to_display_string(),
                    expected.to_display_string()
                )),
            },
            None => Ok(()),
        },
        "at_most" | "less_or_equal" => match &constraint.value {
            Some(expected) => match compare_numeric(&value, expected, limits) {
                Some(Ordering::Less) | Some(Ordering::Equal) => Ok(()),
                _ => Err(format!(
                    "'{symbol}' = {} must be at most {}",
                    value.to_display_string(),
                    expected.to_display_string()
                )),
            },
            None => Ok(()),
        },
        _ => Ok(()),
    }
}
