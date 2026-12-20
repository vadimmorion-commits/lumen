use std::collections::BTreeMap;
use std::fmt;

use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::{One, Pow, Signed, ToPrimitive, Zero};

use lumen_expr::{Expr, IneqOp};

use crate::error::SymbolicError;

#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord, Default, Hash)]
pub struct Monomial {
    exponents: BTreeMap<String, u32>,
}

impl Monomial {
    pub fn constant() -> Self {
        Self::default()
    }

    pub fn variable(name: &str) -> Self {
        let mut exponents = BTreeMap::new();
        exponents.insert(name.to_string(), 1);
        Self { exponents }
    }

    pub fn is_constant(&self) -> bool {
        self.exponents.is_empty()
    }

    pub fn exponent_of(&self, name: &str) -> u32 {
        self.exponents.get(name).copied().unwrap_or(0)
    }

    pub fn total_degree(&self) -> u32 {
        self.exponents.values().sum()
    }

    pub fn multiply(&self, other: &Monomial) -> Monomial {
        let mut exponents = self.exponents.clone();
        for (name, power) in &other.exponents {
            *exponents.entry(name.clone()).or_insert(0) += power;
        }
        Monomial { exponents }
    }

    pub fn pow(&self, power: u32) -> Monomial {
        if power == 0 {
            return Monomial::constant();
        }
        Monomial {
            exponents: self
                .exponents
                .iter()
                .map(|(name, value)| (name.clone(), value * power))
                .collect(),
        }
    }

    pub fn remove_variable(&self, name: &str) -> (u32, Monomial) {
        let power = self.exponent_of(name);
        let mut exponents = self.exponents.clone();
        exponents.remove(name);
        (power, Monomial { exponents })
    }

    pub fn to_expr(&self) -> Expr {
        if self.exponents.is_empty() {
            return Expr::Number(BigRational::one());
        }
        let mut factors = Vec::new();
        for (name, power) in &self.exponents {
            let base = Expr::Symbol(name.clone());
            if *power == 1 {
                factors.push(base);
            } else {
                factors.push(Expr::Pow(
                    Box::new(base),
                    Box::new(Expr::Number(BigRational::from_integer(BigInt::from(*power)))),
                ));
            }
        }
        if factors.len() == 1 {
            factors.remove(0)
        } else {
            Expr::Mul(factors)
        }
    }
}

impl fmt::Display for Monomial {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        if self.exponents.is_empty() {
            return write!(f, "1");
        }
        let parts: Vec<String> = self
            .exponents
            .iter()
            .map(|(name, power)| {
                if *power == 1 {
                    name.clone()
                } else {
                    format!("{name}^{power}")
                }
            })
            .collect();
        write!(f, "{}", parts.join("*"))
    }
}

#[derive(Clone, Debug, PartialEq, Default)]
pub struct Polynomial {
    terms: BTreeMap<Monomial, BigRational>,
}

impl Polynomial {
    pub fn zero() -> Self {
        Self::default()
    }

    pub fn one() -> Self {
        Self::constant(BigRational::one())
    }

    pub fn constant(value: BigRational) -> Self {
        let mut terms = BTreeMap::new();
        if !value.is_zero() {
            terms.insert(Monomial::constant(), value);
        }
        Self { terms }
    }

    pub fn variable(name: &str) -> Self {
        let mut terms = BTreeMap::new();
        terms.insert(Monomial::variable(name), BigRational::one());
        Self { terms }
    }

    pub fn from_terms(terms: BTreeMap<Monomial, BigRational>) -> Self {
        let mut result = Self { terms };
        result.clean();
        result
    }

    fn clean(&mut self) {
        self.terms.retain(|_, coefficient| !coefficient.is_zero());
    }

    pub fn is_zero(&self) -> bool {
        self.terms.is_empty()
    }

    pub fn is_constant(&self) -> bool {
        self.terms.keys().all(Monomial::is_constant)
    }

    pub fn constant_value(&self) -> Option<BigRational> {
        if self.is_zero() {
            return Some(BigRational::zero());
        }
        if !self.is_constant() {
            return None;
        }
        self.terms.get(&Monomial::constant()).cloned()
    }

    pub fn terms(&self) -> &BTreeMap<Monomial, BigRational> {
        &self.terms
    }

    pub fn total_degree(&self) -> u32 {
        self.terms.keys().map(Monomial::total_degree).max().unwrap_or(0)
    }

    pub fn degree_in(&self, name: &str) -> u32 {
        self.terms
            .keys()
            .map(|monomial| monomial.exponent_of(name))
            .max()
            .unwrap_or(0)
    }

