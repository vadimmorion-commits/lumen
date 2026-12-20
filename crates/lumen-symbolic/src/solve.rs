use std::collections::BTreeMap;

use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::{One, Signed, ToPrimitive, Zero};
use serde::{Deserialize, Serialize};

use lumen_core::{
    EquationSolution, InequalityInterval, InequalitySolution, Limits, SolutionAssignment,
    TransformRecord, Value,
};
use lumen_expr::{
    eval_expression_float, parse_equation, parse_expression, parse_inequality, EvalEnv, Expr,
    IneqOp, Inequality,
};

use crate::error::SymbolicError;
use crate::poly::{rational_sqrt, Monomial, Polynomial, RationalFunction};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Isolation {
    pub variable: String,
    pub original: String,
    pub result_expression: String,
    pub result: String,
    pub condition: String,
    #[serde(default)]
    pub restrictions: Vec<String>,
    #[serde(default)]
    pub transforms: Vec<TransformRecord>,
}

pub fn simplify_expression(expr: &Expr) -> TransformRecord {
    match Polynomial::from_expr(expr) {
        Ok(poly) => TransformRecord::new(
            "expand_and_collect_like_terms",
            expr.to_string(),
            poly.to_expr().to_string(),
            "equivalence for all values of the variables",
        ),
        Err(_) => TransformRecord::new(
            "simplify",
            expr.to_string(),
            expr.to_string(),
            "syntactically identical: no supported polynomial simplification",
        ),
    }
}

pub fn simplify_str(input: &str) -> Result<TransformRecord, SymbolicError> {
    let expr = parse_expression(input).map_err(|error| SymbolicError::Unsupported(error.to_string()))?;
    Ok(simplify_expression(&expr))
}

pub fn solve_equation(equation: &str, unknown: &str) -> Result<EquationSolution, SymbolicError> {
    solve_equation_with_limits(equation, unknown, &Limits::default())
}

pub fn solve_equation_with_limits(
    equation: &str,
    unknown: &str,
    limits: &Limits,
) -> Result<EquationSolution, SymbolicError> {
    let parsed = parse_equation(equation).map_err(|error| SymbolicError::Unsupported(error.to_string()))?;
    let symbols = parsed.symbols();
    let foreign: Vec<String> = symbols
        .iter()
        .filter(|symbol| symbol.as_str() != unknown)
        .cloned()
        .collect();
    if !foreign.is_empty() {
        return Err(SymbolicError::Unsupported(format!(
            "equation contains other symbols: {}",
            foreign.join(", ")
        )));
    }

    let difference = Expr::Sub(Box::new(parsed.lhs.clone()), vec![parsed.rhs.clone()]);
    let rational = RationalFunction::from_expr(&difference)?;
    let numerator = rational.numerator.clone();
    let denominator = rational.denominator.clone();
    let has_denominator = denominator.degree_in(unknown) > 0;
    let mut transforms = Vec::new();
    let mut conditions = Vec::new();
    let mut restrictions = Vec::new();

    transforms.push(TransformRecord::new(
        "move_terms_to_one_side",
        parsed.to_expression(),
        format!("{difference} = 0"),
        "equivalent: subtract the right-hand side from both sides",
    ));

    if numerator.is_zero() {
        return Err(SymbolicError::InfiniteSolutions(unknown.to_string()));
    }

    if has_denominator {
        let den_condition = format!("{} != 0", denominator.to_expr());
        conditions.push("denominator must not be zero".to_string());
        restrictions.push(den_condition.clone());
        transforms.push(
            TransformRecord::new(
                "clear_denominators",
                format!("{} = 0", difference),
                format!("{} = 0", numerator.to_expr()),
                "equivalent on the domain where the denominator is non-zero",
            )
            .with_restrictions(vec![den_condition]),
        );
    }

    let normalized = numerator.format_equation(unknown);
    transforms.push(TransformRecord::new(
        "collect_like_terms",
        format!("{difference} = 0"),
        normalized.clone(),
        "equivalent polynomial form",
    ));

    let roots = solve_univariate_polynomial(&numerator, unknown)?;
    let mut solutions = Vec::new();
    let mut extraneous = Vec::new();
    for root in roots {
        if has_denominator && polynomial_is_zero_at(&denominator, unknown, &root, limits) {
            extraneous.push(root);
        } else {
            solutions.push(root);
        }
    }

    let degree = numerator.degree_in(unknown);
    let base_kind = match degree {
        0 => "contradiction",
        1 => "linear",
        2 => "quadratic",
        _ => "polynomial",
    };
    let kind = if has_denominator {
        format!("fractional_{base_kind}")
    } else {
        base_kind.to_string()
    };

    let solution_summary = if solutions.is_empty() {
        "no real solutions".to_string()
    } else {
        solutions
            .iter()
            .map(|value| format!("{unknown} = {}", value.to_display_string()))
            .collect::<Vec<_>>()
            .join(" or ")
    };
    let (operation, condition) = match degree {
        1 => (
            "solve_linear",
            "linear coefficient is non-zero; unique real root",
        ),
        2 => (
            "solve_quadratic",
            "real roots only; quadratic formula with discriminant D = b^2 - 4*a*c",
        ),
        0 => ("contradiction", "non-zero constant has no zero"),
        _ => ("solve_polynomial", "polynomial roots"),
    };
    conditions.push(condition.to_string());
    transforms.push(TransformRecord::new(
        operation,
        normalized.clone(),
        solution_summary,
        condition,
    ));

    let solution_assignments = solutions
        .into_iter()
        .map(|value| SolutionAssignment::single(unknown, value))
        .collect();

    Ok(EquationSolution {
        unknown: unknown.to_string(),
        original: parsed.to_expression(),
        normalized: Some(normalized),
        solutions: solution_assignments,
        extraneous,
        transforms,
        conditions,
        restrictions,
        complete: true,
        kind,
    })
}

