use std::collections::HashMap;
use std::f64::consts::PI;

use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::{One, Pow, Signed, ToPrimitive, Zero};

use crate::dimension::Dimension;
use crate::error::UnitError;
use crate::unit::{Scale, Unit};

#[derive(Clone, Debug, Default)]
pub struct UnitRegistry {
    units: HashMap<String, Unit>,
    prefixes: Vec<(String, BigRational)>,
}

impl UnitRegistry {
    pub fn si() -> Self {
        let mut registry = Self {
            units: HashMap::new(),
            prefixes: prefix_table(),
        };

        let length = Dimension::base("length").expect("base dimension");
        let mass = Dimension::base("mass").expect("base dimension");
        let time = Dimension::base("time").expect("base dimension");
        let current = Dimension::base("current").expect("base dimension");
        let temperature = Dimension::base("temperature").expect("base dimension");
        let amount = Dimension::base("amount").expect("base dimension");
        let luminous = Dimension::base("luminous_intensity").expect("base dimension");
        let angle = Dimension::base("angle").expect("base dimension");

        registry.register(
            &["m", "meter", "meters", "metre", "metres"],
            Unit {
                symbol: "m".into(),
                dimension: length,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["g", "gram", "grams"],
            Unit {
                symbol: "g".into(),
                dimension: mass,
                scale: exact_ratio(1, 1000),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["s", "sec", "second", "seconds"],
            Unit {
                symbol: "s".into(),
                dimension: time,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["A", "ampere", "amperes", "amp", "amps"],
            Unit {
                symbol: "A".into(),
                dimension: current,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["K", "kelvin", "kelvins"],
            Unit {
                symbol: "K".into(),
                dimension: temperature,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["mol", "mole", "moles"],
            Unit {
                symbol: "mol".into(),
                dimension: amount,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["cd", "candela", "candelas"],
            Unit {
                symbol: "cd".into(),
                dimension: luminous,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["rad", "radian", "radians"],
            Unit {
                symbol: "rad".into(),
                dimension: angle,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["deg", "degree", "degrees", "°"],
            Unit {
                symbol: "deg".into(),
                dimension: angle,
                scale: Scale::Approx(PI / 180.0),
                offset: Scale::zero(),
                affine: false,
                prefixable: false,
            },
        );

        let frequency = Dimension::parse("1/time").expect("dimension");
        let force = Dimension::parse("mass*length/time^2").expect("dimension");
        let pressure = Dimension::parse("mass/(length*time^2)").expect("dimension");
        let energy = Dimension::parse("mass*length^2/time^2").expect("dimension");
        let power = Dimension::parse("mass*length^2/time^3").expect("dimension");
        let charge = Dimension::parse("current*time").expect("dimension");
        let voltage = Dimension::parse("mass*length^2/(time^3*current)").expect("dimension");
        let resistance =
            Dimension::parse("mass*length^2/(time^3*current^2)").expect("dimension");
        let volume = Dimension::parse("length^3").expect("dimension");

        registry.register(
            &["Hz", "hertz"],
            Unit::linear("Hz", frequency, Scale::one()),
        );
        registry.register(
            &["N", "newton", "newtons"],
            Unit::linear("N", force, Scale::one()),
        );
        registry.register(
            &["Pa", "pascal", "pascals"],
            Unit::linear("Pa", pressure, Scale::one()),
        );
        registry.register(
            &["J", "joule", "joules"],
            Unit::linear("J", energy, Scale::one()),
        );
        registry.register(
            &["W", "watt", "watts"],
            Unit::linear("W", power, Scale::one()),
        );
        registry.register(
            &["C", "coulomb", "coulombs"],
            Unit::linear("C", charge, Scale::one()),
        );
        registry.register(
            &["V", "volt", "volts"],
            Unit::linear("V", voltage, Scale::one()),
        );
        registry.register(
            &["Ω", "ohm", "ohms"],
            Unit::linear("Ω", resistance, Scale::one()),
        );
        let magnetic_flux_density =
            Dimension::parse("mass/(time^2*current)").expect("dimension");
        let magnetic_flux =
            Dimension::parse("mass*length^2/(time^2*current)").expect("dimension");
        let inductance =
            Dimension::parse("mass*length^2/(time^2*current^2)").expect("dimension");
        registry.register(
            &["T", "tesla", "teslas"],
            Unit {
                symbol: "T".into(),
                dimension: magnetic_flux_density,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["Wb", "weber", "webers"],
            Unit {
                symbol: "Wb".into(),
                dimension: magnetic_flux,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["H", "henry", "henries"],
            Unit {
                symbol: "H".into(),
                dimension: inductance,
                scale: Scale::one(),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["eV", "electronvolt", "electronvolts"],
            Unit {
                symbol: "eV".into(),
                dimension: energy,
                scale: Scale::Approx(1.602176634e-19),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register(
            &["u", "amu", "dalton", "Da"],
            Unit {
                symbol: "u".into(),
                dimension: mass,
                scale: Scale::Approx(1.66053906660e-27),
                offset: Scale::zero(),
                affine: false,
                prefixable: false,
            },
        );
        registry.register(
            &["L", "l", "liter", "liters", "litre", "litres"],
            Unit {
                symbol: "L".into(),
                dimension: volume,
                scale: exact_ratio(1, 1000),
                offset: Scale::zero(),
                affine: false,
                prefixable: true,
            },
        );
        registry.register_alias("mL", "ml");
        registry.register(
            &["min", "minute", "minutes"],
            Unit::linear("min", time, exact_ratio(60, 1)),
        );
        registry.register(
            &["h", "hr", "hour", "hours"],
            Unit::linear("h", time, exact_ratio(3600, 1)),
        );
        registry.register(
            &["d", "day", "days"],
            Unit::linear("d", time, exact_ratio(86400, 1)),
        );
        registry.register(
            &["°C", "degC", "celsius", "Celsius"],
            Unit::affine(
                "°C",
                temperature,
                Scale::one(),
                Scale::Exact(exact_big_ratio(5463, 20)),
            ),
        );
        registry.register(
            &["°F", "degF", "fahrenheit", "Fahrenheit"],
            Unit::affine(
                "°F",
                temperature,
                Scale::Exact(exact_big_ratio(5, 9)),
                Scale::Exact(exact_big_ratio(45967, 180)),
            ),
        );
        registry.register(
            &["%", "percent"],
            Unit::linear(
                "%",
                Dimension::dimensionless(),
                Scale::Exact(exact_big_ratio(1, 100)),
            ),
        );

        registry.register_alias("kilometer", "km");
        registry.register_alias("centimeter", "cm");
        registry.register_alias("millimeter", "mm");
        registry.register_alias("kilogram", "kg");
        registry.register_alias("gram_kg", "kg");

        registry
    }

    fn register(&mut self, names: &[&str], unit: Unit) {
        for name in names {
            self.units.insert((*name).to_string(), unit.clone());
        }
    }

    fn register_alias(&mut self, alias: &str, target: &str) {
        if let Some(unit) = self.units.get(target).cloned() {
            self.units.insert(alias.to_string(), unit);
        }
    }

    pub fn lookup(&self, symbol: &str) -> Option<&Unit> {
        self.units.get(symbol)
    }

    pub fn resolve(&self, symbol: &str) -> Result<Unit, UnitError> {
        if let Some(unit) = self.units.get(symbol) {
            return Ok(unit.clone());
        }
        let mut candidates: Vec<&(String, BigRational)> = self
            .prefixes
            .iter()
            .filter(|(prefix, _)| symbol.starts_with(prefix.as_str()))
            .collect();
        candidates.sort_by(|left, right| right.0.len().cmp(&left.0.len()));
        for (prefix, prefix_scale) in candidates {
            let remainder = &symbol[prefix.len()..];
            if remainder.is_empty() {
                continue;
            }
            if let Some(base) = self.units.get(remainder) {
                if base.prefixable && !base.affine {
                    return Ok(Unit {
                        symbol: symbol.to_string(),
                        dimension: base.dimension,
                        scale: Scale::Exact(prefix_scale.clone()).multiply(&base.scale),
                        offset: Scale::zero(),
                        affine: false,
                        prefixable: false,
                    });
                }
            }
        }
        Err(UnitError::Unknown(symbol.to_string()))
    }

    pub fn resolve_dimension(&self, input: &str) -> Result<Dimension, UnitError> {
        Dimension::parse(input)
    }

    pub fn parse(&self, input: &str) -> Result<Unit, UnitError> {
        let tokens = lex_unit(input)?;
        if tokens.is_empty() {
            return Err(UnitError::InvalidExpression("empty unit".into()));
        }
        let mut parser = UnitParser {
            tokens,
            pos: 0,
            registry: self,
        };
        let unit = parser.parse_expression()?;
        if parser.pos != parser.tokens.len() {
            return Err(UnitError::InvalidExpression(format!(
                "unexpected trailing token in unit: {input}"
            )));
        }
        Ok(unit)
    }
}

fn exact_big_ratio(numerator: i64, denominator: i64) -> BigRational {
    BigRational::new(BigInt::from(numerator), BigInt::from(denominator))
}

fn exact_ratio(numerator: i64, denominator: i64) -> Scale {
    Scale::Exact(exact_big_ratio(numerator, denominator))
}

fn power_of_ten(exponent: i32) -> BigRational {
    let magnitude = BigInt::from(10u32).pow(exponent.unsigned_abs());
    if exponent >= 0 {
        BigRational::from_integer(magnitude)
    } else {
        BigRational::new(BigInt::one(), magnitude)
    }
}

fn prefix_table() -> Vec<(String, BigRational)> {
    let symbols: [(&str, i32); 20] = [
        ("da", 1),
        ("Y", 24),
        ("Z", 21),
        ("E", 18),
        ("P", 15),
        ("T", 12),
        ("G", 9),
        ("M", 6),
        ("k", 3),
        ("h", 2),
        ("d", -1),
        ("c", -2),
        ("m", -3),
        ("u", -6),
        ("µ", -6),
        ("μ", -6),
        ("n", -9),
        ("p", -12),
        ("f", -15),
        ("a", -18),
    ];
    let mut table: Vec<(String, BigRational)> = symbols
        .iter()
        .map(|(prefix, exponent)| ((*prefix).to_string(), power_of_ten(*exponent)))
        .collect();
    let long: [(&str, i32); 20] = [
        ("yotta", 24),
        ("zetta", 21),
        ("exa", 18),
        ("peta", 15),
        ("tera", 12),
        ("giga", 9),
        ("mega", 6),
        ("kilo", 3),
        ("hecto", 2),
        ("deca", 1),
        ("deci", -1),
        ("centi", -2),
        ("milli", -3),
        ("micro", -6),
        ("nano", -9),
        ("pico", -12),
        ("femto", -15),
        ("atto", -18),
        ("zepto", -21),
        ("yocto", -24),
    ];
    table.extend(
        long.iter()
            .map(|(prefix, exponent)| ((*prefix).to_string(), power_of_ten(*exponent))),
    );
    table
}

#[derive(Clone, Debug, PartialEq)]
enum UnitToken {
    Ident(String),
    Number(BigRational),
    Star,
    Slash,
    Caret,
    LParen,
    RParen,
}

fn lex_unit(input: &str) -> Result<Vec<UnitToken>, UnitError> {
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
                tokens.push(UnitToken::Star);
                index += 1;
            }
            '/' => {
                tokens.push(UnitToken::Slash);
                index += 1;
            }
            '^' => {
                tokens.push(UnitToken::Caret);
                index += 1;
            }
            '(' => {
                tokens.push(UnitToken::LParen);
                index += 1;
            }
            ')' => {
                tokens.push(UnitToken::RParen);
                index += 1;
            }
            _ if ch.is_ascii_digit()
                || ((ch == '.' || ch == '-') && index + 1 < chars.len() && {
                    let next = chars[index + 1];
                    next.is_ascii_digit() || (ch == '-' && next == '.')
                }) =>
            {
                let start = index;
                if ch == '-' {
                    index += 1;
                }
                while index < chars.len() && chars[index].is_ascii_digit() {
                    index += 1;
                }
                if index < chars.len() && chars[index] == '.' {
                    index += 1;
                    while index < chars.len() && chars[index].is_ascii_digit() {
                        index += 1;
                    }
                }
                if index < chars.len() && (chars[index] == 'e' || chars[index] == 'E') {
                    let save = index;
                    index += 1;
                    if index < chars.len() && (chars[index] == '+' || chars[index] == '-') {
                        index += 1;
                    }
                    let exp_start = index;
                    while index < chars.len() && chars[index].is_ascii_digit() {
                        index += 1;
                    }
                    if index == exp_start {
                        index = save;
                    }
                }
                let text: String = chars[start..index].iter().collect();
                let value = parse_decimal_rational(&text).ok_or_else(|| {
                    UnitError::InvalidExpression(format!("bad numeric unit factor {text}"))
                })?;
                tokens.push(UnitToken::Number(value));
            }
            _ if ch.is_alphabetic() || matches!(ch, '_' | '°' | 'µ' | 'μ' | 'Ω' | '%') => {
                let start = index;
                while index < chars.len()
                    && (chars[index].is_alphanumeric()
                        || matches!(chars[index], '_' | '°' | 'µ' | 'μ' | 'Ω' | '%'))
                {
                    index += 1;
                }
                let text: String = chars[start..index].iter().collect();
                tokens.push(UnitToken::Ident(text));
            }
            _ => {
                return Err(UnitError::InvalidExpression(format!(
                    "unexpected character '{ch}' in unit"
                )))
            }
        }
    }
    Ok(tokens)
}

fn parse_decimal_rational(input: &str) -> Option<BigRational> {
    let mut text = input.trim();
    if text.is_empty() {
        return None;
    }
    let mut negative = false;
    if let Some(rest) = text.strip_prefix('-') {
        negative = true;
        text = rest;
    } else if let Some(rest) = text.strip_prefix('+') {
        text = rest;
    }
    let (mantissa, exponent) = match text.find(['e', 'E']) {
        Some(pos) => {
            let exp = text[pos + 1..].parse::<i32>().ok()?;
            (&text[..pos], exp)
        }
        None => (text, 0),
    };
    let (digits_part, frac_len) = match mantissa.find('.') {
        Some(pos) => {
            let after = &mantissa[pos + 1..];
            if after.contains('.') {
                return None;
            }
            (format!("{}{}", &mantissa[..pos], after), after.len() as i32)
        }
        None => (mantissa.to_string(), 0),
    };
    if digits_part.is_empty() || !digits_part.chars().all(|c| c.is_ascii_digit()) {
        return None;
    }
    let digits = digits_part.parse::<BigInt>().ok()?;
    let scale = frac_len - exponent;
    let mut numerator = digits;
    let denominator = if scale > 0 {
        BigInt::from(10u32).pow(scale as u32)
    } else {
        if scale < 0 {
            numerator *= BigInt::from(10u32).pow((-scale) as u32);
        }
        BigInt::one()
    };
    if negative {
        numerator = -numerator;
    }
    Some(BigRational::new(numerator, denominator))
}

struct UnitParser<'a> {
    tokens: Vec<UnitToken>,
    pos: usize,
    registry: &'a UnitRegistry,
}

impl<'a> UnitParser<'a> {
    fn peek(&self) -> Option<&UnitToken> {
        self.tokens.get(self.pos)
    }

    fn next(&mut self) -> Option<UnitToken> {
        let token = self.tokens.get(self.pos).cloned();
        if token.is_some() {
            self.pos += 1;
        }
        token
    }

    fn starts_atom(token: &UnitToken) -> bool {
        matches!(
            token,
            UnitToken::Ident(_) | UnitToken::Number(_) | UnitToken::LParen
        )
    }

    fn parse_expression(&mut self) -> Result<Unit, UnitError> {
        let mut value = self.parse_term()?;
        loop {
            match self.peek() {
                Some(UnitToken::Star) => {
                    self.next();
                    let rhs = self.parse_term()?;
                    value = value.multiply(&rhs)?;
                }
                Some(UnitToken::Slash) => {
                    self.next();
                    let rhs = self.parse_term()?;
                    value = value.divide(&rhs)?;
                }
                Some(token) if Self::starts_atom(token) => {
                    let rhs = self.parse_term()?;
                    value = value.multiply(&rhs)?;
                }
                _ => break,
            }
        }
        Ok(value)
    }

    fn parse_term(&mut self) -> Result<Unit, UnitError> {
        let base = self.parse_factor()?;
        if matches!(self.peek(), Some(UnitToken::Caret)) {
            self.next();
            let exponent = match self.next() {
                Some(UnitToken::Number(value)) => {
                    if !value.is_integer() {
                        return Err(UnitError::InvalidExpression(
                            "unit exponent must be an integer".into(),
                        ));
                    }
                    value
                        .to_integer()
                        .to_i32()
                        .ok_or(UnitError::ExponentOverflow)?
                }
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

    fn parse_factor(&mut self) -> Result<Unit, UnitError> {
        match self.next() {
            Some(UnitToken::Ident(name)) => self.registry.resolve(&name),
            Some(UnitToken::Number(value)) => {
                if value.is_negative() {
                    return Err(UnitError::InvalidExpression(
                        "negative numeric unit factor".into(),
                    ));
                }
                if value.is_zero() {
                    return Err(UnitError::DivisionByZero);
                }
                Ok(Unit::linear(
                    value.to_string(),
                    Dimension::dimensionless(),
                    Scale::Exact(value),
                ))
            }
            Some(UnitToken::LParen) => {
                let inner = self.parse_expression()?;
                match self.next() {
                    Some(UnitToken::RParen) => Ok(inner),
                    _ => Err(UnitError::InvalidExpression("missing ')'".into())),
                }
            }
            Some(other) => Err(UnitError::InvalidExpression(format!(
                "unexpected unit token {other:?}"
            ))),
            None => Err(UnitError::InvalidExpression(
                "unexpected end of unit".into(),
            )),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn close(left: f64, right: f64, eps: f64) -> bool {
        (left - right).abs() <= eps
    }

    #[test]
    fn parses_composite_units_and_dimensions() {
        let registry = UnitRegistry::si();
        let speed = registry.parse("km/h").unwrap();
        assert_eq!(speed.dimension.to_string(), "length/time");
        assert!(close(speed.scale.to_f64(), 5.0 / 18.0, 1e-12));

        let acceleration = registry.parse("m/s^2").unwrap();
        assert_eq!(acceleration.dimension.to_string(), "length/time^2");

        let force = registry.parse("kg*m/s^2").unwrap();
        assert_eq!(force.dimension.to_string(), "length*mass/time^2");
        assert_eq!(force.dimension, registry.parse("N").unwrap().dimension);

        let area = registry.parse("cm^2").unwrap();
        assert_eq!(area.dimension.to_string(), "length^2");
        assert!(close(area.scale.to_f64(), 0.0001, 1e-15));
    }

    #[test]
    fn converts_linear_units_exactly_and_approximately() {
        let registry = UnitRegistry::si();
        let km = registry.parse("km").unwrap();
        let m = registry.parse("m").unwrap();
        let converted = km
            .convert_exact(&BigRational::from_integer(BigInt::from(3)), &m)
            .unwrap();
        assert_eq!(converted, BigRational::from_integer(BigInt::from(3000)));

        let deg = registry.parse("deg").unwrap();
        let rad = registry.parse("rad").unwrap();
        let value = deg.convert_f64(180.0, &rad).unwrap();
        assert!(close(value, PI, 1e-12));
    }

    #[test]
    fn converts_affine_temperatures() {
        let registry = UnitRegistry::si();
        let celsius = registry.parse("°C").unwrap();
        let fahrenheit = registry.parse("°F").unwrap();
        let kelvin = registry.parse("K").unwrap();

        let f = celsius.convert_f64(100.0, &fahrenheit).unwrap();
        assert!(close(f, 212.0, 1e-10));
        let k = celsius.convert_f64(0.0, &kelvin).unwrap();
        assert!(close(k, 273.15, 1e-10));
        let back = fahrenheit.convert_f64(32.0, &celsius).unwrap();
        assert!(close(back, 0.0, 1e-10));
        assert!(celsius.convert_f64(1.0, &registry.parse("m").unwrap()).is_err());
        assert!(registry.parse("°C/s").is_err());
    }

    #[test]
    fn reports_incompatible_dimensions() {
        let registry = UnitRegistry::si();
        let m = registry.parse("m").unwrap();
        let s = registry.parse("s").unwrap();
        assert!(matches!(
            m.convert_f64(1.0, &s),
            Err(UnitError::IncompatibleDimensions { .. })
        ));
    }

    #[test]
    fn dimension_round_trip_display_parse() {
        let dim = Dimension::parse("mass*length^2/(time^3*current)").unwrap();
        let reparsed = Dimension::parse(&dim.to_string()).unwrap();
        assert_eq!(dim, reparsed);
    }
}
