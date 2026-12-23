use std::cmp::Ordering;
use std::collections::HashMap;
use std::f64::consts::{E, PI};

use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::{One, Pow, Signed, ToPrimitive, Zero};

use lumen_core::{FloatValue, Limits, Value};
use lumen_units::{rational_nth_root, Dimension, Scale, Unit, UnitError};

use crate::ast::{Equation, Expr, IneqOp, Inequality};
use crate::checker::{check_equation, check_inequality, check_expression, DimEnv, DimError};
use crate::error::ExprError;

#[derive(Clone, Debug, PartialEq)]
pub struct EvalValue {
    pub value: Value,
    pub dimension: Dimension,
    pub unit: Option<Unit>,
}

impl EvalValue {
    pub fn new(value: Value, dimension: Dimension, unit: Option<Unit>) -> Self {
        Self {
            value,
            dimension,
            unit,
        }
    }

    pub fn scalar(value: Value) -> Self {
        Self {
            value,
            dimension: Dimension::dimensionless(),
            unit: None,
        }
    }

    pub fn rational(value: BigRational, dimension: Dimension) -> Self {
        Self {
            value: Value::Rational(value),
            dimension,
            unit: None,
        }
    }

    pub fn with_unit(mut self, unit: Unit) -> Self {
        self.dimension = unit.dimension;
        self.unit = Some(unit);
        self
    }

    pub fn from_unit(value: Value, unit: Unit) -> Self {
        Self {
            value,
            dimension: unit.dimension,
            unit: Some(unit),
        }
    }
}

#[derive(Clone, Debug, Default)]
pub struct EvalEnv {
    values: HashMap<String, EvalValue>,
}

impl EvalEnv {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn insert(&mut self, symbol: impl Into<String>, value: EvalValue) {
        self.values.insert(symbol.into(), value);
    }

    pub fn with(mut self, symbol: impl Into<String>, value: EvalValue) -> Self {
        self.insert(symbol, value);
        self
    }

    pub fn get(&self, symbol: &str) -> Option<&EvalValue> {
        self.values.get(symbol)
    }

    pub fn contains(&self, symbol: &str) -> bool {
        self.values.contains_key(symbol)
    }

    pub fn symbols(&self) -> Vec<String> {
        let mut names: Vec<String> = self.values.keys().cloned().collect();
        names.sort();
        names
    }