fn solve_univariate_polynomial(
    polynomial: &Polynomial,
    variable: &str,
) -> Result<Vec<Value>, SymbolicError> {
    if polynomial.is_zero() {
        return Err(SymbolicError::InfiniteSolutions(variable.to_string()));
    }
    for name in polynomial.variables() {
        if name != variable {
            return Err(SymbolicError::Unsupported(format!(
                "unexpected symbol '{name}' when solving for {variable}"
            )));
        }
    }
    let degree = polynomial.degree_in(variable);
    match degree {
        0 => Ok(Vec::new()),
        1 => {
            let a = polynomial
                .coeff_in(variable, 1)
                .constant_value()
                .unwrap_or_else(BigRational::zero);
            let b = polynomial
                .coeff_in(variable, 0)
                .constant_value()
                .unwrap_or_else(BigRational::zero);
            if a.is_zero() {
                return Err(SymbolicError::InfiniteSolutions(variable.to_string()));
            }
            Ok(vec![Value::Rational(-b / a)])
        }
        2 => {
            let a = polynomial
                .coeff_in(variable, 2)
                .constant_value()
                .unwrap_or_else(BigRational::zero);
            let b = polynomial
                .coeff_in(variable, 1)
                .constant_value()
                .unwrap_or_else(BigRational::zero);
            let c = polynomial
                .coeff_in(variable, 0)
                .constant_value()
                .unwrap_or_else(BigRational::zero);
            if a.is_zero() {
                return Err(SymbolicError::NotPolynomial(
                    "quadratic leading coefficient vanished".into(),
                ));
            }
            let discriminant = &b * &b - BigRational::from_integer(BigInt::from(4)) * &a * &c;
            if discriminant.is_negative() {
                return Ok(Vec::new());
            }
            if discriminant.is_zero() {
                let root = -&b / (BigRational::from_integer(BigInt::from(2)) * &a);
                return Ok(vec![Value::Rational(root)]);
            }
            if let Some(square_root) = rational_sqrt(&discriminant) {
                let two_a = BigRational::from_integer(BigInt::from(2)) * &a;
                let mut root1 = (-&b - &square_root) / &two_a;
                let mut root2 = (-&b + &square_root) / &two_a;
                if root2 < root1 {
                    std::mem::swap(&mut root1, &mut root2);
                }
                return Ok(vec![Value::Rational(root1), Value::Rational(root2)]);
            }
            let two_a = Expr::Number(BigRational::from_integer(BigInt::from(2)) * a.clone());
            let sqrt_discriminant = Expr::Sqrt(Box::new(Expr::Number(discriminant.clone())));
            let numerator_minus = Expr::Sub(
                Box::new(Expr::Number(-b.clone())),
                vec![sqrt_discriminant.clone()],
            );
            let numerator_plus = Expr::Add(vec![
                Expr::Number(-b.clone()),
                sqrt_discriminant,
            ]);
            let root_minus = Expr::Div(Box::new(numerator_minus), Box::new(two_a.clone()));
            let root_plus = Expr::Div(Box::new(numerator_plus), Box::new(two_a));
            Ok(vec![
                Value::Symbolic(root_minus.to_string()),
                Value::Symbolic(root_plus.to_string()),
            ])
        }
        _ => Err(SymbolicError::NotPolynomial(format!(
            "polynomial degree {degree} in {variable} is not supported by exact wave-1 solver"
        ))),
    }
}

