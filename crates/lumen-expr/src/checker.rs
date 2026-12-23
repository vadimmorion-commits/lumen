use std::collections::HashMap;
use std::fmt;

use num_rational::BigRational;
use num_traits::{Signed, ToPrimitive, Zero};

use lumen_units::Dimension;

use crate::ast::{Equation, Expr, Inequality};

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum DimError {
    UnknownSymbol(String),
    DimensionMismatch {
        context: String,
        expected: String,
        found: String,
    },
    NonIntegerExponent(String),
    InvalidRoot(String),
    InvalidArity {
        name: String,
        expected: String,
        got: usize,
    },
    InvalidFunction(String),
    Unsupported(String),
}

impl fmt::Display for DimError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            DimError::UnknownSymbol(name) => write!(f, "unknown symbol '{name}'"),
            DimError::DimensionMismatch {
                context,
                expected,
                found,
            } => write!(
                f,
                "dimension mismatch in {context}: expected {expected}, found {found}"
            ),
            DimError::NonIntegerExponent(message) => {
                write!(f, "non-integer exponent: {message}")
            }
            DimError::InvalidRoot(message) => write!(f, "invalid root: {message}"),
            DimError::InvalidArity {
                name,
                expected,
                got,
            } => write!(
                f,
                "function '{name}' expects {expected} argument(s), got {got}"
            ),
            DimError::InvalidFunction(name) => write!(f, "unknown function '{name}'"),
            DimError::Unsupported(message) => write!(f, "unsupported expression: {message}"),
        }
    }
}

impl std::error::Error for DimError {}

#[derive(Clone, Debug, Default)]
pub struct DimEnv {
    dimensions: HashMap<String, Dimension>,
}

impl DimEnv {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn insert(&mut self, symbol: impl Into<String>, dimension: Dimension) {
        self.dimensions.insert(symbol.into(), dimension);
    }

    pub fn with(mut self, symbol: impl Into<String>, dimension: Dimension) -> Self {
        self.insert(symbol, dimension);
        self
    }

    pub fn get(&self, symbol: &str) -> Option<&Dimension> {
        self.dimensions.get(symbol)
    }

    pub fn symbols(&self) -> Vec<String> {
        let mut names: Vec<String> = self.dimensions.keys().cloned().collect();
        names.sort();
        names
    }
}

pub fn check_expression(expr: &Expr, env: &DimEnv) -> Result<Dimension, DimError> {
    infer(expr, env)
}

pub fn check_equation(equation: &Equation, env: &DimEnv) -> Result<(), DimError> {
    let left = infer(&equation.lhs, env)?;
    let right = infer(&equation.rhs, env)?;
    if left != right {
        return Err(DimError::DimensionMismatch {
            context: "equation".into(),
            expected: left.to_string(),
            found: right.to_string(),
        });
    }
    Ok(())
}

pub fn check_inequality(inequality: &Inequality, env: &DimEnv) -> Result<(), DimError> {
    let left = infer(&inequality.lhs, env)?;
    let right = infer(&inequality.rhs, env)?;
    if left != right && !is_zero_literal(&inequality.lhs) && !is_zero_literal(&inequality.rhs) {
        return Err(DimError::DimensionMismatch {
            context: "inequality".into(),
            expected: left.to_string(),
            found: right.to_string(),
        });
    }
    Ok(())
}

fn is_zero_literal(expr: &Expr) -> bool {
    match expr {
        Expr::Number(value) => value.is_zero(),
        Expr::Neg(inner) => is_zero_literal(inner),
        _ => false,
    }
}

fn angle_dimension() -> Dimension {
    Dimension::base("angle").unwrap_or_else(|_| Dimension::dimensionless())
}

