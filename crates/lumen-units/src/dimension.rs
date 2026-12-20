use std::fmt;

use serde::{Deserialize, Deserializer, Serialize, Serializer};

use crate::error::UnitError;

pub const BASE_DIMENSIONS: [&str; 8] = [
    "length",
    "mass",
    "time",
    "current",
    "temperature",
    "amount",
    "luminous_intensity",
    "angle",
];

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Default)]
pub struct Dimension {
    exponents: [i32; 8],
}

impl Dimension {
    pub fn dimensionless() -> Self {
        Self::default()
    }

    pub fn base(name: &str) -> Result<Self, UnitError> {
        let mut dim = Self::dimensionless();
        let idx = BASE_DIMENSIONS
            .iter()
            .position(|candidate| *candidate == name)
            .ok_or_else(|| UnitError::Unknown(name.to_string()))?;
        dim.exponents[idx] = 1;
        Ok(dim)
    }

    pub fn from_name(name: &str) -> Result<Self, UnitError> {
        Self::parse(name)
    }

    pub fn from_exponents(exponents: [i32; 8]) -> Self {
        Self { exponents }
    }

    pub fn exponents(&self) -> &[i32; 8] {
        &self.exponents
    }

    pub fn is_dimensionless(&self) -> bool {
        self.exponents.iter().all(|e| *e == 0)
    }

    pub fn multiply(&self, other: &Self) -> Result<Self, UnitError> {
        let mut out = [0i32; 8];
        for (index, slot) in out.iter_mut().enumerate() {
            *slot = self.exponents[index]
                .checked_add(other.exponents[index])
                .ok_or(UnitError::ExponentOverflow)?;
        }
        Ok(Self { exponents: out })
    }

    pub fn divide(&self, other: &Self) -> Result<Self, UnitError> {
        let mut out = [0i32; 8];
        for (index, slot) in out.iter_mut().enumerate() {
            *slot = self.exponents[index]
                .checked_sub(other.exponents[index])
                .ok_or(UnitError::ExponentOverflow)?;
        }
        Ok(Self { exponents: out })
    }

    pub fn pow(&self, exponent: i32) -> Result<Self, UnitError> {
        let mut out = [0i32; 8];
        for (index, slot) in out.iter_mut().enumerate() {
            *slot = self.exponents[index]
                .checked_mul(exponent)
                .ok_or(UnitError::ExponentOverflow)?;
        }
        Ok(Self { exponents: out })
    }

    pub fn parse(input: &str) -> Result<Self, UnitError> {
        let tokens = tokenize(input)?;
        if tokens.is_empty() {
            return Err(UnitError::InvalidExpression("empty dimension".into()));
        }
        let mut parser = DimensionParser { tokens, pos: 0 };
        let dim = parser.parse_expression()?;
        if parser.pos != parser.tokens.len() {
            return Err(UnitError::InvalidExpression(format!(
                "unexpected token in dimension: {input}"
            )));
        }
        Ok(dim)
    }
}

impl fmt::Display for Dimension {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let mut numerator = Vec::new();
        let mut denominator = Vec::new();
        for (index, exponent) in self.exponents.iter().enumerate() {
            if *exponent == 0 {
                continue;
            }
            let name = BASE_DIMENSIONS[index];
            let target = if *exponent > 0 {
                &mut numerator
            } else {
                &mut denominator
            };
            let power = exponent.abs();
            if power == 1 {
                target.push(name.to_string());
            } else {
                target.push(format!("{name}^{power}"));
            }
        }
        if numerator.is_empty() && denominator.is_empty() {
            return write!(f, "1");
        }
        if numerator.is_empty() {
            write!(f, "1")?;
        } else {
            write!(f, "{}", numerator.join("*"))?;
        }
        if !denominator.is_empty() {
            if denominator.len() > 1 {
                write!(f, "/({})", denominator.join("*"))?;
            } else {
                write!(f, "/{}", denominator.join("*"))?;
            }
        }
        Ok(())
    }
}

impl Serialize for Dimension {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_str(&self.to_string())
    }
}

impl<'de> Deserialize<'de> for Dimension {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        let text = String::deserialize(deserializer)?;
        Dimension::parse(&text).map_err(serde::de::Error::custom)
    }
}

#[derive(Clone, Debug, PartialEq)]
enum DimToken {
    Ident(String),
    Number(i32),
    Star,
    Slash,
    Caret,
    LParen,
    RParen,
}

