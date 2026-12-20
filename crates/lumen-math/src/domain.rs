use std::collections::BTreeMap;

use lumen_core::domain::{DomainCheck, DomainModule, OperationSpec};
use lumen_core::error::{FailureReason, LumenError, LumenResult};
use lumen_core::limits::Limits;
use lumen_core::model::ProblemModel;
use lumen_core::trace::{
    CandidateSolution, EquationSolution, InequalityInterval, InequalitySolution, Step,
    VerificationLevel,
};
use lumen_core::value::{rational_to_f64, Value};
use lumen_expr::{
    eval_expression_exact, eval_expression_float, eval_inequality_float, parse_equation,
    parse_expression, parse_inequality, EvalEnv, EvalValue, Expr,
};
use lumen_symbolic::poly::rational_sqrt;
use lumen_symbolic::{
    solve_equation_with_limits, solve_inequality, solve_linear_system, Polynomial,
    RationalFunction, SymbolicError,
};
use lumen_units::{Dimension, UnitRegistry};
use num_rational::BigRational;
use num_traits::{Signed, Zero};

const OPERATIONS: &[(&str, &str, usize, usize)] = &[
    ("derive", "Apply a mathematical rule from the knowledge packages", 1, 1),
    (
        "expand_and_collect_like_terms",
        "Expand brackets and collect like terms",
        1,
        1,
    ),
    ("simplify", "Simplify an expression syntactically", 1, 1),
    (
        "move_terms_to_one_side",
        "Move all terms to one side of an equation or inequality",
        1,
        2,
    ),
    (
        "clear_denominators",
        "Multiply an equation by a non-zero common denominator",
        1,
        1,
    ),
    ("collect_like_terms", "Collect like terms", 1, 1),
    ("solve_linear", "Solve a linear equation", 1, 2),
    ("solve_quadratic", "Solve a quadratic equation", 1, 2),
    ("solve_polynomial", "Solve a polynomial equation", 1, 2),
    ("contradiction", "Detect a contradiction while solving", 1, 1),
    (
        "build_linear_system",
        "Normalize a linear system for elimination",
        2,
        64,
    ),
    (
        "gaussian_elimination",
        "Solve a linear system by exact Gaussian elimination",
        2,
        64,
    ),
    (
        "solve_constant_inequality",
        "Solve an inequality with a constant side",
        1,
        2,
    ),
    (
        "multiply_by_negative",
        "Multiply an inequality by a negative number",
        1,
        1,
    ),
    ("solve_linear_inequality", "Solve a linear inequality", 1, 2),
    (
        "solve_quadratic_inequality",
        "Solve a quadratic inequality",
        1,
        2,
    ),
    (
        "isolate_variable",
        "Express one variable in terms of the other symbols",
        1,
        3,
    ),
];

#[derive(Debug, Default, Clone, Copy)]
pub struct MathDomain;

impl MathDomain {
    pub fn new() -> Self {
        Self
    }

    pub fn knowledge_roots() -> Vec<String> {
        vec!["knowledge/mathematics".to_string()]
    }

    pub fn concept_roots() -> Vec<String> {
        vec!["knowledge/concepts/mathematics".to_string()]
    }

    pub fn explanation_roots() -> Vec<String> {
        vec!["knowledge/mathematics/explanations".to_string()]
    }
}

impl DomainModule for MathDomain {
    fn id(&self) -> &str {
        "mathematics"
    }

    fn operations(&self) -> Vec<OperationSpec> {
        OPERATIONS
            .iter()
            .map(|(id, name, min_arity, max_arity)| {
                OperationSpec::new(*id, 1, *name, *min_arity, *max_arity)
            })
            .collect()
    }

    fn knowledge_paths(&self) -> Vec<String> {
        Self::knowledge_roots()
    }

    fn concept_paths(&self) -> Vec<String> {
        Self::concept_roots()
    }

    fn explanation_paths(&self) -> Vec<String> {
        Self::explanation_roots()
    }

    fn solve_equation(
        &self,
        equation: &str,
        unknown: &str,
        limits: &Limits,
    ) -> LumenResult<EquationSolution> {
        solve_equation_with_limits(equation, unknown, limits).map_err(map_symbolic_error)
    }

    fn solve_system(
        &self,
        equations: &[String],
        unknowns: &[String],
        _limits: &Limits,
    ) -> LumenResult<EquationSolution> {
        solve_linear_system(equations, unknowns).map_err(map_symbolic_error)
    }

    fn solve_inequality(
        &self,
        inequality: &str,
        unknown: &str,
        _limits: &Limits,
    ) -> LumenResult<InequalitySolution> {
        solve_inequality(inequality, unknown).map_err(map_symbolic_error)
    }

