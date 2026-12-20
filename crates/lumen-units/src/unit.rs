use std::fmt;

use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::{One, Pow, Signed, ToPrimitive, Zero};

use crate::dimension::Dimension;
use crate::error::UnitError;

#[derive(Clone, Debug, PartialEq)]
pub enum Scale {
    Exact(BigRational),
    Approx(f64),
}

impl Scale {
    pub fn one() -> Self {
        Scale::Exact(BigRational::one())
    }

    pub fn zero() -> Self {
        Scale::Exact(BigRational::zero())
    }

    pub fn rational(value: BigRational) -> Self {
        Scale::Exact(value)
    }

    pub fn approximate(value: f64) -> Self {
        Scale::Approx(value)
    }

    pub fn to_f64(&self) -> f64 {
        match self {
            Scale::Exact(value) => {
                use num_traits::ToPrimitive;
                value.to_f64().unwrap_or(f64::NAN)
            }
            Scale::Approx(value) => *value,
        }
    }

    pub fn as_exact(&self) -> Option<&BigRational> {
        match self {
            Scale::Exact(value) => Some(value),
            Scale::Approx(_) => None,
        }
    }

    pub fn is_zero(&self) -> bool {
        match self {
            Scale::Exact(value) => value.is_zero(),
            Scale::Approx(value) => *value == 0.0,
        }
    }

    pub fn multiply(&self, other: &Self) -> Self {
        match (self, other) {
            (Scale::Exact(left), Scale::Exact(right)) => Scale::Exact(left * right),
            _ => Scale::Approx(self.to_f64() * other.to_f64()),
        }
    }

    pub fn divide(&self, other: &Self) -> Result<Self, UnitError> {
        if other.is_zero() {
            return Err(UnitError::DivisionByZero);
        }
        match (self, other) {
            (Scale::Exact(left), Scale::Exact(right)) => {
                Ok(Scale::Exact(left / right))
            }
            _ => Ok(Scale::Approx(self.to_f64() / other.to_f64())),
        }
    }

    pub fn add(&self, other: &Self) -> Self {
        match (self, other) {
            (Scale::Exact(left), Scale::Exact(right)) => Scale::Exact(left + right),
            _ => Scale::Approx(self.to_f64() + other.to_f64()),
        }
    }

    pub fn subtract(&self, other: &Self) -> Self {
        match (self, other) {
            (Scale::Exact(left), Scale::Exact(right)) => Scale::Exact(left - right),
            _ => Scale::Approx(self.to_f64() - other.to_f64()),
        }
    }

    pub fn negate(&self) -> Self {
        match self {
            Scale::Exact(value) => Scale::Exact(-value),
            Scale::Approx(value) => Scale::Approx(-*value),
        }
    }

    pub fn pow(&self, exponent: i32) -> Result<Self, UnitError> {
        if exponent == 0 {
            return Ok(Scale::one());
        }
        match self {
            Scale::Exact(value) => {
                if exponent < 0 && value.is_zero() {
                    return Err(UnitError::DivisionByZero);
                }
                if exponent >= 0 {
                    Ok(Scale::Exact(value.pow(exponent)))
                } else {
                    let positive_exponent = exponent
                        .checked_neg()
                        .ok_or(UnitError::ExponentOverflow)?;
                    let positive = value.pow(positive_exponent);
                    Ok(Scale::Exact(BigRational::one() / positive))
                }
            }
            Scale::Approx(value) => Ok(Scale::Approx(value.powi(exponent))),
        }
    }
}

impl fmt::Display for Scale {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Scale::Exact(value) => write!(f, "{value}"),
            Scale::Approx(value) => write!(f, "{value}"),
        }
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct Unit {
    pub symbol: String,
    pub dimension: Dimension,
    pub scale: Scale,
    pub offset: Scale,
    pub affine: bool,
    pub prefixable: bool,
}

impl Unit {
    pub fn linear(symbol: impl Into<String>, dimension: Dimension, scale: Scale) -> Self {
        Self {
            symbol: symbol.into(),
            dimension,
            scale,
            offset: Scale::zero(),
            affine: false,
            prefixable: false,
        }
    }