pub fn polynomial_is_zero_at(
    polynomial: &Polynomial,
    variable: &str,
    value: &Value,
    limits: &Limits,
) -> bool {
    if let Some(rational) = value.as_rational() {
        return polynomial
            .evaluate_univariate(variable, rational)
            .map(|result| result.is_zero())
            .unwrap_or(false);
    }
    match value {
        Value::Symbolic(expression) => {
            let Ok(parsed) = parse_expression(expression) else {
                return false;
            };
            let env = EvalEnv::new();
            let Ok(evaluated) = eval_expression_float(&parsed, &env, limits) else {
                return false;
            };
            let Some(number) = evaluated.value.as_f64() else {
                return false;
            };
            let epsilon = limits
                .float_abs_tol
                .max(limits.float_rel_tol * number.abs())
                .max(1e-7);
            number.abs() <= epsilon
        }
        Value::Float(float) => float.value.abs() <= limits.float_abs_tol.max(1e-7),
        _ => false,
    }
}

pub fn solve_linear_system(
    equations: &[String],
    unknowns: &[String],
) -> Result<EquationSolution, SymbolicError> {
    if unknowns.is_empty() {
        return Err(SymbolicError::Unsupported("no unknowns supplied".into()));
    }
    if equations.len() != unknowns.len() {
        return Err(SymbolicError::Unsupported(format!(
            "expected {} equations for {} unknowns, got {}",
            unknowns.len(),
            unknowns.len(),
            equations.len()
        )));
    }
    if unknowns.len() > 4 {
        return Err(SymbolicError::Unsupported(
            "exact Gaussian elimination supports up to 4 unknowns in wave 1".into(),
        ));
    }
    let n = unknowns.len();
    let mut matrix: Vec<Vec<BigRational>> = Vec::with_capacity(n);
    let mut normalized_equations = Vec::new();
    for equation in equations {
        let parsed =
            parse_equation(equation).map_err(|error| SymbolicError::Unsupported(error.to_string()))?;
        for symbol in parsed.symbols() {
            if !unknowns.contains(&symbol) {
                return Err(SymbolicError::Unsupported(format!(
                    "system contains unexpected symbol '{symbol}'"
                )));
            }
        }
        let difference = Expr::Sub(Box::new(parsed.lhs.clone()), vec![parsed.rhs.clone()]);
        let rational = RationalFunction::from_expr(&difference)?;
        if rational.denominator.degree_in("") != 0 || !rational.denominator.variables().is_empty() {
            return Err(SymbolicError::NotPolynomial(
                "system equation has a non-constant denominator".into(),
            ));
        }
        let polynomial = rational.numerator;
        if polynomial.total_degree() > 1 {
            return Err(SymbolicError::NotPolynomial(
                "system is not linear".into(),
            ));
        }
        let mut row = vec![BigRational::zero(); n + 1];
        for (monomial, coefficient) in polynomial.terms() {
            if monomial.is_constant() {
                row[n] -= coefficient;
            } else {
                let variables = variables_of_monomial(monomial);
                if variables.len() != 1 || monomial.total_degree() != 1 {
                    return Err(SymbolicError::NotPolynomial(
                        "system is not linear".into(),
                    ));
                }
                let variable = &variables[0];
                let index = unknowns
                    .iter()
                    .position(|unknown| unknown == variable)
                    .ok_or_else(|| {
                        SymbolicError::Unsupported(format!("unknown variable '{variable}'"))
                    })?;
                row[index] += coefficient;
            }
        }
        normalized_equations.push(polynomial.format_equation(""));
        matrix.push(row);
    }

    let mut transforms = Vec::new();
    transforms.push(TransformRecord::new(
        "build_linear_system",
        equations.join("; "),
        normalized_equations.join("; "),
        "equivalent system in augmented matrix form",
    ));

    for column in 0..n {
        let pivot_row = (column..n).find(|row| !matrix[*row][column].is_zero());
        let Some(pivot_row) = pivot_row else {
            let inconsistent = matrix
                .iter()
                .any(|row| row[..n].iter().all(BigRational::is_zero) && !row[n].is_zero());
            if inconsistent {
                return Err(SymbolicError::NoSolution("linear system".into()));
            }
            return Err(SymbolicError::InfiniteSolutions(
                "linear system is underdetermined".into(),
            ));
        };
        if pivot_row != column {
            matrix.swap(column, pivot_row);
        }
        let pivot = matrix[column][column].clone();
        for entry in matrix[column].iter_mut() {
            *entry /= &pivot;
        }
        for row in 0..n {
            if row == column {
                continue;
            }
            let factor = matrix[row][column].clone();
            if factor.is_zero() {
                continue;
            }
            for col in column..=n {
                let subtraction = &factor * &matrix[column][col];
                matrix[row][col] -= subtraction;
            }
        }
    }

    let mut assignment = SolutionAssignment::new();
    let mut summary_parts = Vec::new();
    for (index, unknown) in unknowns.iter().enumerate() {
        let value = Value::Rational(matrix[index][n].clone());
        summary_parts.push(format!("{unknown} = {}", value.to_display_string()));
        assignment.insert(unknown.clone(), value);
    }
    let summary = summary_parts.join(", ");
    transforms.push(TransformRecord::new(
        "gaussian_elimination",
        normalized_equations.join("; "),
        summary.clone(),
        "unique solution exists when the coefficient matrix is non-singular",
    ));

    Ok(EquationSolution {
        unknown: unknowns.join(", "),
        original: equations.join("; "),
        normalized: Some(normalized_equations.join("; ")),
        solutions: vec![assignment],
        extraneous: Vec::new(),
        transforms,
        conditions: vec!["unique solution (non-zero determinant)".into()],
        restrictions: Vec::new(),
        complete: true,
        kind: "linear_system".into(),
    })
}