    fn validate_solution(
        &self,
        problem: &ProblemModel,
        candidate: &CandidateSolution,
        limits: &Limits,
    ) -> Vec<DomainCheck> {
        let mut checks = Vec::new();
        if candidate.failure_reason.is_some()
            && candidate.solutions.is_empty()
            && candidate.intervals.is_none()
            && candidate.steps.is_empty()
        {
            return checks;
        }
        let registry = UnitRegistry::si();
        let equations = problem.equation_texts().unwrap_or_default();
        let unknowns: Vec<String> = problem
            .unknowns
            .iter()
            .map(|unknown| unknown.symbol.clone())
            .collect();

        if !equations.is_empty() {
            validate_equations(
                problem,
                candidate,
                &equations,
                &unknowns,
                &registry,
                limits,
                &mut checks,
            );
        }

        if let Some(solution) = &candidate.intervals {
            validate_inequalities(problem, solution, limits, &mut checks);
        }

        if candidate.steps.iter().any(|step| step.rule_id.is_some()) {
            validate_rule_steps(problem, candidate, &registry, limits, &mut checks);
        }

        if equations.is_empty()
            && candidate.intervals.is_none()
            && candidate.steps.is_empty()
            && !candidate.solutions.is_empty()
        {
            validate_known_outputs(problem, candidate, &registry, limits, &mut checks);
        }

        checks
    }
}

fn map_symbolic_error(error: SymbolicError) -> LumenError {
    let reason = match &error {
        SymbolicError::Unsupported(_)
        | SymbolicError::NotPolynomial(_)
        | SymbolicError::Transcendental(_) => FailureReason::UnsupportedExpression(error.to_string()),
        SymbolicError::InfiniteSolutions(_) => FailureReason::Ambiguity(error.to_string()),
        SymbolicError::NoSolution(_) | SymbolicError::NoRealSolution => {
            FailureReason::Contradiction(error.to_string())
        }
        SymbolicError::DivisionByZero(_) => FailureReason::InvalidInput(error.to_string()),
    };
    LumenError::Failure(reason)
}

fn numeric(value: &Value, limits: &Limits) -> Result<f64, String> {
    if let Some(number) = value.as_f64() {
        if number.is_finite() {
            return Ok(number);
        }
        return Err(format!(
            "value {} is not finite",
            value.to_display_string()
        ));
    }
    if let Value::Symbolic(text) = value {
        let expression = parse_expression(text)
            .map_err(|error| format!("cannot parse symbolic value '{text}': {error}"))?;
        let evaluated = eval_expression_float(&expression, &EvalEnv::new(), limits)
            .map_err(|error| format!("cannot evaluate symbolic value '{text}': {error}"))?;
        if let Some(number) = evaluated.value.as_f64() {
            if number.is_finite() {
                return Ok(number);
            }
        }
    }
    Err(format!(
        "value {} is not numeric",
        value.to_display_string()
    ))
}

fn close(left: f64, right: f64, limits: &Limits) -> bool {
    if !left.is_finite() || !right.is_finite() {
        return false;
    }
    let scale = left.abs().max(right.abs()).max(1.0);
    (left - right).abs() <= limits.float_abs_tol.max(limits.float_rel_tol * scale)
}

fn format_numbers(values: &[f64]) -> String {
    if values.is_empty() {
        return "none".to_string();
    }
    values
        .iter()
        .map(|value| format!("{value}"))
        .collect::<Vec<_>>()
        .join(", ")
}

fn build_env(
    problem: &ProblemModel,
    values: &BTreeMap<String, Value>,
    registry: &UnitRegistry,
    limits: &Limits,
) -> Result<EvalEnv, String> {
    let mut env = EvalEnv::new();
    for known in &problem.knowns {
        let fact = lumen_solver::quantity_fact(known, registry)
            .map_err(|error| format!("known quantity '{}': {error}", known.symbol))?;
        env.insert(
            known.symbol.clone(),
            EvalValue::new(fact.value, fact.dimension, None),
        );
    }
    for (symbol, value) in values {
        let number = numeric(value, limits)?;
        let stored = match value {
            Value::Rational(rational) => Value::Rational(rational.clone()),
            _ => Value::float(number),
        };
        env.insert(
            symbol.clone(),
            EvalValue::new(stored, Dimension::dimensionless(), None),
        );
    }
    Ok(env)
}

fn known_replacements(problem: &ProblemModel, registry: &UnitRegistry) -> BTreeMap<String, Expr> {
    let mut replacements = BTreeMap::new();
    for known in &problem.knowns {
        if let Ok(fact) = lumen_solver::quantity_fact(known, registry) {
            if let Value::Rational(rational) = &fact.value {
                replacements.insert(known.symbol.clone(), Expr::Number(rational.clone()));
            }
        }
    }
    replacements
}