fn infer(expr: &Expr, env: &DimEnv) -> Result<Dimension, DimError> {
    match expr {
        Expr::Number(_) => Ok(Dimension::dimensionless()),
        Expr::Symbol(name) => {
            if let Some(dim) = env.get(name) {
                Ok(*dim)
            } else if name == "pi" || name == "e" {
                Ok(Dimension::dimensionless())
            } else {
                Err(DimError::UnknownSymbol(name.clone()))
            }
        }
        Expr::Add(terms) | Expr::Min(terms) | Expr::Max(terms) => {
            infer_same_list(terms, env, "sum/min/max")
        }
        Expr::Sub(left, terms) => {
            let base = infer(left, env)?;
            for term in terms {
                let right = infer(term, env)?;
                ensure_same(&base, &right, "subtraction")?;
            }
            Ok(base)
        }
        Expr::Mul(factors) => {
            let mut dimension = Dimension::dimensionless();
            for factor in factors {
                let right = infer(factor, env)?;
                dimension = dimension
                    .multiply(&right)
                    .map_err(|error| DimError::Unsupported(error.to_string()))?;
            }
            Ok(dimension)
        }
        Expr::Div(left, right) => {
            let left_dim = infer(left, env)?;
            let right_dim = infer(right, env)?;
            left_dim
                .divide(&right_dim)
                .map_err(|error| DimError::Unsupported(error.to_string()))
        }
        Expr::Pow(base, exponent) => {
            let base_dim = infer(base, env)?;
            let exponent_dim = infer(exponent, env)?;
            if !exponent_dim.is_dimensionless() {
                return Err(DimError::DimensionMismatch {
                    context: "exponent".into(),
                    expected: "1".into(),
                    found: exponent_dim.to_string(),
                });
            }
            if let Some(value) = constant_rational(exponent) {
                if value.is_integer() {
                    let power = value
                        .to_integer()
                        .to_i32()
                        .ok_or_else(|| DimError::NonIntegerExponent("exponent out of range".into()))?;
                    return base_dim
                        .pow(power)
                        .map_err(|error| DimError::Unsupported(error.to_string()));
                }
                if base_dim.is_dimensionless() {
                    return Ok(Dimension::dimensionless());
                }
                return Err(DimError::NonIntegerExponent(format!(
                    "dimensional base {base_dim} requires an integer exponent, got {value}"
                )));
            }
            if base_dim.is_dimensionless() {
                Ok(Dimension::dimensionless())
            } else {
                Err(DimError::NonIntegerExponent(format!(
                    "dimensional base {base_dim} requires a constant integer exponent"
                )))
            }
        }
        Expr::Neg(inner) => infer(inner, env),
        Expr::Sqrt(inner) => {
            let inner_dim = infer(inner, env)?;
            root_dimension(&inner_dim, 2)
        }
        Expr::Root(inner, degree) => {
            if *degree == 0 {
                return Err(DimError::InvalidRoot("degree must be positive".into()));
            }
            let inner_dim = infer(inner, env)?;
            root_dimension(&inner_dim, *degree)
        }
        Expr::Abs(inner) => infer(inner, env),
        Expr::Func(name, args) => infer_function(name, args, env),
    }
}

fn infer_same_list(terms: &[Expr], env: &DimEnv, context: &str) -> Result<Dimension, DimError> {
    let mut iter = terms.iter();
    let Some(first) = iter.next() else {
        return Ok(Dimension::dimensionless());
    };
    let base = infer(first, env)?;
    for term in iter {
        let right = infer(term, env)?;
        ensure_same(&base, &right, context)?;
    }
    Ok(base)
}

fn ensure_same(left: &Dimension, right: &Dimension, context: &str) -> Result<(), DimError> {
    if left == right {
        Ok(())
    } else {
        Err(DimError::DimensionMismatch {
            context: context.to_string(),
            expected: left.to_string(),
            found: right.to_string(),
        })
    }
}

fn root_dimension(dimension: &Dimension, degree: u32) -> Result<Dimension, DimError> {
    let degree_i32 = i32::try_from(degree)
        .map_err(|_| DimError::InvalidRoot("degree out of range".into()))?;
    let mut exponents = *dimension.exponents();
    for exponent in exponents.iter_mut() {
        if *exponent % degree_i32 != 0 {
            return Err(DimError::InvalidRoot(format!(
                "dimension '{dimension}' is not divisible by {degree}"
            )));
        }
        *exponent /= degree_i32;
    }
    Ok(Dimension::from_exponents(exponents))
}