fn variables_of_monomial(monomial: &Monomial) -> Vec<String> {
    let mut names = Vec::new();
    for candidate in ["x", "y", "z", "w", "a", "b", "c", "d", "v", "t", "s"] {
        if monomial.exponent_of(candidate) > 0 {
            names.push(candidate.to_string());
        }
    }
    if names.is_empty() {
        let text = monomial.to_string();
        for part in text.split('*') {
            let name = part.split('^').next().unwrap_or(part);
            if !name.is_empty() && !name.chars().all(|ch| ch.is_ascii_digit()) {
                names.push(name.to_string());
            }
        }
    }
    names.sort();
    names.dedup();
    names
}

pub fn solve_inequality(
    inequality: &str,
    unknown: &str,
) -> Result<InequalitySolution, SymbolicError> {
    let parsed =
        parse_inequality(inequality).map_err(|error| SymbolicError::Unsupported(error.to_string()))?;
    if parsed.op == IneqOp::NotEqual {
        return Err(SymbolicError::Unsupported(
            "non-strict inequality (!=) cannot be solved as an interval".into(),
        ));
    }
    let foreign: Vec<String> = parsed
        .symbols()
        .into_iter()
        .filter(|symbol| symbol != unknown)
        .collect();
    if !foreign.is_empty() {
        return Err(SymbolicError::Unsupported(format!(
            "inequality contains other symbols: {}",
            foreign.join(", ")
        )));
    }
    let difference = Expr::Sub(Box::new(parsed.lhs.clone()), vec![parsed.rhs.clone()]);
    let rational = RationalFunction::from_expr(&difference)?;
    if rational.denominator.degree_in(unknown) > 0 {
        return Err(SymbolicError::Unsupported(
            "inequality with a variable denominator is not supported".into(),
        ));
    }
    let mut polynomial = rational.numerator.clone();
    let mut op = parsed.op;
    let degree = polynomial.degree_in(unknown);
    if degree > 2 {
        return Err(SymbolicError::NotPolynomial(format!(
            "inequality degree {degree} is not supported in wave 1"
        )));
    }

    let mut transforms = Vec::new();
    transforms.push(TransformRecord::new(
        "move_terms_to_one_side",
        parsed.to_expression(),
        format!("{} {} 0", difference, op),
        "equivalent: subtract the right-hand side from both sides",
    ));

    if degree == 0 {
        let constant = polynomial
            .constant_value()
            .unwrap_or_else(BigRational::zero);
        let positive = constant.is_positive();
        let zero = constant.is_zero();
        let all = matches!(
            (positive, zero, op),
            (true, _, IneqOp::Greater | IneqOp::GreaterOrEqual)
                | (false, true, IneqOp::LessOrEqual | IneqOp::GreaterOrEqual)
                | (false, false, IneqOp::Less | IneqOp::LessOrEqual)
        );
        let intervals = if all {
            vec![InequalityInterval::all_reals()]
        } else {
            Vec::new()
        };
        transforms.push(TransformRecord::new(
            "solve_constant_inequality",
            format!("{} {} 0", polynomial.to_expr(), op),
            format_interval_solution(unknown, &intervals),
            "constant sign analysis",
        ));
        return Ok(InequalitySolution {
            unknown: unknown.to_string(),
            original: parsed.to_expression(),
            intervals,
            transforms,
            complete: true,
            kind: "constant_inequality".into(),
        });
    }

    let leading = polynomial
        .coeff_in(unknown, degree)
        .constant_value()
        .unwrap_or_else(BigRational::zero);
    if leading.is_negative() {
        polynomial = polynomial.neg();
        op = op.flip();
        transforms.push(TransformRecord::new(
            "multiply_by_negative",
            format!("{} {} 0", rational.numerator.to_expr(), parsed.op),
            format!("{} {} 0", polynomial.to_expr(), op),
            "inequality sign flips when both sides are multiplied by -1",
        ));
    }

    let normalized = format!("{} {} 0", polynomial.to_expr(), op);
    let intervals = if degree == 1 {
        let a = polynomial
            .coeff_in(unknown, 1)
            .constant_value()
            .unwrap_or_else(BigRational::zero);
        let b = polynomial
            .coeff_in(unknown, 0)
            .constant_value()
            .unwrap_or_else(BigRational::zero);
        let root = Value::Rational(-b / a);
        match op {
            IneqOp::Greater => vec![InequalityInterval {
                lower: Some(root),
                lower_inclusive: false,
                upper: None,
                upper_inclusive: false,
            }],
            IneqOp::GreaterOrEqual => vec![InequalityInterval {
                lower: Some(root),
                lower_inclusive: true,
                upper: None,
                upper_inclusive: false,
            }],
            IneqOp::Less => vec![InequalityInterval {
                lower: None,
                lower_inclusive: false,
                upper: Some(root),
                upper_inclusive: false,
            }],
            IneqOp::LessOrEqual => vec![InequalityInterval {
                lower: None,
                lower_inclusive: false,
                upper: Some(root),
                upper_inclusive: true,
            }],
            IneqOp::NotEqual => unreachable!(),
        }
    } else {
        let a = polynomial
            .coeff_in(unknown, 2)
            .constant_value()
            .unwrap_or_else(BigRational::zero);
        let b = polynomial
            .coeff_in(unknown, 1)
            .constant_value()
            .unwrap_or_else(BigRational::zero);
        let c = polynomial
            .coeff_in(unknown, 0)
            .constant_value()
            .unwrap_or_else(BigRational::zero);
        let discriminant = &b * &b - BigRational::from_integer(BigInt::from(4)) * &a * &c;
        let two_a = BigRational::from_integer(BigInt::from(2)) * &a;
        if discriminant.is_negative() {
            let all = matches!(op, IneqOp::Greater | IneqOp::GreaterOrEqual);
            if all {
                vec![InequalityInterval::all_reals()]
            } else {
                Vec::new()
            }
        } else if discriminant.is_zero() {
            let root = Value::Rational(-&b / &two_a);
            match op {
                IneqOp::Greater => vec![
                    InequalityInterval {
                        lower: None,
                        lower_inclusive: false,
                        upper: Some(root.clone()),
                        upper_inclusive: false,
                    },
                    InequalityInterval {
                        lower: Some(root),
                        lower_inclusive: false,
                        upper: None,
                        upper_inclusive: false,
                    },
                ],
                IneqOp::GreaterOrEqual => vec![InequalityInterval::all_reals()],
                IneqOp::Less => Vec::new(),
                IneqOp::LessOrEqual => vec![InequalityInterval {
                    lower: Some(root.clone()),
                    lower_inclusive: true,
                    upper: Some(root),
                    upper_inclusive: true,
                }],
                IneqOp::NotEqual => unreachable!(),
            }
        } else {
            let (left_root, right_root) = quadratic_root_values(a, b, discriminant);
            match op {
                IneqOp::Greater => vec![
                    InequalityInterval {
                        lower: None,
                        lower_inclusive: false,
                        upper: Some(left_root),
                        upper_inclusive: false,
                    },
                    InequalityInterval {
                        lower: Some(right_root),
                        lower_inclusive: false,
                        upper: None,
                        upper_inclusive: false,
                    },
                ],
                IneqOp::GreaterOrEqual => vec![
                    InequalityInterval {
                        lower: None,
                        lower_inclusive: false,
                        upper: Some(left_root),
                        upper_inclusive: true,
                    },
                    InequalityInterval {
                        lower: Some(right_root),
                        lower_inclusive: true,
                        upper: None,
                        upper_inclusive: false,
                    },
                ],
                IneqOp::Less => vec![InequalityInterval {
                    lower: Some(left_root),
                    lower_inclusive: false,
                    upper: Some(right_root),
                    upper_inclusive: false,
                }],
                IneqOp::LessOrEqual => vec![InequalityInterval {
                    lower: Some(left_root),
                    lower_inclusive: true,
                    upper: Some(right_root),
                    upper_inclusive: true,
                }],
                IneqOp::NotEqual => unreachable!(),
            }
        }
    };

    let solution_summary = format_interval_solution(unknown, &intervals);
    transforms.push(TransformRecord::new(
        if degree == 1 {
            "solve_linear_inequality"
        } else {
            "solve_quadratic_inequality"
        },
        normalized,
        solution_summary,
        "sign interval analysis over real numbers",
    ));

    Ok(InequalitySolution {
        unknown: unknown.to_string(),
        original: parsed.to_expression(),
        intervals,
        transforms,
        complete: true,
        kind: if degree == 1 {
            "linear_inequality".into()
        } else {
            "quadratic_inequality".into()
        },
    })
}