fn substitute_knowns(expression: &Expr, replacements: &BTreeMap<String, Expr>) -> Expr {
    match expression {
        Expr::Number(_) => expression.clone(),
        Expr::Symbol(name) => replacements
            .get(name)
            .cloned()
            .unwrap_or_else(|| expression.clone()),
        Expr::Add(terms) => Expr::Add(
            terms
                .iter()
                .map(|term| substitute_knowns(term, replacements))
                .collect(),
        ),
        Expr::Sub(lhs, rest) => Expr::Sub(
            Box::new(substitute_knowns(lhs, replacements)),
            rest.iter()
                .map(|term| substitute_knowns(term, replacements))
                .collect(),
        ),
        Expr::Mul(factors) => Expr::Mul(
            factors
                .iter()
                .map(|factor| substitute_knowns(factor, replacements))
                .collect(),
        ),
        Expr::Div(lhs, rhs) => Expr::Div(
            Box::new(substitute_knowns(lhs, replacements)),
            Box::new(substitute_knowns(rhs, replacements)),
        ),
        Expr::Pow(base, exponent) => Expr::Pow(
            Box::new(substitute_knowns(base, replacements)),
            Box::new(substitute_knowns(exponent, replacements)),
        ),
        Expr::Neg(inner) => Expr::Neg(Box::new(substitute_knowns(inner, replacements))),
        Expr::Sqrt(inner) => Expr::Sqrt(Box::new(substitute_knowns(inner, replacements))),
        Expr::Root(inner, degree) => {
            Expr::Root(Box::new(substitute_knowns(inner, replacements)), *degree)
        }
        Expr::Abs(inner) => Expr::Abs(Box::new(substitute_knowns(inner, replacements))),
        Expr::Min(terms) => Expr::Min(
            terms
                .iter()
                .map(|term| substitute_knowns(term, replacements))
                .collect(),
        ),
        Expr::Max(terms) => Expr::Max(
            terms
                .iter()
                .map(|term| substitute_knowns(term, replacements))
                .collect(),
        ),
        Expr::Func(name, args) => Expr::Func(
            name.clone(),
            args.iter()
                .map(|argument| substitute_knowns(argument, replacements))
                .collect(),
        ),
    }
}

struct EquationShape {
    variable: String,
    polynomial: Polynomial,
    denominator: Polynomial,
    single_variable: bool,
    identity: bool,
    expected_roots: Vec<f64>,
    quadratic: Option<(BigRational, BigRational, BigRational)>,
}

fn denominator_zero_at(
    denominator: &Polynomial,
    variable: &str,
    exact: Option<&BigRational>,
    approximate: f64,
    limits: &Limits,
) -> bool {
    if denominator.degree_in(variable) == 0 {
        return denominator.is_zero();
    }
    if let Some(value) = exact {
        if let Some(evaluated) = denominator.evaluate_univariate(variable, value) {
            return evaluated.is_zero();
        }
    }
    let expression = denominator.to_expr();
    let mut env = EvalEnv::new();
    env.insert(
        variable.to_string(),
        EvalValue::new(Value::float(approximate), Dimension::dimensionless(), None),
    );
    match eval_expression_float(&expression, &env, limits) {
        Ok(evaluated) => evaluated
            .value
            .as_f64()
            .map(|value| value.abs() <= limits.float_abs_tol.max(1e-12))
            .unwrap_or(false),
        Err(_) => false,
    }
}