fn tokenize(input: &str) -> Result<Vec<DimToken>, UnitError> {
    let chars: Vec<char> = input.trim().chars().collect();
    let mut tokens = Vec::new();
    let mut index = 0;
    while index < chars.len() {
        let ch = chars[index];
        if ch.is_whitespace() {
            index += 1;
            continue;
        }
        match ch {
            '*' | '·' => {
                tokens.push(DimToken::Star);
                index += 1;
            }
            '/' => {
                tokens.push(DimToken::Slash);
                index += 1;
            }
            '^' => {
                tokens.push(DimToken::Caret);
                index += 1;
            }
            '(' => {
                tokens.push(DimToken::LParen);
                index += 1;
            }
            ')' => {
                tokens.push(DimToken::RParen);
                index += 1;
            }
            '-' | '+' | '0'..='9' => {
                let start = index;
                if ch == '-' || ch == '+' {
                    index += 1;
                }
                let digit_start = index;
                while index < chars.len() && chars[index].is_ascii_digit() {
                    index += 1;
                }
                if index == digit_start {
                    return Err(UnitError::InvalidExpression(format!(
                        "expected number at position {start}"
                    )));
                }
                let text: String = chars[start..index].iter().collect();
                let number = text
                    .parse::<i32>()
                    .map_err(|_| UnitError::InvalidExpression(format!("bad number {text}")))?;
                tokens.push(DimToken::Number(number));
            }
            _ if ch.is_alphabetic() || ch == '_' => {
                let start = index;
                while index < chars.len()
                    && (chars[index].is_alphanumeric() || chars[index] == '_')
                {
                    index += 1;
                }
                let text: String = chars[start..index].iter().collect();
                tokens.push(DimToken::Ident(text));
            }
            _ => {
                return Err(UnitError::InvalidExpression(format!(
                    "unexpected character '{ch}' in dimension"
                )))
            }
        }
    }
    Ok(tokens)
}

struct DimensionParser {
    tokens: Vec<DimToken>,
    pos: usize,
}

impl DimensionParser {
    fn peek(&self) -> Option<&DimToken> {
        self.tokens.get(self.pos)
    }

    fn next(&mut self) -> Option<DimToken> {
        let token = self.tokens.get(self.pos).cloned();
        if token.is_some() {
            self.pos += 1;
        }
        token
    }

    fn parse_expression(&mut self) -> Result<Dimension, UnitError> {
        let mut value = self.parse_term()?;
        loop {
            match self.peek() {
                Some(DimToken::Star) => {
                    self.next();
                    let rhs = self.parse_term()?;
                    value = value.multiply(&rhs)?;
                }
                Some(DimToken::Slash) => {
                    self.next();
                    let rhs = self.parse_term()?;
                    value = value.divide(&rhs)?;
                }
                _ => break,
            }
        }
        Ok(value)
    }

    fn parse_term(&mut self) -> Result<Dimension, UnitError> {
        let base = self.parse_atom()?;
        if matches!(self.peek(), Some(DimToken::Caret)) {
            self.next();
            let exponent = match self.next() {
                Some(DimToken::Number(value)) => value,
                _ => {
                    return Err(UnitError::InvalidExpression(
                        "expected integer exponent after '^'".into(),
                    ))
                }
            };
            base.pow(exponent)
        } else {
            Ok(base)
        }
    }

    fn parse_atom(&mut self) -> Result<Dimension, UnitError> {
        match self.next() {
            Some(DimToken::Ident(name)) => dimension_name(&name),
            Some(DimToken::Number(1)) => Ok(Dimension::dimensionless()),
            Some(DimToken::Number(value)) => Err(UnitError::InvalidExpression(format!(
                "unsupported numeric dimension factor {value}"
            ))),
            Some(DimToken::LParen) => {
                let inner = self.parse_expression()?;
                match self.next() {
                    Some(DimToken::RParen) => Ok(inner),
                    _ => Err(UnitError::InvalidExpression("missing ')'".into())),
                }
            }
            Some(other) => Err(UnitError::InvalidExpression(format!(
                "unexpected token {other:?}"
            ))),
            None => Err(UnitError::InvalidExpression("unexpected end of dimension".into())),
        }
    }
}

fn dimension_name(name: &str) -> Result<Dimension, UnitError> {
    if name == "dimensionless" || name == "none" || name == "1" {
        return Ok(Dimension::dimensionless());
    }
    if let Ok(base) = Dimension::base(name) {
        return Ok(base);
    }
    let dimension = match name {
        "area" | "area_planimetry" => "length^2",
        "volume" | "volume_stereometry" => "length^3",
        "velocity" | "speed" => "length/time",
        "acceleration" => "length/time^2",
        "force" => "mass*length/time^2",
        "energy" | "work" => "mass*length^2/time^2",
        "power" => "mass*length^2/time^3",
        "pressure" => "mass/(length*time^2)",
        "frequency" => "1/time",
        "charge" => "current*time",
        "voltage" => "mass*length^2/(time^3*current)",
        "resistance" => "mass*length^2/(time^3*current^2)",
        "angle_rad" => "angle",
        _ => return Err(UnitError::Unknown(name.to_string())),
    };
    Dimension::parse(dimension)
}