fn quadratic_root_values(
    a: BigRational,
    b: BigRational,
    discriminant: BigRational,
) -> (Value, Value) {
    if let Some(square_root) = rational_sqrt(&discriminant) {
        let two_a = BigRational::from_integer(BigInt::from(2)) * &a;
        let mut left = (-&b - &square_root) / &two_a;
        let mut right = (-&b + &square_root) / &two_a;
        if right < left {
            std::mem::swap(&mut left, &mut right);
        }
        return (Value::Rational(left), Value::Rational(right));
    }
    let two_a_expr = Expr::Number(BigRational::from_integer(BigInt::from(2)) * a);
    let sqrt_discriminant = Expr::Sqrt(Box::new(Expr::Number(discriminant)));
    let left_numerator = Expr::Sub(
        Box::new(Expr::Number(-b.clone())),
        vec![sqrt_discriminant.clone()],
    );
    let right_numerator = Expr::Add(vec![Expr::Number(-b), sqrt_discriminant]);
    let left = Expr::Div(Box::new(left_numerator), Box::new(two_a_expr.clone()));
    let right = Expr::Div(Box::new(right_numerator), Box::new(two_a_expr));
    (Value::Symbolic(left.to_string()), Value::Symbolic(right.to_string()))
}

pub fn format_interval_solution(unknown: &str, intervals: &[InequalityInterval]) -> String {
    if intervals.is_empty() {
        return "no real solutions".to_string();
    }
    if intervals.len() == 1
        && intervals[0].lower.is_none()
        && intervals[0].upper.is_none()
    {
        return "all real numbers".to_string();
    }
    intervals
        .iter()
        .map(|interval| interval.to_expression(unknown))
        .collect::<Vec<_>>()
        .join(" or ")
}