fn analyze_equation(
    text: &str,
    unknowns: &[String],
    replacements: &BTreeMap<String, Expr>,
    limits: &Limits,
) -> Option<EquationShape> {
    let equation = parse_equation(text).ok()?;
    let difference = Expr::Sub(Box::new(equation.lhs.clone()), vec![equation.rhs.clone()]);
    let difference = substitute_knowns(&difference, replacements);
    let rational = RationalFunction::from_expr(&difference).ok()?;
    let polynomial = rational.numerator.clone();
    let denominator = rational.denominator.clone();
    let variables = polynomial.variables();
    let variable = match unknowns.iter().find(|name| variables.contains(name)) {
        Some(name) => name.clone(),
        None => {
            if variables.len() == 1 {
                variables[0].clone()
            } else if variables.is_empty() {
                unknowns.first().cloned()?
            } else {
                return None;
            }
        }
    };
    let single_variable = variables.iter().all(|name| name == &variable);
    if !single_variable || !single_variable_degree_supported(&polynomial, &variable) {
        return Some(EquationShape {
            variable,
            polynomial,
            denominator,
            single_variable,
            identity: false,
            expected_roots: Vec::new(),
            quadratic: None,
        });
    }
    let degree = polynomial.degree_in(&variable);
    let coefficient_const = |power: u32| polynomial.coeff_in(&variable, power).constant_value();
    let c = coefficient_const(0)?;
    let b = if degree >= 1 {
        coefficient_const(1)?
    } else {
        BigRational::zero()
    };
    let a = if degree >= 2 {
        coefficient_const(2)?
    } else {
        BigRational::zero()
    };
    let mut expected = Vec::new();
    let mut quadratic = None;
    match degree {
        0 => {}
        1 => {
            if !b.is_zero() {
                let root = (-c.clone()) / b.clone();
                let approx = rational_to_f64(&root).ok()?;
                if !denominator_zero_at(&denominator, &variable, Some(&root), approx, limits) {
                    expected.push(approx);
                }
            }
        }
        2 => {
            quadratic = Some((a.clone(), b.clone(), c.clone()));
            let discriminant = &b * &b - BigRational::from_integer(4.into()) * &a * &c;
            if discriminant.is_zero() {
                let root = (-b.clone()) / (BigRational::from_integer(2.into()) * &a);
                let approx = rational_to_f64(&root).ok()?;
                if !denominator_zero_at(&denominator, &variable, Some(&root), approx, limits) {
                    expected.push(approx);
                }
            } else if discriminant.is_positive() {
                if let Some(root_disc) = rational_sqrt(&discriminant) {
                    let two_a = BigRational::from_integer(2.into()) * &a;
                    let first = (-b.clone() - &root_disc) / two_a.clone();
                    let second = (-b.clone() + &root_disc) / two_a;
                    for root in [first, second] {
                        let approx = rational_to_f64(&root).ok()?;
                        if !denominator_zero_at(&denominator, &variable, Some(&root), approx, limits)
                        {
                            expected.push(approx);
                        }
                    }
                } else {
                    let a_f = rational_to_f64(&a).ok()?;
                    let b_f = rational_to_f64(&b).ok()?;
                    let disc_f = rational_to_f64(&discriminant).ok()?;
                    let sqrt_disc = disc_f.sqrt();
                    let first = (-b_f - sqrt_disc) / (2.0 * a_f);
                    let second = (-b_f + sqrt_disc) / (2.0 * a_f);
                    for approx in [first, second] {
                        if !denominator_zero_at(&denominator, &variable, None, approx, limits) {
                            expected.push(approx);
                        }
                    }
                }
            }
        }
        _ => {}
    }
    expected.sort_by(|left, right| left.partial_cmp(right).unwrap_or(std::cmp::Ordering::Equal));
    let identity = polynomial.is_zero();
    Some(EquationShape {
        variable,
        polynomial,
        denominator,
        single_variable,
        identity,
        expected_roots: expected,
        quadratic,
    })
}

fn single_variable_degree_supported(polynomial: &Polynomial, variable: &str) -> bool {
    polynomial.degree_in(variable) <= 2
}

fn candidate_roots(
    candidate: &CandidateSolution,
    variable: &str,
    limits: &Limits,
) -> Result<Vec<f64>, String> {
    let mut roots: Vec<f64> = Vec::new();
    for (index, assignment) in candidate.solutions.iter().enumerate() {
        let Some(value) = assignment.values.get(variable) else {
            return Err(format!(
                "solution {} has no value for '{variable}'",
                index + 1
            ));
        };
        let number = numeric(value, limits)?;
        if !roots
            .iter()
            .any(|existing| close(*existing, number, limits))
        {
            roots.push(number);
        }
    }
    Ok(roots)
}

fn residual_check(text: &str, env: &EvalEnv, limits: &Limits) -> (bool, String) {
    let equation = match parse_equation(text) {
        Ok(equation) => equation,
        Err(error) => return (false, format!("cannot parse equation '{text}': {error}")),
    };
    let lhs = match eval_expression_float(&equation.lhs, env, limits) {
        Ok(value) => value,
        Err(error) => return (false, format!("left side cannot be evaluated: {error}")),
    };
    let rhs = match eval_expression_float(&equation.rhs, env, limits) {
        Ok(value) => value,
        Err(error) => return (false, format!("right side cannot be evaluated: {error}")),
    };
    let (Some(left), Some(right)) = (lhs.value.as_f64(), rhs.value.as_f64()) else {
        return (false, "equation sides are not numeric at the candidate".to_string());
    };
    let difference = (left - right).abs();
    let scale = left.abs().max(right.abs()).max(1.0);
    let tolerance = limits.float_abs_tol.max(limits.float_rel_tol * scale);
    if difference <= tolerance {
        (
            true,
            format!("residual |lhs - rhs| = {difference:.3e} within tolerance {tolerance:.3e}"),
        )
    } else {
        (
            false,
            format!("residual |lhs - rhs| = {difference:.3e} exceeds tolerance {tolerance:.3e}"),
        )
    }
}