    pub fn variables(&self) -> Vec<String> {
        let mut names = std::collections::BTreeSet::new();
        for monomial in self.terms.keys() {
            for name in monomial.exponents.keys() {
                names.insert(name.clone());
            }
        }
        names.into_iter().collect()
    }

    pub fn coeff_in(&self, name: &str, power: u32) -> Polynomial {
        let mut terms = BTreeMap::new();
        for (monomial, coefficient) in &self.terms {
            let (exponent, rest) = monomial.remove_variable(name);
            if exponent == power {
                terms.insert(rest, coefficient.clone());
            }
        }
        Polynomial::from_terms(terms)
    }

    pub fn add(&self, other: &Polynomial) -> Polynomial {
        let mut terms = self.terms.clone();
        for (monomial, coefficient) in &other.terms {
            *terms.entry(monomial.clone()).or_insert_with(BigRational::zero) += coefficient;
        }
        Polynomial::from_terms(terms)
    }

    pub fn sub(&self, other: &Polynomial) -> Polynomial {
        let mut terms = self.terms.clone();
        for (monomial, coefficient) in &other.terms {
            *terms.entry(monomial.clone()).or_insert_with(BigRational::zero) -= coefficient;
        }
        Polynomial::from_terms(terms)
    }

    pub fn neg(&self) -> Polynomial {
        Polynomial::from_terms(
            self.terms
                .iter()
                .map(|(monomial, coefficient)| (monomial.clone(), -coefficient.clone()))
                .collect(),
        )
    }

    pub fn scale(&self, factor: &BigRational) -> Polynomial {
        if factor.is_zero() {
            return Polynomial::zero();
        }
        Polynomial::from_terms(
            self.terms
                .iter()
                .map(|(monomial, coefficient)| (monomial.clone(), coefficient * factor))
                .collect(),
        )
    }

    pub fn mul(&self, other: &Polynomial) -> Polynomial {
        let mut terms: BTreeMap<Monomial, BigRational> = BTreeMap::new();
        for (left_monomial, left_coeff) in &self.terms {
            for (right_monomial, right_coeff) in &other.terms {
                let monomial = left_monomial.multiply(right_monomial);
                *terms.entry(monomial).or_insert_with(BigRational::zero) += left_coeff * right_coeff;
            }
        }
        Polynomial::from_terms(terms)
    }

    pub fn pow(&self, exponent: u32) -> Polynomial {
        if exponent == 0 {
            return Polynomial::one();
        }
        let mut result = Polynomial::one();
        let mut base = self.clone();
        let mut power = exponent;
        while power > 0 {
            if power % 2 == 1 {
                result = result.mul(&base);
            }
            power /= 2;
            if power > 0 {
                base = base.mul(&base);
            }
        }
        result
    }

    pub fn from_expr(expr: &Expr) -> Result<Polynomial, SymbolicError> {
        match expr {
            Expr::Number(value) => Ok(Polynomial::constant(value.clone())),
            Expr::Symbol(name) => {
                if name == "pi" || name == "e" {
                    return Ok(Polynomial::variable(name));
                }
                Ok(Polynomial::variable(name))
            }
            Expr::Add(terms) => {
                let mut result = Polynomial::zero();
                for term in terms {
                    result = result.add(&Polynomial::from_expr(term)?);
                }
                Ok(result)
            }
            Expr::Sub(left, terms) => {
                let mut result = Polynomial::from_expr(left)?;
                for term in terms {
                    result = result.sub(&Polynomial::from_expr(term)?);
                }
                Ok(result)
            }
            Expr::Mul(factors) => {
                let mut result = Polynomial::one();
                for factor in factors {
                    result = result.mul(&Polynomial::from_expr(factor)?);
                }
                Ok(result)
            }
            Expr::Neg(inner) => Ok(Polynomial::from_expr(inner)?.neg()),
            Expr::Pow(base, exponent) => {
                let power = integer_value(exponent).ok_or_else(|| {
                    SymbolicError::NotPolynomial("exponent is not an integer constant".into())
                })?;
                if power < 0 {
                    return Err(SymbolicError::NotPolynomial(
                        "negative exponent is not polynomial".into(),
                    ));
                }
                Ok(Polynomial::from_expr(base)?.pow(power as u32))
            }
            Expr::Div(left, right) => {
                let numerator = Polynomial::from_expr(left)?;
                let denominator = Polynomial::from_expr(right)?;
                let constant = denominator.constant_value().ok_or_else(|| {
                    SymbolicError::NotPolynomial(
                        "division by a non-constant polynomial".into(),
                    )
                })?;
                if constant.is_zero() {
                    return Err(SymbolicError::DivisionByZero("polynomial constant".into()));
                }
                Ok(numerator.scale(&(BigRational::one() / constant)))
            }
            Expr::Sqrt(_)
            | Expr::Root(_, _)
            | Expr::Abs(_)
            | Expr::Min(_)
            | Expr::Max(_)
            | Expr::Func(_, _) => Err(SymbolicError::NotPolynomial(format!(
                "expression '{expr}' is not polynomial"
            ))),
        }
    }