pub fn isolate_variable(equation: &str, variable: &str) -> Result<Isolation, SymbolicError> {
    let parsed =
        parse_equation(equation).map_err(|error| SymbolicError::Unsupported(error.to_string()))?;
    let difference = Expr::Sub(Box::new(parsed.lhs.clone()), vec![parsed.rhs.clone()]);
    let rational = RationalFunction::from_expr(&difference)?;
    let numerator = rational.numerator.clone();
    let denominator = rational.denominator.clone();
    if numerator.is_zero() {
        return Err(SymbolicError::InfiniteSolutions(variable.to_string()));
    }
    let degree = numerator.degree_in(variable);
    if degree == 0 {
        return Err(SymbolicError::NoSolution(variable.to_string()));
    }
    if degree > 1 {
        return Err(SymbolicError::Unsupported(format!(
            "isolating {variable} requires a linear occurrence, found degree {degree}"
        )));
    }
    let coefficient = numerator.coeff_in(variable, 1);
    let constant = numerator.coeff_in(variable, 0);
    if coefficient.is_zero() {
        return Err(SymbolicError::NoSolution(variable.to_string()));
    }
    let result_expression = Expr::Div(
        Box::new(constant.neg().to_expr()),
        Box::new(coefficient.to_expr()),
    );
    let condition = format!("{} != 0", coefficient.to_expr());
    let mut restrictions = Vec::new();
    if !denominator.variables().is_empty() {
        restrictions.push(format!("{} != 0", denominator.to_expr()));
    }
    let mut transforms = vec![TransformRecord::new(
        "move_terms_to_one_side",
        parsed.to_expression(),
        format!("{difference} = 0"),
        "equivalent: subtract the right-hand side from both sides",
    )];
    let result = format!("{variable} = {result_expression}");
    transforms.push(
        TransformRecord::new(
            "isolate_variable",
            format!("{difference} = 0"),
            result.clone(),
            "equivalent when the coefficient of the isolated variable is non-zero",
        )
        .with_restrictions({
            let mut all = restrictions.clone();
            all.push(condition.clone());
            all
        }),
    );
    Ok(Isolation {
        variable: variable.to_string(),
        original: parsed.to_expression(),
        result_expression: result_expression.to_string(),
        result,
        condition,
        restrictions,
        transforms,
    })
}

pub fn value_to_rational(value: &Value) -> Option<BigRational> {
    value.as_rational().cloned()
}

pub fn map_unknowns_to_values(
    unknowns: &[String],
    values: &[BigRational],
) -> BTreeMap<String, Value> {
    unknowns
        .iter()
        .zip(values.iter())
        .map(|(name, value)| (name.clone(), Value::Rational(value.clone())))
        .collect()
}

pub fn parse_inequality_public(input: &str) -> Result<Inequality, SymbolicError> {
    parse_inequality(input).map_err(|error| SymbolicError::Unsupported(error.to_string()))
}