fn validate_equations(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    equations: &[String],
    unknowns: &[String],
    registry: &UnitRegistry,
    limits: &Limits,
    checks: &mut Vec<DomainCheck>,
) {
    for (solution_index, assignment) in candidate.solutions.iter().enumerate() {
        let env = match build_env(problem, &assignment.values, registry, limits) {
            Ok(env) => env,
            Err(message) => {
                checks.push(
                    DomainCheck::new(
                        format!("D.residual.solution{}.environment", solution_index + 1),
                        VerificationLevel::D,
                        false,
                        message,
                    )
                    .independent(),
                );
                continue;
            }
        };
        for (equation_index, text) in equations.iter().enumerate() {
            let (passed, message) = residual_check(text, &env, limits);
            checks.push(
                DomainCheck::new(
                    format!(
                        "D.residual.solution{}.equation{}",
                        solution_index + 1,
                        equation_index + 1
                    ),
                    VerificationLevel::D,
                    passed,
                    message,
                )
                .independent(),
            );
        }
    }

    let replacements = known_replacements(problem, registry);
    for (equation_index, text) in equations.iter().enumerate() {
        let number = equation_index + 1;
        let Some(shape) = analyze_equation(text, unknowns, &replacements, limits) else {
            continue;
        };
        if !shape.single_variable {
            continue;
        }
        let roots = candidate_roots(candidate, &shape.variable, limits);
        if shape.identity {
            checks.push(
                DomainCheck::new(
                    format!("D.completeness.equation{number}"),
                    VerificationLevel::D,
                    false,
                    "equation is an identity: the solution set is infinite, not a finite candidate",
                )
                .independent(),
            );
            continue;
        }
        let degree = shape.polynomial.degree_in(&shape.variable);
        if degree > 2 {
            continue;
        }
        let (passed, message) = match &roots {
            Err(message) => (false, message.clone()),
            Ok(roots) => {
                let missing: Vec<f64> = shape
                    .expected_roots
                    .iter()
                    .copied()
                    .filter(|expected| !roots.iter().any(|root| close(*root, *expected, limits)))
                    .collect();
                let extra: Vec<f64> = roots
                    .iter()
                    .copied()
                    .filter(|root| {
                        !shape
                            .expected_roots
                            .iter()
                            .any(|expected| close(*root, *expected, limits))
                    })
                    .collect();
                let passed = missing.is_empty() && extra.is_empty() && candidate.complete;
                let mut parts = Vec::new();
                if !candidate.complete {
                    parts.push("candidate solution set is marked incomplete".to_string());
                }
                if !missing.is_empty() {
                    parts.push(format!("missed roots: {}", format_numbers(&missing)));
                }
                if !extra.is_empty() {
                    parts.push(format!(
                        "unexpected or extraneous roots: {}",
                        format_numbers(&extra)
                    ));
                }
                if passed {
                    parts.push(format!(
                        "root set matches independent computation: expected [{}], found [{}]",
                        format_numbers(&shape.expected_roots),
                        format_numbers(roots)
                    ));
                }
                (passed, parts.join("; "))
            }
        };
        checks.push(
            DomainCheck::new(
                format!("D.completeness.equation{number}"),
                VerificationLevel::D,
                passed,
                message,
            )
            .independent(),
        );

        if shape.denominator.degree_in(&shape.variable) > 0 {
            let (domain_passed, domain_message) = match &roots {
                Err(message) => (false, message.clone()),
                Ok(roots) => {
                    let violations: Vec<f64> = roots
                        .iter()
                        .copied()
                        .filter(|root| {
                            denominator_zero_at(&shape.denominator, &shape.variable, None, *root, limits)
                        })
                        .collect();
                    if violations.is_empty() {
                        (
                            true,
                            "denominator is non-zero at every candidate root".to_string(),
                        )
                    } else {
                        (
                            false,
                            format!(
                                "candidate root(s) {} make a denominator zero",
                                format_numbers(&violations)
                            ),
                        )
                    }
                }
            };
            checks.push(
                DomainCheck::new(
                    format!("D.domain.equation{number}"),
                    VerificationLevel::D,
                    domain_passed,
                    domain_message,
                )
                .independent(),
            );
        }

        if let Some((a, b, c)) = &shape.quadratic {
            let (vieta_passed, vieta_message) = match &roots {
                Err(message) => (false, message.clone()),
                Ok(roots) => {
                    let discriminant =
                        b * b - BigRational::from_integer(4.into()) * a * c;
                    if discriminant.is_negative() {
                        if roots.is_empty() {
                            (
                                true,
                                "discriminant is negative: no real roots, candidate has none"
                                    .to_string(),
                            )
                        } else {
                            (
                                false,
                                format!(
                                    "discriminant is negative but candidate has roots [{}]",
                                    format_numbers(roots)
                                ),
                            )
                        }
                    } else {
                        let expected_count = if discriminant.is_zero() { 1 } else { 2 };
                        if roots.len() != expected_count {
                            (
                                false,
                                format!(
                                    "Vieta check expects {expected_count} distinct root(s) for the discriminant, candidate has {}",
                                    roots.len()
                                ),
                            )
                        } else {
                            let (sum, product) = if expected_count == 1 {
                                let root = roots[0];
                                (2.0 * root, root * root)
                            } else {
                                (roots[0] + roots[1], roots[0] * roots[1])
                            };
                            let expected_sum =
                                rational_to_f64(&((-b.clone()) / a.clone())).unwrap_or(f64::NAN);
                            let expected_product =
                                rational_to_f64(&(c.clone() / a.clone())).unwrap_or(f64::NAN);
                            let passed =
                                close(sum, expected_sum, limits) && close(product, expected_product, limits);
                            let message = if passed {
                                format!(
                                    "Vieta: sum {sum} = {expected_sum}, product {product} = {expected_product}"
                                )
                            } else {
                                format!(
                                    "Vieta mismatch: candidate sum {sum} vs {expected_sum}, product {product} vs {expected_product}"
                                )
                            };
                            (passed, message)
                        }
                    }
                }
            };
            checks.push(
                DomainCheck::new(
                    format!("D.vieta.equation{number}"),
                    VerificationLevel::D,
                    vieta_passed,
                    vieta_message,
                )
                .independent(),
            );
        }
    }
}

