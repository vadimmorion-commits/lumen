use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum UnitError {
    #[error("unknown unit or dimension: {0}")]
    Unknown(String),
    #[error("incompatible dimensions: {from} and {to}")]
    IncompatibleDimensions { from: String, to: String },
    #[error("invalid unit expression: {0}")]
    InvalidExpression(String),
    #[error("affine temperature unit cannot be used in a compound unit: {0}")]
    AffineInCompound(String),
    #[error("conversion is not exact because an approximate scale is involved")]
    NonExactConversion,
    #[error("unit exponent is out of range")]
    ExponentOverflow,
    #[error("division by zero in unit expression")]
    DivisionByZero,
}