    pub fn evaluate_univariate(&self, variable: &str, value: &BigRational) -> Option<BigRational> {
        let mut result = BigRational::zero();
        for (monomial, coefficient) in &self.terms {
            let (power, rest) = monomial.remove_variable(variable);
            if !rest.is_constant() {
                return None;
            }
            let power_i32 = i32::try_from(power).ok()?;
            result += coefficient * value.pow(power_i32);
        }
        Some(result)
    }

    pub fn to_expr(&self) -> Expr {
        if self.terms.is_empty() {
            return Expr::Number(BigRational::zero());
        }
        let mut items: Vec<(&Monomial, &BigRational)> = self.terms.iter().collect();
        items.sort_by(|left, right| {
            right
                .0
                .total_degree()
                .cmp(&left.0.total_degree())
                .then_with(|| left.0.exponents.cmp(&right.0.exponents))
        });
        let mut accumulator: Option<Expr> = None;
        for (monomial, coefficient) in items {
            let negative = coefficient.is_negative();
            let magnitude = if negative {
                -coefficient.clone()
            } else {
                coefficient.clone()
            };
            let term = if monomial.is_constant() {
                Expr::Number(magnitude)
            } else if magnitude == BigRational::one() {
                monomial.to_expr()
            } else {
                Expr::Mul(vec![Expr::Number(magnitude), monomial.to_expr()])
            };
            accumulator = match accumulator {
                None => Some(if negative {
                    Expr::Neg(Box::new(term))
                } else {
                    term
                }),
                Some(current) => Some(if negative {
                    Expr::Sub(Box::new(current), vec![term])
                } else {
                    Expr::Add(vec![current, term])
                }),
            };
        }
        accumulator.unwrap_or_else(|| Expr::Number(BigRational::zero()))
    }

    pub fn format_equation(&self, variable: &str) -> String {
        format!("{} = 0", self.to_expr())
    }
}

pub fn integer_value(expr: &Expr) -> Option<i32> {
    constant_rational(expr)
        .filter(|value| value.is_integer())
        .and_then(|value| value.to_integer().to_i32())
}

