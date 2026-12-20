use std::fmt;

use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::{One, Pow, Signed, ToPrimitive, Zero};
use serde::de::Error as DeError;
use serde::{Deserialize, Deserializer, Serialize, Serializer};
use serde_json::{json, Value as JsonValue};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct FloatValue {
    pub value: f64,
    #[serde(default = "default_tolerance")]
    pub abs_tol: f64,
    #[serde(default = "default_tolerance")]
    pub rel_tol: f64,
}

fn default_tolerance() -> f64 {
    1e-9
}

impl FloatValue {
    pub fn new(value: f64) -> Self {
        Self {
            value,
            abs_tol: default_tolerance(),
            rel_tol: default_tolerance(),
        }
    }

    pub fn with_tolerances(value: f64, abs_tol: f64, rel_tol: f64) -> Self {
        Self {
            value,
            abs_tol,
            rel_tol,
        }
    }

    pub fn from_rational(value: &BigRational) -> Result<Self, String> {
        let value = rational_to_f64(value)?;
        Ok(Self::new(value))
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct DomainValue {
    pub domain: String,
    pub kind: String,
    #[serde(default)]
    pub payload: JsonValue,
}

impl DomainValue {
    pub fn new(
        domain: impl Into<String>,
        kind: impl Into<String>,
        payload: JsonValue,
    ) -> Self {
        Self {
            domain: domain.into(),
            kind: kind.into(),
            payload,
        }
    }
}

#[derive(Clone, Debug, PartialEq)]
pub enum Value {
    Rational(BigRational),
    Float(FloatValue),
    Symbolic(String),
    Bool(bool),
    Text(String),
    Vector(Vec<Value>),
    Domain(DomainValue),
}

impl Value {
    pub fn integer(value: i64) -> Self {
        Value::Rational(BigRational::from_integer(BigInt::from(value)))
    }

    pub fn rational(numerator: i64, denominator: i64) -> Self {
        Value::Rational(BigRational::new(
            BigInt::from(numerator),
            BigInt::from(denominator),
        ))
    }

    pub fn zero() -> Self {
        Value::Rational(BigRational::zero())
    }

    pub fn one() -> Self {
        Value::Rational(BigRational::one())
    }

    pub fn float(value: f64) -> Self {
        Value::Float(FloatValue::new(value))
    }

    pub fn symbolic(expression: impl Into<String>) -> Self {
        Value::Symbolic(expression.into())
    }

    pub fn as_rational(&self) -> Option<&BigRational> {
        match self {
            Value::Rational(value) => Some(value),
            _ => None,
        }
    }

    pub fn as_f64(&self) -> Option<f64> {
        match self {
            Value::Rational(value) => rational_to_f64(value).ok(),
            Value::Float(value) => Some(value.value),
            _ => None,
        }
    }

    pub fn from_json(raw: &JsonValue) -> Result<Self, String> {
        match raw {
            JsonValue::Null => Err("null is not a valid scalar value".into()),
            JsonValue::Bool(value) => Ok(Value::Bool(*value)),
            JsonValue::Number(number) => {
                if let Some(value) = number.as_i64() {
                    return Ok(Value::integer(value));
                }
                if let Some(value) = number.as_u64() {
                    return Ok(Value::Rational(BigRational::from_integer(BigInt::from(value))));
                }
                let text = number.to_string();
                if let Some(value) = parse_rational(&text) {
                    Ok(Value::Rational(value))
                } else {
                    number
                        .as_f64()
                        .map(Value::float)
                        .ok_or_else(|| format!("unsupported number {text}"))
                }
            }
            JsonValue::String(text) => {
                if let Some(value) = parse_rational(text) {
                    Ok(Value::Rational(value))
                } else {
                    Ok(Value::Symbolic(text.clone()))
                }
            }
            JsonValue::Array(items) => {
                let mut values = Vec::with_capacity(items.len());
                for item in items {
                    values.push(Value::from_json(item)?);
                }
                Ok(Value::Vector(values))
            }
            JsonValue::Object(map) => {
                if let Some(float) = map.get("$float") {
                    let parsed: FloatValue = serde_json::from_value(float.clone())
                        .map_err(|error| format!("invalid $float value: {error}"))?;
                    return Ok(Value::Float(parsed));
                }
                if let Some(text) = map.get("$text") {
                    return text
                        .as_str()
                        .map(|value| Value::Text(value.to_string()))
                        .ok_or_else(|| "$text must be a string".into());
                }
                if let Some(symbolic) = map.get("$symbolic") {
                    return symbolic
                        .as_str()
                        .map(|value| Value::Symbolic(value.to_string()))
                        .ok_or_else(|| "$symbolic must be a string".into());
                }
                if let Some(domain) = map.get("$domain") {
                    let parsed: DomainValue = serde_json::from_value(domain.clone())
                        .map_err(|error| format!("invalid $domain value: {error}"))?;
                    return Ok(Value::Domain(parsed));
                }
                Err("unsupported value object".into())
            }
        }
    }

    pub fn to_json(&self) -> JsonValue {
        match self {
            Value::Rational(value) => {
                if value.is_integer() {
                    let integer = value.to_integer();
                    if let Some(small) = integer.to_i64() {
                        return json!(small);
                    }
                    if let Some(small) = integer.to_u64() {
                        return json!(small);
                    }
                }
                json!(value.to_string())
            }
            Value::Float(value) => json!({
                "$float": {
                    "value": value.value,
                    "abs_tol": value.abs_tol,
                    "rel_tol": value.rel_tol,
                }
            }),
            Value::Symbolic(expression) => {
                if parse_rational(expression).is_some() {
                    json!({ "$symbolic": expression })
                } else {
                    json!(expression)
                }
            }
            Value::Bool(value) => json!(value),
            Value::Text(value) => json!({ "$text": value }),
            Value::Vector(values) => JsonValue::Array(values.iter().map(Value::to_json).collect()),
            Value::Domain(domain) => json!({ "$domain": domain }),
        }
    }

    pub fn approx_eq(&self, other: &Value, abs_tol: f64, rel_tol: f64) -> bool {
        match (self, other) {
            (Value::Rational(left), Value::Rational(right)) => left == right,
            (Value::Bool(left), Value::Bool(right)) => left == right,
            (Value::Text(left), Value::Text(right)) => left == right,
            (Value::Symbolic(left), Value::Symbolic(right)) => left == right,
            (Value::Domain(left), Value::Domain(right)) => left == right,
            (Value::Vector(left), Value::Vector(right)) => {
                left.len() == right.len()
                    && left
                        .iter()
                        .zip(right.iter())
                        .all(|(a, b)| a.approx_eq(b, abs_tol, rel_tol))
            }
            _ => match (self.as_f64(), other.as_f64()) {
                (Some(left), Some(right)) => {
                    let a = match self {
                        Value::Float(value) => value.abs_tol.max(abs_tol),
                        _ => abs_tol,
                    };
                    let r = match self {
                        Value::Float(value) => value.rel_tol.max(rel_tol),
                        _ => rel_tol,
                    };
                    let diff = (left - right).abs();
                    let scale = left.abs().max(right.abs()).max(1.0);
                    diff <= a.max(r * scale)
                }
                _ => false,
            },
        }
    }

    pub fn is_zero(&self, abs_tol: f64, rel_tol: f64, scale: f64) -> bool {
        match self {
            Value::Rational(value) => value.is_zero(),
            Value::Float(value) => {
                let epsilon = value.abs_tol.max(abs_tol).max(
                    value.rel_tol.max(rel_tol) * scale.abs().max(1.0),
                );
                value.value.abs() <= epsilon
            }
            _ => false,
        }
    }

    pub fn to_display_string(&self) -> String {
        match self {
            Value::Rational(value) => value.to_string(),
            Value::Float(value) => {
                let rendered = format!("{}", value.value);
                rendered
            }
            Value::Symbolic(expression) => expression.clone(),
            Value::Bool(value) => value.to_string(),
            Value::Text(value) => value.clone(),
            Value::Vector(values) => {
                let items: Vec<String> = values.iter().map(Value::to_display_string).collect();
                format!("[{}]", items.join(", "))
            }
            Value::Domain(domain) => {
                format!("{}.{}({})", domain.domain, domain.kind, domain.payload)
            }
        }
    }
}

impl fmt::Display for Value {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.to_display_string())
    }
}