fn interval_contains(interval: &InequalityInterval, x: f64, limits: &Limits) -> bool {
    let epsilon = |bound: f64| limits.float_abs_tol.max(limits.float_rel_tol * bound.abs().max(1.0));
    let lower_ok = match &interval.lower {
        None => true,
        Some(bound) => match numeric(bound, limits) {
            Ok(bound) => {
                let tolerance = epsilon(bound);
                if interval.lower_inclusive {
                    x >= bound - tolerance
                } else {
                    x > bound + tolerance
                }
            }
            Err(_) => false,
        },
    };
    let upper_ok = match &interval.upper {
        None => true,
        Some(bound) => match numeric(bound, limits) {
            Ok(bound) => {
                let tolerance = epsilon(bound);
                if interval.upper_inclusive {
                    x <= bound + tolerance
                } else {
                    x < bound - tolerance
                }
            }
            Err(_) => false,
        },
    };
    lower_ok && upper_ok
}

fn interval_sample(interval: &InequalityInterval, limits: &Limits) -> Option<f64> {
    let lower = match &interval.lower {
        Some(value) => Some(numeric(value, limits).ok()?),
        None => None,
    };
    let upper = match &interval.upper {
        Some(value) => Some(numeric(value, limits).ok()?),
        None => None,
    };
    match (lower, upper) {
        (None, None) => Some(0.0),
        (Some(lower), None) => Some(lower + lower.abs().max(1.0) * 0.5),
        (None, Some(upper)) => Some(upper - upper.abs().max(1.0) * 0.5),
        (Some(lower), Some(upper)) => {
            if (upper - lower).abs() <= limits.float_abs_tol {
                Some(lower)
            } else {
                Some((lower + upper) / 2.0)
            }
        }
    }
}

fn intervals_match(
    reference: &[InequalityInterval],
    candidate: &[InequalityInterval],
    limits: &Limits,
) -> bool {
    if reference.len() != candidate.len() {
        return false;
    }
    reference.iter().zip(candidate.iter()).all(|(ref_int, cand_int)| {
        let bound_matches = |left: &Option<Value>, right: &Option<Value>| match (left, right) {
            (None, None) => true,
            (Some(a), Some(b)) => match (numeric(a, limits), numeric(b, limits)) {
                (Ok(a), Ok(b)) => close(a, b, limits),
                _ => false,
            },
            _ => false,
        };
        bound_matches(&ref_int.lower, &cand_int.lower)
            && bound_matches(&ref_int.upper, &cand_int.upper)
            && ref_int.lower_inclusive == cand_int.lower_inclusive
            && ref_int.upper_inclusive == cand_int.upper_inclusive
    })
}

fn format_intervals(intervals: &[InequalityInterval], unknown: &str) -> String {
    if intervals.is_empty() {
        return "no solutions".to_string();
    }
    intervals
        .iter()
        .map(|interval| interval.to_expression(unknown))
        .collect::<Vec<_>>()
        .join(" or ")
}