    pub fn dimensionless() -> Self {
        Self::linear("1", Dimension::dimensionless(), Scale::one())
    }

    pub fn affine(
        symbol: impl Into<String>,
        dimension: Dimension,
        scale: Scale,
        offset: Scale,
    ) -> Self {
        Self {
            symbol: symbol.into(),
            dimension,
            scale,
            offset,
            affine: true,
            prefixable: false,
        }
    }

    pub fn is_affine(&self) -> bool {
        self.affine
    }

    pub fn is_dimensionless(&self) -> bool {
        self.dimension.is_dimensionless() && self.scale_is_one()
    }

    fn scale_is_one(&self) -> bool {
        match &self.scale {
            Scale::Exact(value) => *value == BigRational::one(),
            Scale::Approx(value) => *value == 1.0,
        }
    }

    pub fn to_si_f64(&self, value: f64) -> f64 {
        let scaled = value * self.scale.to_f64();
        if self.affine {
            scaled + self.offset.to_f64()
        } else {
            scaled
        }
    }

    pub fn from_si_f64(&self, base_value: f64) -> f64 {
        let shifted = if self.affine {
            base_value - self.offset.to_f64()
        } else {
            base_value
        };
        shifted / self.scale.to_f64()
    }

    pub fn convert_f64(&self, value: f64, target: &Unit) -> Result<f64, UnitError> {
        self.check_compatible(target)?;
        if !self.affine && !target.affine {
            return Ok(value * self.scale.to_f64() / target.scale.to_f64());
        }
        Ok(target.from_si_f64(self.to_si_f64(value)))
    }

    pub fn convert_exact(
        &self,
        value: &BigRational,
        target: &Unit,
    ) -> Result<BigRational, UnitError> {
        self.check_compatible(target)?;
        let (self_scale, self_offset) = self.exact_parts()?;
        let (target_scale, target_offset) = target.exact_parts()?;
        let base = if self.affine {
            value * self_scale + self_offset
        } else {
            value * self_scale
        };
        let shifted = if target.affine {
            base - target_offset
        } else {
            base
        };
        Ok(shifted / target_scale)
    }

    fn exact_parts(&self) -> Result<(BigRational, BigRational), UnitError> {
        let scale = self
            .scale
            .as_exact()
            .cloned()
            .ok_or(UnitError::NonExactConversion)?;
        let offset = self
            .offset
            .as_exact()
            .cloned()
            .ok_or(UnitError::NonExactConversion)?;
        Ok((scale, offset))
    }

    pub fn check_compatible(&self, other: &Unit) -> Result<(), UnitError> {
        if self.dimension != other.dimension {
            return Err(UnitError::IncompatibleDimensions {
                from: self.dimension.to_string(),
                to: other.dimension.to_string(),
            });
        }
        Ok(())
    }

    fn reject_affine_compound(&self) -> Result<(), UnitError> {
        if self.affine {
            return Err(UnitError::AffineInCompound(self.symbol.clone()));
        }
        Ok(())
    }

    pub fn multiply(&self, other: &Unit) -> Result<Unit, UnitError> {
        self.reject_affine_compound()?;
        other.reject_affine_compound()?;
        Ok(Unit {
            symbol: format_unit_product(&self.symbol, &other.symbol, false),
            dimension: self.dimension.multiply(&other.dimension)?,
            scale: self.scale.multiply(&other.scale),
            offset: Scale::zero(),
            affine: false,
            prefixable: false,
        })
    }

    pub fn divide(&self, other: &Unit) -> Result<Unit, UnitError> {
        self.reject_affine_compound()?;
        other.reject_affine_compound()?;
        Ok(Unit {
            symbol: format_unit_product(&self.symbol, &other.symbol, true),
            dimension: self.dimension.divide(&other.dimension)?,
            scale: self.scale.divide(&other.scale)?,
            offset: Scale::zero(),
            affine: false,
            prefixable: false,
        })
    }

    pub fn pow(&self, exponent: i32) -> Result<Unit, UnitError> {
        if exponent == 1 {
            return Ok(self.clone());
        }
        self.reject_affine_compound()?;
        if exponent == 0 {
            return Ok(Unit::dimensionless());
        }
        let symbol = if exponent == 1 {
            self.symbol.clone()
        } else {
            format!("{}^{}", self.symbol, exponent)
        };
        Ok(Unit {
            symbol,
            dimension: self.dimension.pow(exponent)?,
            scale: self.scale.pow(exponent)?,
            offset: Scale::zero(),
            affine: false,
            prefixable: false,
        })
    }