fn infer_function(name: &str, args: &[Expr], env: &DimEnv) -> Result<Dimension, DimError> {
    match name {
        "sin" | "cos" | "tan" => {
            require_arity(name, args, 1, 1)?;
            let arg_dim = infer(&args[0], env)?;
            if !(arg_dim.is_dimensionless() || arg_dim == angle_dimension()) {
                return Err(DimError::DimensionMismatch {
                    context: format!("{name} argument"),
                    expected: "angle or 1".into(),
                    found: arg_dim.to_string(),
                });
            }
            Ok(Dimension::dimensionless())
        }
        "asin" | "acos" | "atan" => {
            require_arity(name, args, 1, 1)?;
            let arg_dim = infer(&args[0], env)?;
            ensure_same(&Dimension::dimensionless(), &arg_dim, name)?;
            Ok(angle_dimension())
        }
        "sind" | "cosd" | "tand" | "asind" | "acosd" | "atand" => {
            require_arity(name, args, 1, 1)?;
            let arg_dim = infer(&args[0], env)?;
            ensure_same(&Dimension::dimensionless(), &arg_dim, name)?;
            Ok(Dimension::dimensionless())
        }
        "ln" | "log10" | "exp" => {
            require_arity(name, args, 1, 1)?;
            let arg_dim = infer(&args[0], env)?;
            ensure_same(&Dimension::dimensionless(), &arg_dim, name)?;
            Ok(Dimension::dimensionless())
        }
        "log" => {
            require_arity(name, args, 1, 2)?;
            for arg in args {
                let arg_dim = infer(arg, env)?;
                ensure_same(&Dimension::dimensionless(), &arg_dim, name)?;
            }
            Ok(Dimension::dimensionless())
        }
        "floor" | "ceil" | "round" => {
            require_arity(name, args, 1, 1)?;
            infer(&args[0], env)
        }
        "sign" => {
            require_arity(name, args, 1, 1)?;
            let _ = infer(&args[0], env)?;
            Ok(Dimension::dimensionless())
        }
        "fact" => {
            require_arity(name, args, 1, 1)?;
            let arg_dim = infer(&args[0], env)?;
            ensure_same(&Dimension::dimensionless(), &arg_dim, name)?;
            Ok(Dimension::dimensionless())
        }
        _ => Err(DimError::InvalidFunction(name.to_string())),
    }
}

fn require_arity(
    name: &str,
    args: &[Expr],
    min: usize,
    max: usize,
) -> Result<(), DimError> {
    if args.len() < min || args.len() > max {
        Err(DimError::InvalidArity {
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

fn constant_rational(expr: &Expr) -> Option<BigRational> {
    match expr {
        Expr::Number(value) => Some(value.clone()),
        Expr::Neg(inner) => constant_rational(inner).map(|value| -value),
        Expr::Add(terms) => {
            let mut sum = BigRational::zero();
            for term in terms {
                sum += constant_rational(term)?;
            }
            Some(sum)
        }
        Expr::Sub(left, terms) => {
            let mut value = constant_rational(left)?;
            for term in terms {
                value -= constant_rational(term)?;
            }
            Some(value)
        }
        Expr::Mul(factors) => {
            let mut product = BigRational::from_integer(1.into());
            for factor in factors {
                product *= constant_rational(factor)?;
            }
            Some(product)
        }
        Expr::Div(left, right) => {
            let denominator = constant_rational(right)?;
            if denominator.is_zero() {
                None
            } else {
                Some(constant_rational(left)? / denominator)
            }
        }
        _ => None,
    }
}

pub fn is_negative_literal(expr: &Expr) -> bool {
    match expr {
        Expr::Number(value) => value.is_negative(),
        Expr::Neg(_) => true,
        _ => false,
    }
}