fn sample_inequality(
    text: &str,
    unknown: &str,
    intervals: &[InequalityInterval],
    limits: &Limits,
) -> (bool, String) {
    let inequality = match parse_inequality(text) {
        Ok(inequality) => inequality,
        Err(error) => return (false, format!("cannot parse inequality '{text}': {error}")),
    };
    let holds = |x: f64| -> Result<bool, String> {
        let mut env = EvalEnv::new();
        env.insert(
            unknown.to_string(),
            EvalValue::new(Value::float(x), Dimension::dimensionless(), None),
        );
        eval_inequality_float(&inequality, &env, limits).map_err(|error| error.to_string())
    };
    if intervals.is_empty() {
        for probe in [0.0, 1.0, -1.0, 2.0, -2.0, 0.5, -0.5, 10.0, -10.0] {
            match holds(probe) {
                Ok(true) => {
                    return (
                        false,
                        format!(
                            "candidate claims no solutions, but x = {probe} satisfies '{text}'"
                        ),
                    )
                }
                Ok(false) => {}
                Err(error) => {
                    return (
                        false,
                        format!("cannot evaluate inequality at x = {probe}: {error}"),
                    )
                }
            }
        }
        return (
            true,
            "no-solution claim holds at probe points".to_string(),
        );
    }
    for interval in intervals {
        let Some(sample) = interval_sample(interval, limits) else {
            return (false, "cannot pick a sample point inside a candidate interval".to_string());
        };
        match holds(sample) {
            Ok(true) => {}
            Ok(false) => {
                return (
                    false,
                    format!(
                        "sample point x = {sample} inside candidate interval does not satisfy '{text}'"
                    ),
                )
            }
            Err(error) => {
                return (
                    false,
                    format!("cannot evaluate inequality at x = {sample}: {error}"),
                )
            }
        }
    }
    let contains = |x: f64| intervals.iter().any(|interval| interval_contains(interval, x, limits));
    let mut probes = Vec::new();
    for interval in intervals {
        for bound in [&interval.lower, &interval.upper] {
            if let Some(value) = bound {
                if let Ok(bound) = numeric(value, limits) {
                    let delta = bound.abs().max(1.0) * 0.25;
                    probes.push(bound - delta);
                    probes.push(bound + delta);
                    probes.push(bound);
                }
            }
        }
    }
    for probe in probes {
        if contains(probe) {
            continue;
        }
        if let Ok(true) = holds(probe) {
            return (
                false,
                format!(
                    "candidate misses solution region: x = {probe} satisfies '{text}' but is not in the interval set"
                ),
            );
        }
    }
    (
        true,
        "sample points inside intervals satisfy the inequality and outside probes do not"
            .to_string(),
    )
}

fn validate_inequalities(
    problem: &ProblemModel,
    solution: &InequalitySolution,
    limits: &Limits,
    checks: &mut Vec<DomainCheck>,
) {
    let unknown = solution.unknown.clone();
    let texts: Vec<String> = if !problem.inequalities.is_empty() {
        problem.inequalities.clone()
    } else if !solution.original.is_empty() {
        vec![solution.original.clone()]
    } else {
        Vec::new()
    };
    if texts.is_empty() {
        checks.push(
            DomainCheck::new(
                "D.inequality.statement",
                VerificationLevel::D,
                false,
                "no inequality statement available to verify the candidate intervals",
            )
            .independent(),
        );
        return;
    }
    for (index, text) in texts.iter().enumerate() {
        let number = index + 1;
        let (resolve_passed, resolve_message) = match solve_inequality(text, &unknown) {
            Ok(reference) => {
                if intervals_match(&reference.intervals, &solution.intervals, limits) {
                    (
                        true,
                        format!(
                            "candidate intervals match independent re-solve: {}",
                            format_intervals(&solution.intervals, &unknown)
                        ),
                    )
                } else {
                    (
                        false,
                        format!(
                            "candidate intervals '{}' differ from independent re-solve '{}'",
                            format_intervals(&solution.intervals, &unknown),
                            format_intervals(&reference.intervals, &unknown)
                        ),
                    )
                }
            }
            Err(error) => (false, format!("independent re-solve failed: {error}")),
        };
        checks.push(
            DomainCheck::new(
                format!("D.inequality{number}.resolve"),
                VerificationLevel::D,
                resolve_passed,
                resolve_message,
            )
            .independent(),
        );
        let (sample_passed, sample_message) =
            sample_inequality(text, &unknown, &solution.intervals, limits);
        checks.push(
            DomainCheck::new(
                format!("D.inequality{number}.sampling"),
                VerificationLevel::D,
                sample_passed,
                sample_message,
            )
            .independent(),
        );
    }
}

fn resolve_input(
    input_id: &str,
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    registry: &UnitRegistry,
) -> Result<(String, Value, Dimension), String> {
    if let Some(rest) = input_id.strip_prefix("fact-") {
        let index: usize = rest
            .parse()
            .map_err(|_| format!("invalid input reference '{input_id}'"))?;
        let position = index
            .checked_sub(1)
            .ok_or_else(|| format!("invalid input reference '{input_id}'"))?;
        let known = problem
            .knowns
            .get(position)
            .ok_or_else(|| format!("input reference '{input_id}' is out of range"))?;
        let fact = lumen_solver::quantity_fact(known, registry).map_err(|error| error.to_string())?;
        Ok((known.symbol.clone(), fact.value, fact.dimension))
    } else if let Some(rest) = input_id.strip_prefix("step-") {
        let step_number: u32 = rest
            .parse()
            .map_err(|_| format!("invalid input reference '{input_id}'"))?;
        let source = candidate
            .steps
            .iter()
            .find(|step| step.step_id == step_number)
            .ok_or_else(|| format!("input reference '{input_id}' not found"))?;
        let result = source
            .result
            .as_ref()
            .ok_or_else(|| format!("input reference '{input_id}' has no result"))?;
        let dimension = Dimension::parse(&result.dimension)
            .map_err(|error| format!("invalid dimension '{}': {error}", result.dimension))?;
        Ok((result.symbol.clone(), result.value.clone(), dimension))
    } else {
        Err(format!("unrecognized input reference '{input_id}'"))
    }
}