    pub fn root(&self, degree: u32) -> Result<Unit, UnitError> {
        if degree == 0 {
            return Err(UnitError::InvalidExpression(
                "root degree must be positive".into(),
            ));
        }
        if degree == 1 {
            return Ok(self.clone());
        }
        self.reject_affine_compound()?;
        let i_degree = i32::try_from(degree).map_err(|_| UnitError::ExponentOverflow)?;
        let mut exponents = *self.dimension.exponents();
        for exponent in exponents.iter_mut() {
            if *exponent % i_degree != 0 {
                return Err(UnitError::InvalidExpression(format!(
                    "dimension '{}' is not divisible by {degree}",
                    self.dimension
                )));
            }
            *exponent /= i_degree;
        }
        let scale = match &self.scale {
            Scale::Exact(value) => {
                if value.is_negative() {
                    return Err(UnitError::InvalidExpression(
                        "negative unit scale cannot be rooted".into(),
                    ));
                }
                match rational_nth_root(value, degree) {
                    Some(root) => Scale::Exact(root),
                    None => Scale::Approx(value.to_f64().unwrap_or(f64::NAN).powf(1.0 / degree as f64)),
                }
            }
            Scale::Approx(value) => {
                if *value < 0.0 {
                    return Err(UnitError::InvalidExpression(
                        "negative unit scale cannot be rooted".into(),
                    ));
                }
                Scale::Approx(value.powf(1.0 / degree as f64))
            }
        };
        let symbol = if degree == 2 {
            format!("sqrt({})", self.symbol)
        } else {
            format!("root({},{})", self.symbol, degree)
        };
        Ok(Unit {
            symbol,
            dimension: Dimension::from_exponents(exponents),
            scale,
            offset: Scale::zero(),
            affine: false,
            prefixable: false,
        })
    }

    pub fn format_f64(&self, value: f64, decimals: usize) -> String {
        let precision = decimals.min(12);
        let rendered = format!("{:.*}", precision, value);
        let trimmed = if rendered.contains('.') {
            rendered
                .trim_end_matches('0')
                .trim_end_matches('.')
                .to_string()
        } else {
            rendered
        };
        if self.symbol == "1" || self.symbol.is_empty() {
            trimmed
        } else {
            format!("{trimmed} {}", self.symbol)
        }
    }
}

pub fn rational_nth_root(value: &BigRational, degree: u32) -> Option<BigRational> {
    if value.is_zero() {
        return Some(BigRational::zero());
    }
    if value.is_negative() {
        return None;
    }
    let numerator = integer_nth_root(value.numer(), degree)?;
    let denominator = integer_nth_root(value.denom(), degree)?;
    Some(BigRational::new(numerator, denominator))
}

fn integer_nth_root(value: &BigInt, degree: u32) -> Option<BigInt> {
    if value.is_zero() || value.is_one() {
        return Some(value.clone());
    }
    if value.is_negative() {
        return None;
    }
    let mut low = BigInt::one();
    let mut high = value.clone();
    while low <= high {
        let middle = (&low + &high) >> 1usize;
        let powered = middle.clone().pow(degree);
        if powered == *value {
            return Some(middle);
        }
        if powered < *value {
            low = middle + BigInt::one();
        } else if middle.is_zero() {
            break;
        } else {
            high = middle - BigInt::one();
        }
    }
    None
}

fn format_unit_product(left: &str, right: &str, division: bool) -> String {
    let left = if left.is_empty() { "1" } else { left };
    let right = if right.is_empty() { "1" } else { right };
    if division {
        if right.contains('*') || right.contains('/') {
            format!("{left}/({right})")
        } else {
            format!("{left}/{right}")
        }
    } else {
        format!("{left}*{right}")
    }
}

pub fn rational(numerator: i64, denominator: i64) -> Scale {
    Scale::Exact(BigRational::new(BigInt::from(numerator), BigInt::from(denominator)))
}