impl Serialize for Value {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        self.to_json().serialize(serializer)
    }
}

impl<'de> Deserialize<'de> for Value {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let raw = JsonValue::deserialize(deserializer)?;
        Value::from_json(&raw).map_err(D::Error::custom)
    }
}

pub fn rational_to_f64(value: &BigRational) -> Result<f64, String> {
    value
        .to_f64()
        .filter(|number| number.is_finite())
        .ok_or_else(|| format!("rational {value} cannot be represented as f64"))
}

pub fn parse_rational(input: &str) -> Option<BigRational> {
    let text = input.trim();
    if text.is_empty() {
        return None;
    }
    if let Some((numerator, denominator)) = text.split_once('/') {
        let numerator = numerator.trim().parse::<BigInt>().ok()?;
        let denominator = denominator.trim().parse::<BigInt>().ok()?;
        if denominator.is_zero() {
            return None;
        }
        return Some(BigRational::new(numerator, denominator));
    }
    let mut body = text;
    let mut negative = false;
    if let Some(rest) = body.strip_prefix('-') {
        negative = true;
        body = rest;
    } else if let Some(rest) = body.strip_prefix('+') {
        body = rest;
    }
    if body.is_empty() {
        return None;
    }
    let (mantissa, exponent) = match body.find(['e', 'E']) {
        Some(pos) => {
            let exponent = body[pos + 1..].parse::<i32>().ok()?;
            (&body[..pos], exponent)
        }
        None => (body, 0),
    };
    let (digits_text, fraction_len) = match mantissa.split_once('.') {
        Some((whole, fraction)) => {
            if fraction.contains('.') || (whole.is_empty() && fraction.is_empty()) {
                return None;
            }
            (format!("{whole}{fraction}"), fraction.len() as i32)
        }
        None => (mantissa.to_string(), 0),
    };
    if digits_text.is_empty() || !digits_text.chars().all(|ch| ch.is_ascii_digit()) {
        return None;
    }
    let mut digits = digits_text.parse::<BigInt>().ok()?;
    if negative {
        digits = -digits;
    }
    let scale = fraction_len - exponent;
    if scale >= 0 {
        let denominator = BigInt::from(10u32).pow(scale as u32);
        Some(BigRational::new(digits, denominator))
    } else {
        let factor = BigInt::from(10u32).pow((-scale) as u32);
        Some(BigRational::new(digits * factor, BigInt::one()))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_rational_strings() {
        assert_eq!(parse_rational("3/4"), Some(BigRational::new(3.into(), 4.into())));
        assert_eq!(parse_rational("1.25"), Some(BigRational::new(5.into(), 4.into())));
        assert_eq!(parse_rational("2e-2"), Some(BigRational::new(1.into(), 50.into())));
        assert!(parse_rational("1/0").is_none());
        assert!(parse_rational("x+1").is_none());
    }

    #[test]
    fn value_json_roundtrip() {
        let values = vec![
            Value::integer(42),
            Value::rational(3, 4),
            Value::float(1.25),
            Value::symbolic("sqrt(2)"),
            Value::Bool(true),
            Value::Text("hello".into()),
            Value::Vector(vec![Value::integer(1), Value::integer(2)]),
            Value::Domain(DomainValue::new("chemistry", "formula", json!({"text": "H2O"}))),
        ];
        for value in values {
            let json = serde_json::to_string(&value).unwrap();
            let back: Value = serde_json::from_str(&json).unwrap();
            assert_eq!(value, back, "json was {json}");
        }
    }
}