fn recompute_rule_step(
    step: &Step,
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    registry: &UnitRegistry,
    limits: &Limits,
) -> Result<(bool, String), String> {
    let expression_text = step
        .expression
        .as_deref()
        .ok_or_else(|| "rule step has no recomputable expression".to_string())?;
    let result = step
        .result
        .as_ref()
        .ok_or_else(|| "rule step has no result".to_string())?;
    let mut env = EvalEnv::new();
    for input_id in &step.inputs {
        let (symbol, value, dimension) = resolve_input(input_id, problem, candidate, registry)?;
        env.insert(symbol, EvalValue::new(value, dimension, None));
    }
    let expression = parse_expression(expression_text)
        .map_err(|error| format!("cannot parse expression '{expression_text}': {error}"))?;
    let evaluated = match eval_expression_exact(&expression, &env, limits) {
        Ok(value) => value,
        Err(_) => eval_expression_float(&expression, &env, limits)
            .map_err(|error| format!("cannot evaluate '{expression_text}': {error}"))?,
    };
    let declared_dimension = Dimension::parse(&result.dimension)
        .map_err(|error| format!("invalid result dimension '{}': {error}", result.dimension))?;
    if evaluated.dimension != declared_dimension {
        return Ok((
            false,
            format!(
                "dimension of '{expression_text}' is {} but the step declares {}",
                evaluated.dimension, declared_dimension
            ),
        ));
    }
    let expected = numeric(&result.value, limits)?;
    let actual = numeric(&evaluated.value, limits)?;
    if close(actual, expected, limits) {
        Ok((
            true,
            format!("'{expression_text}' recomputed to {actual}, matching reported {expected}"),
        ))
    } else {
        Ok((
            false,
            format!("'{expression_text}' recomputes to {actual}, but the step reports {expected}"),
        ))
    }
}

fn validate_rule_steps(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    registry: &UnitRegistry,
    limits: &Limits,
    checks: &mut Vec<DomainCheck>,
) {
    for (index, step) in candidate.steps.iter().enumerate() {
        if step.rule_id.is_none() {
            continue;
        }
        let (passed, message) =
            match recompute_rule_step(step, problem, candidate, registry, limits) {
                Ok(outcome) => outcome,
                Err(message) => (false, message),
            };
        checks.push(
            DomainCheck::new(
                format!("D.rule_step{}", index + 1),
                VerificationLevel::D,
                passed,
                message,
            )
            .independent(),
        );
    }
}

fn validate_known_outputs(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    registry: &UnitRegistry,
    limits: &Limits,
    checks: &mut Vec<DomainCheck>,
) {
    for (solution_index, assignment) in candidate.solutions.iter().enumerate() {
        let mut passed = true;
        let mut notes: Vec<String> = Vec::new();
        for output in &problem.requested_outputs {
            let Some(value) = assignment.values.get(output) else {
                passed = false;
                notes.push(format!("missing value for '{output}'"));
                continue;
            };
            let Some(known) = problem.knowns.iter().find(|known| &known.symbol == output) else {
                passed = false;
                notes.push(format!("no independent check available for output '{output}'"));
                continue;
            };
            match (
                lumen_solver::quantity_fact(known, registry),
                numeric(value, limits),
            ) {
                (Ok(fact), Ok(actual)) => match fact.value.as_f64() {
                    Some(expected) if close(actual, expected, limits) => {}
                    Some(expected) => {
                        passed = false;
                        notes.push(format!(
                            "'{output}' = {actual}, but the known value is {expected}"
                        ));
                    }
                    None => {
                        passed = false;
                        notes.push(format!("known value for '{output}' is not numeric"));
                    }
                },
                (Err(error), _) => {
                    passed = false;
                    notes.push(format!("known '{output}': {error}"));
                }
                (_, Err(error)) => {
                    passed = false;
                    notes.push(error);
                }
            }
        }
        if passed {
            notes.push("requested outputs match known quantities".to_string());
        }
        checks.push(
            DomainCheck::new(
                format!("D.requested_outputs.solution{}", solution_index + 1),
                VerificationLevel::D,
                passed,
                notes.join("; "),
            )
            .independent(),
        );
    }
}