    pub fn dim_env(&self) -> DimEnv {
        let mut env = DimEnv::new();
        for (name, value) in &self.values {
            env.insert(name.clone(), value.dimension);
        }
        env
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ComparisonResult {
    Less,
    Equal,
    Greater,
}

impl ComparisonResult {
    pub fn matches(self, op: IneqOp) -> bool {
        match op {
            IneqOp::Less => self == ComparisonResult::Less,
            IneqOp::LessOrEqual => self != ComparisonResult::Greater,
            IneqOp::Greater => self == ComparisonResult::Greater,
            IneqOp::GreaterOrEqual => self != ComparisonResult::Less,
            IneqOp::NotEqual => self != ComparisonResult::Equal,
        }
    }
}

fn map_dim_error(error: DimError) -> ExprError {
    match error {
        DimError::UnknownSymbol(symbol) => ExprError::UnknownSymbol(symbol),
        DimError::DimensionMismatch { .. } => ExprError::DimensionMismatch(error.to_string()),
        DimError::InvalidFunction(name) => ExprError::UnknownFunction(name),
        DimError::InvalidArity {
            name,
            expected,
            got,
        } => ExprError::InvalidArity {
            name,
            expected,
            got,
        },
        other => ExprError::TypeMismatch(other.to_string()),
    }
}

fn map_unit_error(error: UnitError) -> ExprError {
    match error {
        UnitError::IncompatibleDimensions { .. } => {
            ExprError::DimensionMismatch(error.to_string())
        }
        UnitError::DivisionByZero => ExprError::DivisionByZero,
        other => ExprError::TypeMismatch(other.to_string()),
    }
}

pub fn eval_expression_exact(
    expr: &Expr,
    env: &EvalEnv,
    limits: &Limits,
) -> Result<EvalValue, ExprError> {
    let dim_env = env.dim_env();
    check_expression(expr, &dim_env).map_err(map_dim_error)?;
    eval_node(expr, env, limits, true)
}

pub fn eval_expression_float(
    expr: &Expr,
    env: &EvalEnv,
    limits: &Limits,
) -> Result<EvalValue, ExprError> {
    let dim_env = env.dim_env();
    check_expression(expr, &dim_env).map_err(map_dim_error)?;
    eval_node(expr, env, limits, false)
}

pub fn eval_equation_exact(
    equation: &Equation,
    env: &EvalEnv,
    limits: &Limits,
) -> Result<bool, ExprError> {
    let dim_env = env.dim_env();
    check_equation(equation, &dim_env).map_err(map_dim_error)?;
    let left = eval_node(&equation.lhs, env, limits, true)?;
    let right = eval_node(&equation.rhs, env, limits, true)?;
    compare_eval(&left, &right, limits, true).map(|result| result == ComparisonResult::Equal)
}

pub fn eval_equation_float(
    equation: &Equation,
    env: &EvalEnv,
    limits: &Limits,
) -> Result<bool, ExprError> {
    let dim_env = env.dim_env();
    check_equation(equation, &dim_env).map_err(map_dim_error)?;
    let left = eval_node(&equation.lhs, env, limits, false)?;
    let right = eval_node(&equation.rhs, env, limits, false)?;
    compare_eval(&left, &right, limits, false).map(|result| result == ComparisonResult::Equal)
}

pub fn eval_inequality_exact(
    inequality: &Inequality,
    env: &EvalEnv,
    limits: &Limits,
) -> Result<bool, ExprError> {
    let dim_env = env.dim_env();
    check_inequality(inequality, &dim_env).map_err(map_dim_error)?;
    if inequality.op == IneqOp::NotEqual {
        let left = eval_node(&inequality.lhs, env, limits, true)?;
        let right = eval_node(&inequality.rhs, env, limits, true)?;
        return compare_eval(&left, &right, limits, true)
            .map(|result| result != ComparisonResult::Equal);
    }
    let left = eval_node(&inequality.lhs, env, limits, true)?;
    let right = eval_node(&inequality.rhs, env, limits, true)?;
    compare_eval(&left, &right, limits, true).map(|result| result.matches(inequality.op))
}

pub fn eval_inequality_float(
    inequality: &Inequality,
    env: &EvalEnv,
    limits: &Limits,
) -> Result<bool, ExprError> {
    let dim_env = env.dim_env();
    check_inequality(inequality, &dim_env).map_err(map_dim_error)?;
    let left = eval_node(&inequality.lhs, env, limits, false)?;
    let right = eval_node(&inequality.rhs, env, limits, false)?;
    compare_eval(&left, &right, limits, false)
        .map(|result| result.matches(inequality.op))
}

pub fn compare_values(
    left: &EvalValue,
    right: &EvalValue,
    limits: &Limits,
) -> Result<ComparisonResult, ExprError> {
    compare_eval(left, right, limits, false)
}

fn compare_eval(
    left: &EvalValue,
    right: &EvalValue,
    limits: &Limits,
    exact: bool,
) -> Result<ComparisonResult, ExprError> {
    let (left_value, right_value) = if left.dimension != right.dimension {
        let zero_scalar = |value: &EvalValue| {
            value.dimension.is_dimensionless()
                && value
                    .value
                    .is_zero(limits.float_abs_tol, limits.float_rel_tol, 1.0)
        };
        if !(zero_scalar(left) || zero_scalar(right)) {
            return Err(ExprError::DimensionMismatch(format!(
                "cannot compare {} with {}",
                left.dimension, right.dimension
            )));
        }
        (left.value.clone(), right.value.clone())
    } else {
        let (left_value, right_value, _) = align_right_to_left(left, right, exact)?;
        (left_value, right_value)
    };
    match (&left_value, &right_value) {
        (Value::Rational(a), Value::Rational(b)) => Ok(compare_same_type_rational(a, b)),
        (Value::Bool(a), Value::Bool(b)) => {
            if a == b {
                Ok(ComparisonResult::Equal)
            } else {
                Err(ExprError::TypeMismatch(
                    "ordered comparison of booleans is not supported".into(),
                ))
            }
        }
        (a, b) if !exact || !matches!(a, Value::Float(_)) && !matches!(b, Value::Float(_)) => {
            let left_numeric = numeric_to_f64(a)?;
            let right_numeric = numeric_to_f64(b)?;
            let epsilon = comparison_epsilon(left_numeric, right_numeric, limits, a, b);
            let diff = left_numeric - right_numeric;
            if diff.abs() <= epsilon {
                Ok(ComparisonResult::Equal)
            } else if diff < 0.0 {
                Ok(ComparisonResult::Less)
            } else {
                Ok(ComparisonResult::Greater)
            }
        }
        _ => Err(ExprError::NonExact("comparison with non-rational value".into())),
    }
}

fn compare_same_type_rational(left: &BigRational, right: &BigRational) -> ComparisonResult {
    match left.cmp(right) {
        Ordering::Less => ComparisonResult::Less,
        Ordering::Equal => ComparisonResult::Equal,
        Ordering::Greater => ComparisonResult::Greater,
    }
}

fn comparison_epsilon(
    left: f64,
    right: f64,
    limits: &Limits,
    left_value: &Value,
    right_value: &Value,
) -> f64 {
    let mut abs_tol = limits.float_abs_tol;
    let mut rel_tol = limits.float_rel_tol;
    for value in [left_value, right_value] {
        if let Value::Float(float) = value {
            abs_tol = abs_tol.max(float.abs_tol);
            rel_tol = rel_tol.max(float.rel_tol);
        }
    }
    let scale = left.abs().max(right.abs()).max(1.0);
    abs_tol.max(rel_tol * scale)
}

fn eval_node(
    expr: &Expr,
    env: &EvalEnv,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    match expr {
        Expr::Number(value) => Ok(EvalValue::rational(
            value.clone(),
            Dimension::dimensionless(),
        )),
        Expr::Symbol(name) => {
            if let Some(value) = env.get(name) {
                if exact && matches!(value.value, Value::Float(_)) {
                    return Err(ExprError::NonExact(format!(
                        "symbol '{name}' holds an approximate value"
                    )));
                }
                Ok(value.clone())
            } else if name == "pi" && !exact {
                Ok(EvalValue::scalar(Value::float(PI)))
            } else if name == "e" && !exact {
                Ok(EvalValue::scalar(Value::float(E)))
            } else if name == "pi" || name == "e" {
                Err(ExprError::NonExact(format!(
                    "constant '{name}' is irrational and requires approximate or symbolic evaluation"
                )))
            } else {
                Err(ExprError::UnknownSymbol(name.clone()))
            }
        }
        Expr::Neg(inner) => {
            let value = eval_node(inner, env, limits, exact)?;
            let negated = match value.value {
                Value::Rational(r) => Value::Rational(-r),
                Value::Float(f) if !exact => {
                    Value::Float(FloatValue::with_tolerances(-f.value, f.abs_tol, f.rel_tol))
                }
                Value::Float(_) => return Err(ExprError::NonExact("float negation".into())),
                _ => return Err(ExprError::TypeMismatch("cannot negate non-numeric value".into())),
            };
            Ok(EvalValue {
                value: negated,
                dimension: value.dimension,
                unit: value.unit,
            })
        }
        Expr::Abs(inner) => {
            let value = eval_node(inner, env, limits, exact)?;
            let absolute = match value.value {
                Value::Rational(r) => Value::Rational(r.abs()),
                Value::Float(f) if !exact => {
                    Value::Float(FloatValue::with_tolerances(f.value.abs(), f.abs_tol, f.rel_tol))
                }
                Value::Float(_) => return Err(ExprError::NonExact("float abs".into())),
                _ => return Err(ExprError::TypeMismatch("cannot take abs of non-numeric".into())),
            };
            Ok(EvalValue {
                value: absolute,
                dimension: value.dimension,
                unit: value.unit,
            })
        }
        Expr::Add(terms) => {
            let mut iter = terms.iter();
            let Some(first) = iter.next() else {
                return Ok(EvalValue::scalar(Value::zero()));
            };
            let mut current = eval_node(first, env, limits, exact)?;
            for term in iter {
                let right = eval_node(term, env, limits, exact)?;
                current = add_values(&current, &right, limits, exact)?;
            }
            Ok(current)
        }
        Expr::Sub(left, terms) => {
            let mut current = eval_node(left, env, limits, exact)?;
            for term in terms {
                let right = eval_node(term, env, limits, exact)?;
                current = sub_values(&current, &right, limits, exact)?;
            }
            Ok(current)
        }
        Expr::Mul(factors) => {
            let mut current = EvalValue::scalar(Value::one());
            for factor in factors {
                let right = eval_node(factor, env, limits, exact)?;
                current = mul_values(&current, &right, limits, exact)?;
            }
            Ok(current)
        }
        Expr::Div(left, right) => {
            let left_value = eval_node(left, env, limits, exact)?;
            let right_value = eval_node(right, env, limits, exact)?;
            div_values(&left_value, &right_value, limits, exact)
        }
        Expr::Pow(base, exponent) => {
            let base_value = eval_node(base, env, limits, exact)?;
            let exponent_value = eval_node(exponent, env, limits, exact)?;
            pow_values(&base_value, &exponent_value, limits, exact)
        }
        Expr::Sqrt(inner) => {
            let value = eval_node(inner, env, limits, exact)?;
            root_value(&value, 2, limits, exact)
        }
        Expr::Root(inner, degree) => {
            let value = eval_node(inner, env, limits, exact)?;
            root_value(&value, *degree, limits, exact)
        }
        Expr::Min(terms) => eval_extreme(terms, env, limits, exact, true),
        Expr::Max(terms) => eval_extreme(terms, env, limits, exact, false),
        Expr::Func(name, args) => eval_function(name, args, env, limits, exact),
    }
}

fn align_right_to_left(
    left: &EvalValue,
    right: &EvalValue,
    exact: bool,
) -> Result<(Value, Value, Option<Unit>), ExprError> {
    if left.dimension != right.dimension {
        return Err(ExprError::DimensionMismatch(format!(
            "dimension mismatch: {} and {}",
            left.dimension, right.dimension
        )));
    }
    let result_unit = left.unit.clone().or_else(|| right.unit.clone());
    let right_value = match (&left.unit, &right.unit) {
        (Some(left_unit), Some(right_unit)) if left_unit != right_unit => {
            convert_value_between(&right.value, right_unit, left_unit, exact)?
        }
        _ => right.value.clone(),
    };
    Ok((left.value.clone(), right_value, result_unit))
}

fn convert_value_between(
    value: &Value,
    from: &Unit,
    to: &Unit,
    exact: bool,
) -> Result<Value, ExprError> {
    match value {
        Value::Rational(rational) => {
            if exact {
                from.convert_exact(rational, to)
                    .map(Value::Rational)
                    .map_err(|error| match error {
                        UnitError::NonExactConversion => ExprError::NonExact(
                            "unit conversion requires an approximate factor".into(),
                        ),
                        other => map_unit_error(other),
                    })
            } else {
                let number = rational.to_f64().ok_or_else(|| {
                    ExprError::NonExact(format!("rational {rational} cannot be converted to f64"))
                })?;
                let converted = from.convert_f64(number, to).map_err(map_unit_error)?;
                Ok(Value::float(converted))
            }
        }
        Value::Float(float) if !exact => {
            let converted = from.convert_f64(float.value, to).map_err(map_unit_error)?;
            Ok(Value::Float(FloatValue::with_tolerances(
                converted,
                float.abs_tol,
                float.rel_tol,
            )))
        }
        Value::Float(_) => Err(ExprError::NonExact(
            "unit conversion of float in exact mode".into(),
        )),
        _ => Err(ExprError::TypeMismatch(
            "only numeric values can be converted between units".into(),
        )),
    }
}

fn require_rational(value: &Value, exact: bool) -> Result<BigRational, ExprError> {
    match value {
        Value::Rational(value) => Ok(value.clone()),
        Value::Float(_) if exact => Err(ExprError::NonExact(
            "approximate value encountered in exact evaluation".into(),
        )),
        _ => Err(ExprError::TypeMismatch(format!(
            "expected a numeric value, found {}",
            value.to_display_string()
        ))),
    }
}

fn numeric_to_f64(value: &Value) -> Result<f64, ExprError> {
    match value {
        Value::Rational(value) => value.to_f64().ok_or_else(|| {
            ExprError::NonExact(format!("rational {value} cannot be represented as f64"))
        }),
        Value::Float(value) => Ok(value.value),
        _ => Err(ExprError::TypeMismatch(format!(
            "expected a numeric value, found {}",
            value.to_display_string()
        ))),
    }
}

fn float_tolerance(left: &Value, right: &Value, limits: &Limits) -> (f64, f64) {
    let mut abs_tol = limits.float_abs_tol;
    let mut rel_tol = limits.float_rel_tol;
    for value in [left, right] {
        if let Value::Float(float) = value {
            abs_tol = abs_tol.max(float.abs_tol);
            rel_tol = rel_tol.max(float.rel_tol);
        }
    }
    (abs_tol, rel_tol)
}

fn make_float(value: f64, left: &Value, right: &Value, limits: &Limits) -> Result<Value, ExprError> {
    if !value.is_finite() {
        return Err(ExprError::Domain("numeric operation produced a non-finite value".into()));
    }
    let (abs_tol, rel_tol) = float_tolerance(left, right, limits);
    Ok(Value::Float(FloatValue::with_tolerances(
        value, abs_tol, rel_tol,
    )))
}

fn add_values(
    left: &EvalValue,
    right: &EvalValue,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    let (left_value, right_value, unit) = align_right_to_left(left, right, exact)?;
    let value = if exact {
        Value::Rational(
            require_rational(&left_value, exact)? + require_rational(&right_value, exact)?,
        )
    } else {
        make_float(
            numeric_to_f64(&left_value)? + numeric_to_f64(&right_value)?,
            &left_value,
            &right_value,
            limits,
        )?
    };
    Ok(EvalValue {
        value,
        dimension: left.dimension,
        unit,
    })
}

fn sub_values(
    left: &EvalValue,
    right: &EvalValue,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    let (left_value, right_value, unit) = align_right_to_left(left, right, exact)?;
    let value = if exact {
        Value::Rational(
            require_rational(&left_value, exact)? - require_rational(&right_value, exact)?,
        )
    } else {
        make_float(
            numeric_to_f64(&left_value)? - numeric_to_f64(&right_value)?,
            &left_value,
            &right_value,
            limits,
        )?
    };
    Ok(EvalValue {
        value,
        dimension: left.dimension,
        unit,
    })
}

fn combine_unit_mul(left: &Option<Unit>, right: &Option<Unit>) -> Result<Option<Unit>, ExprError> {
    match (left, right) {
        (Some(a), Some(b)) => a.multiply(b).map(Some).map_err(map_unit_error),
        (Some(a), None) => Ok(Some(a.clone())),
        (None, Some(b)) => Ok(Some(b.clone())),
        (None, None) => Ok(None),
    }
}

fn combine_unit_div(left: &Option<Unit>, right: &Option<Unit>) -> Result<Option<Unit>, ExprError> {
    match (left, right) {
        (Some(a), Some(b)) => a.divide(b).map(Some).map_err(map_unit_error),
        (Some(a), None) => Ok(Some(a.clone())),
        (None, Some(b)) => Unit::dimensionless()
            .divide(b)
            .map(Some)
            .map_err(map_unit_error),
        (None, None) => Ok(None),
    }
}

fn mul_values(
    left: &EvalValue,
    right: &EvalValue,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    let dimension = left
        .dimension
        .multiply(&right.dimension)
        .map_err(map_unit_error)?;
    let unit = combine_unit_mul(&left.unit, &right.unit)?;
    let value = if exact {
        Value::Rational(
            require_rational(&left.value, exact)? * require_rational(&right.value, exact)?,
        )
    } else {
        make_float(
            numeric_to_f64(&left.value)? * numeric_to_f64(&right.value)?,
            &left.value,
            &right.value,
            limits,
        )?
    };
    Ok(EvalValue {
        value,
        dimension,
        unit,
    })
}

fn div_values(
    left: &EvalValue,
    right: &EvalValue,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    let dimension = left
        .dimension
        .divide(&right.dimension)
        .map_err(map_unit_error)?;
    let unit = combine_unit_div(&left.unit, &right.unit)?;
    let value = if exact {
        let numerator = require_rational(&left.value, exact)?;
        let denominator = require_rational(&right.value, exact)?;
        if denominator.is_zero() {
            return Err(ExprError::DivisionByZero);
        }
        Value::Rational(numerator / denominator)
    } else {
        let denominator = numeric_to_f64(&right.value)?;
        if denominator == 0.0 || !denominator.is_finite() {
            return Err(ExprError::DivisionByZero);
        }
        make_float(
            numeric_to_f64(&left.value)? / denominator,
            &left.value,
            &right.value,
            limits,
        )?
    };
    Ok(EvalValue {
        value,
        dimension,
        unit,
    })
}

fn root_dimension(dimension: &Dimension, degree: u32) -> Result<Dimension, ExprError> {
    let degree_i32 =
        i32::try_from(degree).map_err(|_| ExprError::Domain("root degree out of range".into()))?;
    let mut exponents = *dimension.exponents();
    for exponent in exponents.iter_mut() {
        if *exponent % degree_i32 != 0 {
            return Err(ExprError::DimensionMismatch(format!(
                "dimension '{dimension}' is not divisible by {degree}"
            )));
        }
        *exponent /= degree_i32;
    }
    Ok(Dimension::from_exponents(exponents))
}

fn integer_rational_root(value: &BigRational, degree: u32) -> Option<BigRational> {
    if value.is_zero() {
        return Some(BigRational::zero());
    }
    if value.is_negative() {
        if degree % 2 == 1 {
            let positive = rational_nth_root(&(-value.clone()), degree)?;
            Some(-positive)
        } else {
            None
        }
    } else {
        rational_nth_root(value, degree)
    }
}

fn root_value(
    value: &EvalValue,
    degree: u32,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    if degree == 0 {
        return Err(ExprError::Domain("root degree must be positive".into()));
    }
    let dimension = root_dimension(&value.dimension, degree)?;
    let unit = match &value.unit {
        Some(unit) => Some(unit.root(degree).map_err(map_unit_error)?),
        None => None,
    };
    let result = if exact {
        let rational = require_rational(&value.value, exact)?;
        let root = integer_rational_root(&rational, degree).ok_or_else(|| {
            ExprError::NonExact(format!("root({rational},{degree}) is irrational"))
        })?;
        Value::Rational(root)
    } else {
        let number = numeric_to_f64(&value.value)?;
        let root = if number < 0.0 && degree % 2 == 1 {
            -(-number).powf(1.0 / degree as f64)
        } else if number < 0.0 {
            return Err(ExprError::Domain(format!(
                "even root of negative number {number}"
            )));
        } else {
            number.powf(1.0 / degree as f64)
        };
        make_float(root, &value.value, &Value::integer(0), limits)?
    };
    Ok(EvalValue {
        value: result,
        dimension,
        unit,
    })
}

fn pow_values(
    base: &EvalValue,
    exponent: &EvalValue,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    if !exponent.dimension.is_dimensionless() {
        return Err(ExprError::DimensionMismatch(
            "exponent must be dimensionless".into(),
        ));
    }
    if base.unit.is_some() && exponent.unit.is_some() {
        let converted = convert_dimensionless_value(exponent, exact)?;
        return pow_with_exponent_value(base, &converted, limits, exact);
    }
    pow_with_exponent_value(base, exponent, limits, exact)
}

fn convert_dimensionless_value(value: &EvalValue, exact: bool) -> Result<EvalValue, ExprError> {
    match &value.unit {
        Some(unit) if !unit.is_dimensionless() => Err(ExprError::DimensionMismatch(
            "expected a dimensionless value".into(),
        )),
        Some(unit) => {
            let converted = convert_value_between(&value.value, unit, &Unit::dimensionless(), exact)?;
            Ok(EvalValue {
                value: converted,
                dimension: Dimension::dimensionless(),
                unit: None,
            })
        }
        None => Ok(value.clone()),
    }
}

fn pow_with_exponent_value(
    base: &EvalValue,
    exponent: &EvalValue,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    if exact {
        let base_rational = require_rational(&base.value, exact)?;
        let exponent_rational = require_rational(&exponent.value, exact)?;
        if exponent_rational.is_integer() {
            let power = exponent_rational
                .to_integer()
                .to_i32()
                .ok_or_else(|| ExprError::Domain("exponent out of range".into()))?;
            let result = rational_pow_integer(&base_rational, power)?;
            let dimension = base
                .dimension
                .pow(power)
                .map_err(map_unit_error)?;
            let unit = match &base.unit {
                Some(unit) => Some(unit.pow(power).map_err(map_unit_error)?),
                None => None,
            };
            return Ok(EvalValue {
                value: Value::Rational(result),
                dimension,
                unit,
            });
        }
        if base_rational.is_negative() {
            return Err(ExprError::Domain(
                "non-integer power of a negative number".into(),
            ));
        }
        let numerator = exponent_rational
            .numer()
            .to_i32()
            .ok_or_else(|| ExprError::Domain("exponent numerator out of range".into()))?;
        let denominator = exponent_rational
            .denom()
            .to_u32()
            .ok_or_else(|| ExprError::Domain("exponent denominator out of range".into()))?;
        let root = rational_nth_root(&base_rational, denominator).ok_or_else(|| {
            ExprError::NonExact(format!(
                "{base_rational}^{exponent_rational} is irrational"
            ))
        })?;
        let result = rational_pow_integer(&root, numerator)?;
        let dimension = if base.dimension.is_dimensionless() {
            Dimension::dimensionless()
        } else {
            return Err(ExprError::DimensionMismatch(
                "dimensional base requires an integer exponent".into(),
            ));
        };
        return Ok(EvalValue {
            value: Value::Rational(result),
            dimension,
            unit: None,
        });
    }

    let base_number = numeric_to_f64(&base.value)?;
    let exponent_number = numeric_to_f64(&exponent.value)?;
    if base_number < 0.0 && !is_integral_f64(exponent_number) {
        return Err(ExprError::Domain(
            "non-integer power of a negative number".into(),
        ));
    }
    if base_number == 0.0 && exponent_number < 0.0 {
        return Err(ExprError::DivisionByZero);
    }
    let result = base_number.powf(exponent_number);
    let value = make_float(result, &base.value, &exponent.value, limits)?;
    if is_integral_f64(exponent_number) {
        let power = exponent_number as i32;
        let dimension = base.dimension.pow(power).map_err(map_unit_error)?;
        let unit = match &base.unit {
            Some(unit) => Some(unit.pow(power).map_err(map_unit_error)?),
            None => None,
        };
        Ok(EvalValue {
            value,
            dimension,
            unit,
        })
    } else {
        if !base.dimension.is_dimensionless() {
            return Err(ExprError::DimensionMismatch(
                "dimensional base requires an integer exponent".into(),
            ));
        }
        Ok(EvalValue {
            value,
            dimension: Dimension::dimensionless(),
            unit: None,
        })
    }
}

fn rational_pow_integer(base: &BigRational, exponent: i32) -> Result<BigRational, ExprError> {
    if exponent == 0 {
        return Ok(BigRational::one());
    }
    if exponent > 0 {
        Ok(base.pow(exponent))
    } else {
        if base.is_zero() {
            return Err(ExprError::DivisionByZero);
        }
        let positive_exponent = exponent
            .checked_neg()
            .ok_or_else(|| ExprError::Domain("exponent out of range".into()))?;
        let positive = base.pow(positive_exponent);
        Ok(BigRational::one() / positive)
    }
}

fn is_integral_f64(value: f64) -> bool {
    value.is_finite() && (value - value.round()).abs() < 1e-12
}

fn eval_extreme(
    terms: &[Expr],
    env: &EvalEnv,
    limits: &Limits,
    exact: bool,
    minimum: bool,
) -> Result<EvalValue, ExprError> {
    let mut iter = terms.iter();
    let Some(first_expr) = iter.next() else {
        return Err(ExprError::parse("min/max requires at least one argument"));
    };
    let first = eval_node(first_expr, env, limits, exact)?;
    let mut best = first.clone();
    for term in iter {
        let candidate = eval_node(term, env, limits, exact)?;
        let aligned_value = if candidate.dimension != first.dimension {
            return Err(ExprError::DimensionMismatch(
                "min/max arguments must share a dimension".into(),
            ));
        } else if let (Some(left_unit), Some(right_unit)) = (&first.unit, &candidate.unit) {
            convert_value_between(&candidate.value, right_unit, left_unit, exact)?
        } else {
            candidate.value.clone()
        };
        let aligned = EvalValue {
            value: aligned_value,
            dimension: candidate.dimension,
            unit: first.unit.clone(),
        };
        let ordering = compare_eval(&aligned, &best, limits, exact)?;
        let take = if minimum {
            ordering == ComparisonResult::Less
        } else {
            ordering == ComparisonResult::Greater
        };
        if take {
            best = aligned;
        }
    }
    Ok(best)
}

fn eval_function(
    name: &str,
    args: &[Expr],
    env: &EvalEnv,
    limits: &Limits,
    exact: bool,
) -> Result<EvalValue, ExprError> {
    match name {
        "floor" | "ceil" | "round" => {
            require_arg_count(name, args, 1, 1)?;
            let value = eval_node(&args[0], env, limits, exact)?;
            let rounded = if exact {
                let rational = require_rational(&value.value, exact)?;
                let result = match name {
                    "floor" => floor_rational(&rational),
                    "ceil" => ceil_rational(&rational),
                    _ => floor_rational(&(rational + BigRational::new(1.into(), 2.into()))),
                };
                Value::Rational(result)
            } else {
                let number = numeric_to_f64(&value.value)?;
                let result = match name {
                    "floor" => number.floor(),
                    "ceil" => number.ceil(),
                    _ => number.round(),
                };
                make_float(result, &value.value, &value.value, limits)?
            };
            Ok(EvalValue {
                value: rounded,
                dimension: value.dimension,
                unit: value.unit,
            })
        }
        "sign" => {
            require_arg_count(name, args, 1, 1)?;
            let value = eval_node(&args[0], env, limits, exact)?;
            let sign = if exact {
                let rational = require_rational(&value.value, exact)?;
                if rational.is_zero() {
                    0
                } else if rational.is_negative() {
                    -1
                } else {
                    1
                }
            } else {
                let number = numeric_to_f64(&value.value)?;
                if number == 0.0 {
                    0
                } else if number < 0.0 {
                    -1
                } else {
                    1
                }
            };
            Ok(EvalValue::scalar(Value::integer(sign)))
        }
        "sin" | "cos" | "tan" => {
            require_arg_count(name, args, 1, 1)?;
            let value = eval_node(&args[0], env, limits, exact)?;
            if exact {
                let rational = require_rational(&value.value, exact)?;
                if rational.is_zero() {
                    let result = if name == "cos" { 1 } else { 0 };
                    return Ok(EvalValue::scalar(Value::integer(result)));
                }
                return Err(ExprError::NonExact(format!(
                    "{name}({rational}) is transcendental"
                )));
            }
            let radians = to_radians(&value, limits)?;
            let result = match name {
                "sin" => radians.sin(),
                "cos" => radians.cos(),
                _ => radians.tan(),
            };
            Ok(EvalValue::scalar(make_float(
                result,
                &value.value,
                &value.value,
                limits,
            )?))
        }
        "asin" | "acos" | "atan" => {
            require_arg_count(name, args, 1, 1)?;
            let value = eval_node(&args[0], env, limits, exact)?;
            if exact {
                let rational = require_rational(&value.value, exact)?;
                if rational.is_zero() {
                    return Ok(EvalValue {
                        value: Value::integer(0),
                        dimension: angle_dimension(),
                        unit: Some(radian_unit()),
                    });
                }
                return Err(ExprError::NonExact(format!(
                    "{name}({rational}) is transcendental"
                )));
            }
            let number = dimensionless_to_f64(&value, limits)?;
            if (name == "asin" || name == "acos") && !(-1.0..=1.0).contains(&number) {
                return Err(ExprError::Domain(format!(
                    "{name} argument {number} is outside [-1, 1]"
                )));
            }
            let result = match name {
                "asin" => number.asin(),
                "acos" => number.acos(),
                _ => number.atan(),
            };
            Ok(EvalValue {
                value: make_float(result, &value.value, &value.value, limits)?,
                dimension: angle_dimension(),
                unit: Some(radian_unit()),
            })
        }
        "sind" | "cosd" | "tand" => {
            require_arg_count(name, args, 1, 1)?;
            let value = eval_node(&args[0], env, limits, exact)?;
            if exact {
                let rational = require_rational(&value.value, exact)?;
                if let Some(angle) = integer_degree(&rational) {
                    if let Some(result) = exact_degree_trig(name, angle) {
                        return Ok(EvalValue::scalar(result));
                    }
                    if name == "tand" && (angle == 90 || angle == 270) {
                        return Err(ExprError::Domain(format!("{name}({angle}) is undefined")));
                    }
                }
                return Err(ExprError::NonExact(format!(
                    "{name}({rational}) has no rational value"
                )));
            }
            let degrees = dimensionless_to_f64(&value, limits)?;
            let radians = degrees.to_radians();
            let result = match name {
                "sind" => radians.sin(),
                "cosd" => radians.cos(),
                _ => radians.tan(),
            };
            Ok(EvalValue::scalar(make_float(
                result,
                &value.value,
                &value.value,
                limits,
            )?))
        }
        "asind" | "acosd" | "atand" => {
            require_arg_count(name, args, 1, 1)?;
            let value = eval_node(&args[0], env, limits, exact)?;
            if exact {
                let rational = require_rational(&value.value, exact)?;
                if let Some(result) = exact_degree_inverse(name, &rational) {
                    return Ok(EvalValue::scalar(result));
                }
                return Err(ExprError::NonExact(format!(
                    "{name}({rational}) has no rational degree value"
                )));
            }
            let number = dimensionless_to_f64(&value, limits)?;
            if (name == "asind" || name == "acosd") && !(-1.0..=1.0).contains(&number) {
                return Err(ExprError::Domain(format!(
                    "{name} argument {number} is outside [-1, 1]"
                )));
            }
            let result = match name {
                "asind" => number.asin().to_degrees(),
                "acosd" => number.acos().to_degrees(),
                _ => number.atan().to_degrees(),
            };
            Ok(EvalValue::scalar(make_float(
                result,
                &value.value,
                &value.value,
                limits,
            )?))
        }
        "fact" => {
            require_arg_count(name, args, 1, 1)?;
            let value = eval_node(&args[0], env, limits, exact)?;
            let result = if exact {
                let rational = require_rational(&value.value, exact)?;
                if !rational.is_integer() || rational.is_negative() {
                    return Err(ExprError::Domain(
                        "fact requires a non-negative integer".into(),
                    ));
                }
                let n = rational.to_integer().to_u64().filter(|n| *n <= 5000).ok_or_else(|| {
                    ExprError::Domain("fact argument is too large".into())
                })?;
                let mut product = BigInt::one();
                for factor in 2..=n {
                    product *= factor;
                }
                Value::Rational(BigRational::from_integer(product))
            } else {
                let number = dimensionless_to_f64(&value, limits)?;
                if !is_integral_f64(number) || number < 0.0 || number > 170.0 {
                    return Err(ExprError::Domain(
                        "fact requires a non-negative integer up to 170".into(),
                    ));
                }
                let mut product = 1.0_f64;
                let mut factor = 2_u32;
                while factor <= number as u32 {
                    product *= factor as f64;
                    factor += 1;
                }
                make_float(product, &value.value, &value.value, limits)?
            };
            Ok(EvalValue::scalar(result))
        }
        "ln" | "log10" | "log" | "exp" => {
            if name == "log" {
                require_arg_count(name, args, 1, 2)?;
            } else {
                require_arg_count(name, args, 1, 1)?;
            }
            let value = eval_node(&args[0], env, limits, exact)?;
            let base_value = if args.len() == 2 {
                Some(eval_node(&args[1], env, limits, exact)?)
            } else {
                None
            };
            if exact {
                let rational = require_rational(&value.value, exact)?;
                if rational.is_zero() && name == "exp" {
                    return Ok(EvalValue::scalar(Value::integer(1)));
                }
                if rational == BigRational::one() && (name == "ln" || name == "log10" || name == "log")
                {
                    return Ok(EvalValue::scalar(Value::integer(0)));
                }
                return Err(ExprError::NonExact(format!(
                    "{name} is transcendental"
                )));
            }
            let number = dimensionless_to_f64(&value, limits)?;
            let result = match name {
                "exp" => number.exp(),
                "ln" => {
                    if number <= 0.0 {
                        return Err(ExprError::Domain("ln requires a positive argument".into()));
                    }
                    number.ln()
                }
                "log10" => {
                    if number <= 0.0 {
                        return Err(ExprError::Domain(
                            "log10 requires a positive argument".into(),
                        ));
                    }
                    number.log10()
                }
                "log" => {
                    if number <= 0.0 {
                        return Err(ExprError::Domain("log requires a positive argument".into()));
                    }
                    match &base_value {
                        None => number.ln(),
                        Some(base) => {
                            let base_number = dimensionless_to_f64(base, limits)?;
                            if base_number <= 0.0 || (base_number - 1.0).abs() < 1e-15 {
                                return Err(ExprError::Domain(
                                    "log base must be positive and not equal to 1".into(),
                                ));
                            }
                            number.ln() / base_number.ln()
                        }
                    }
                }
                _ => unreachable!(),
            };
            Ok(EvalValue::scalar(make_float(
                result,
                &value.value,
                &value.value,
                limits,
            )?))
        }
        _ => Err(ExprError::UnknownFunction(name.to_string())),
    }
}

fn require_arg_count(name: &str, args: &[Expr], min: usize, max: usize) -> Result<(), ExprError> {
    if args.len() < min || args.len() > max {
        Err(ExprError::InvalidArity {
            name: name.to_string(),
            expected: if min == max {
                min.to_string()
            } else {
                format!("{min}..={max}")
            },
            got: args.len(),
        })
    } else {
        Ok(())
    }
}

fn angle_dimension() -> Dimension {
    Dimension::base("angle").unwrap_or_else(|_| Dimension::dimensionless())
}

fn radian_unit() -> Unit {
    Unit::linear("rad", angle_dimension(), Scale::one())
}

fn to_radians(value: &EvalValue, limits: &Limits) -> Result<f64, ExprError> {
    let number = numeric_to_f64(&value.value)?;
    match &value.unit {
        Some(unit) => {
            if value.dimension == angle_dimension() {
                unit.convert_f64(number, &radian_unit()).map_err(map_unit_error)
            } else if value.dimension.is_dimensionless() {
                unit.convert_f64(number, &Unit::dimensionless())
                    .map_err(map_unit_error)
            } else {
                Err(ExprError::DimensionMismatch(
                    "trigonometric argument must be an angle or dimensionless".into(),
                ))
            }
        }
        None => {
            if value.dimension.is_dimensionless() || value.dimension == angle_dimension() {
                Ok(number)
            } else {
                Err(ExprError::DimensionMismatch(format!(
                    "trigonometric argument has dimension {}",
                    value.dimension
                )))
            }
        }
    }
    .map_err(|error| match error {
        ExprError::DivisionByZero => ExprError::Domain("division by zero in unit conversion".into()),
        other => other,
    })
}

fn dimensionless_to_f64(value: &EvalValue, limits: &Limits) -> Result<f64, ExprError> {
    let number = numeric_to_f64(&value.value)?;
    if !value.dimension.is_dimensionless() {
        return Err(ExprError::DimensionMismatch(format!(
            "expected a dimensionless argument, found {}",
            value.dimension
        )));
    }
    match &value.unit {
        Some(unit) if !unit.is_dimensionless() => unit
            .convert_f64(number, &Unit::dimensionless())
            .map_err(map_unit_error),
        _ => {
            let _ = limits;
            Ok(number)
        }
    }
}

fn floor_rational(value: &BigRational) -> BigRational {
    let quotient = value.numer() / value.denom();
    let remainder = value.numer() % value.denom();
    if value.is_negative() && !remainder.is_zero() {
        BigRational::from_integer(quotient - BigInt::one())
    } else {
        BigRational::from_integer(quotient)
    }
}

fn ceil_rational(value: &BigRational) -> BigRational {
    let quotient = value.numer() / value.denom();
    let remainder = value.numer() % value.denom();
    if value.is_positive() && !remainder.is_zero() {
        BigRational::from_integer(quotient + BigInt::one())
    } else {
        BigRational::from_integer(quotient)
    }
}

fn integer_degree(value: &BigRational) -> Option<i64> {
    if !value.is_integer() {
        return None;
    }
    let whole = value.to_integer();
    let reduced = whole % BigInt::from(360);
    let normalized = if reduced.is_negative() {
        reduced + BigInt::from(360)
    } else {
        reduced
    };
    normalized.to_i64()
}

fn exact_degree_trig(name: &str, angle: i64) -> Option<Value> {
    match (name, angle) {
        ("sind", 0) | ("sind", 180) => Some(Value::zero()),
        ("sind", 30) | ("sind", 150) => Some(Value::rational(1, 2)),
        ("sind", 90) => Some(Value::one()),
        ("sind", 210) | ("sind", 330) => Some(Value::rational(-1, 2)),
        ("sind", 270) => Some(Value::integer(-1)),
        ("cosd", 0) => Some(Value::one()),
        ("cosd", 60) | ("cosd", 300) => Some(Value::rational(1, 2)),
        ("cosd", 90) | ("cosd", 270) => Some(Value::zero()),
        ("cosd", 120) | ("cosd", 240) => Some(Value::rational(-1, 2)),
        ("cosd", 180) => Some(Value::integer(-1)),
        ("tand", 0) | ("tand", 180) => Some(Value::zero()),
        ("tand", 45) | ("tand", 225) => Some(Value::one()),
        ("tand", 135) | ("tand", 315) => Some(Value::integer(-1)),
        _ => None,
    }
}

fn exact_degree_inverse(name: &str, x: &BigRational) -> Option<Value> {
    let half = BigRational::new(1.into(), 2.into());
    let minus_half = -half.clone();
    let zero = BigRational::zero();
    let one = BigRational::one();
    let minus_one = -one.clone();
    let value = match name {
        "asind" if *x == zero => Value::zero(),
        "asind" if *x == half => Value::integer(30),
        "asind" if *x == minus_half => Value::integer(-30),
        "asind" if *x == one => Value::integer(90),
        "asind" if *x == minus_one => Value::integer(-90),
        "acosd" if *x == one => Value::zero(),
        "acosd" if *x == half => Value::integer(60),
        "acosd" if *x == zero => Value::integer(90),
        "acosd" if *x == minus_half => Value::integer(120),
        "acosd" if *x == minus_one => Value::integer(180),
        "atand" if *x == zero => Value::zero(),
        "atand" if *x == one => Value::integer(45),
        "atand" if *x == minus_one => Value::integer(-45),
        _ => return None,
    };
    Some(value)
}