pub fn constant_rational(expr: &Expr) -> Option<BigRational> {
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
            let mut product = BigRational::one();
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
        Expr::Pow(base, exponent) => {
            let base_value = constant_rational(base)?;
            let exponent_value = constant_rational(exponent)?;
            if !exponent_value.is_integer() {
                return None;
            }
            let power = exponent_value.to_integer().to_i32()?;
            if power >= 0 {
                Some(base_value.pow(power))
            } else if base_value.is_zero() {
                None
            } else {
                let positive_power = power.checked_neg()?;
                Some(BigRational::one() / base_value.pow(positive_power))
            }
        }
        _ => None,
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct RationalFunction {
    pub numerator: Polynomial,
    pub denominator: Polynomial,
}

impl RationalFunction {
    pub fn new(numerator: Polynomial, denominator: Polynomial) -> Result<Self, SymbolicError> {
        if denominator.is_zero() {
            return Err(SymbolicError::DivisionByZero("rational function".into()));
        }
        let mut function = Self {
            numerator,
            denominator,
        };
        function.normalize_constant_denominator();
        Ok(function)
    }

    pub fn zero() -> Self {
        Self {
            numerator: Polynomial::zero(),
            denominator: Polynomial::one(),
        }
    }

    pub fn one() -> Self {
        Self {
            numerator: Polynomial::one(),
            denominator: Polynomial::one(),
        }
    }

    fn normalize_constant_denominator(&mut self) {
        if let Some(constant) = self.denominator.constant_value() {
            if !constant.is_zero() {
                self.numerator = self.numerator.scale(&(BigRational::one() / constant));
                self.denominator = Polynomial::one();
            }
        }
    }

    pub fn from_expr(expr: &Expr) -> Result<Self, SymbolicError> {
        match expr {
            Expr::Add(terms) => {
                let mut result = RationalFunction::zero();
                for term in terms {
                    result = result.add(&RationalFunction::from_expr(term)?)?;
                }
                Ok(result)
            }
            Expr::Sub(left, terms) => {
                let mut result = RationalFunction::from_expr(left)?;
                for term in terms {
                    result = result.sub(&RationalFunction::from_expr(term)?)?;
                }
                Ok(result)
            }
            Expr::Mul(factors) => {
                let mut result = RationalFunction::one();
                for factor in factors {
                    result = result.mul(&RationalFunction::from_expr(factor)?)?;
                }
                Ok(result)
            }
            Expr::Neg(inner) => {
                let inner = RationalFunction::from_expr(inner)?;
                Ok(RationalFunction {
                    numerator: inner.numerator.neg(),
                    denominator: inner.denominator,
                })
            }
            Expr::Div(left, right) => {
                let left = RationalFunction::from_expr(left)?;
                let right = RationalFunction::from_expr(right)?;
                left.div(&right)
            }
            Expr::Pow(base, exponent) => {
                let power = integer_value(exponent).ok_or_else(|| {
                    SymbolicError::NotPolynomial("non-integer exponent".into())
                })?;
                let base = RationalFunction::from_expr(base)?;
                base.pow(power)
            }
            Expr::Number(_) | Expr::Symbol(_) => {
                let numerator = Polynomial::from_expr(expr)?;
                Ok(RationalFunction {
                    numerator,
                    denominator: Polynomial::one(),
                })
            }
            Expr::Sqrt(_)
            | Expr::Root(_, _)
            | Expr::Abs(_)
            | Expr::Min(_)
            | Expr::Max(_)
            | Expr::Func(_, _) => Err(SymbolicError::NotPolynomial(format!(
                "expression '{expr}' is not a rational function"
            ))),
        }
    }

    pub fn add(&self, other: &RationalFunction) -> Result<RationalFunction, SymbolicError> {
        let numerator = self
            .numerator
            .mul(&other.denominator)
            .add(&other.numerator.mul(&self.denominator));
        let denominator = self.denominator.mul(&other.denominator);
        RationalFunction::new(numerator, denominator)
    }

    pub fn sub(&self, other: &RationalFunction) -> Result<RationalFunction, SymbolicError> {
        let numerator = self
            .numerator
            .mul(&other.denominator)
            .sub(&other.numerator.mul(&self.denominator));
        let denominator = self.denominator.mul(&other.denominator);
        RationalFunction::new(numerator, denominator)
    }

    pub fn mul(&self, other: &RationalFunction) -> Result<RationalFunction, SymbolicError> {
        RationalFunction::new(
            self.numerator.mul(&other.numerator),
            self.denominator.mul(&other.denominator),
        )
    }

    pub fn div(&self, other: &RationalFunction) -> Result<RationalFunction, SymbolicError> {
        if other.numerator.is_zero() {
            return Err(SymbolicError::DivisionByZero("rational function".into()));
        }
        RationalFunction::new(
            self.numerator.mul(&other.denominator),
            self.denominator.mul(&other.numerator),
        )
    }

    pub fn pow(&self, exponent: i32) -> Result<RationalFunction, SymbolicError> {
        if exponent == 0 {
            return Ok(RationalFunction::one());
        }
        if exponent > 0 {
            RationalFunction::new(
                self.numerator.pow(exponent as u32),
                self.denominator.pow(exponent as u32),
            )
        } else {
            if self.numerator.is_zero() {
                return Err(SymbolicError::DivisionByZero(
                    "negative power of zero".into(),
                ));
            }
            RationalFunction::new(
                self.denominator.pow((-exponent) as u32),
                self.numerator.pow((-exponent) as u32),
            )
        }
    }
}

pub fn rational_sqrt(value: &BigRational) -> Option<BigRational> {
    if value.is_negative() {
        return None;
    }
    lumen_units::rational_nth_root(value, 2)
}

pub fn format_rational_value(value: &BigRational) -> String {
    if value.is_integer() {
        value.to_integer().to_string()
    } else {
        format!("({}/{})", value.numer(), value.denom())
    }
}

pub fn inequality_op_for_polynomial(op: IneqOp) -> Option<IneqOp> {
    match op {
        IneqOp::Less | IneqOp::LessOrEqual | IneqOp::Greater | IneqOp::GreaterOrEqual => Some(op),
        IneqOp::NotEqual => None,
    }
}
