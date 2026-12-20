use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Error)]
pub enum ExprError {
    #[error("parse error: {0}")]
    Parse(String),
    #[error("unknown function '{0}'")]
    UnknownFunction(String),
    #[error("function '{name}' expects {expected} argument(s), got {got}")]
    InvalidArity {
        name: String,
        expected: String,
        got: usize,
    },
    #[error("unknown symbol '{0}'")]
    UnknownSymbol(String),
    #[error("unknown constant '{0}'")]
    UnknownConstant(String),
    #[error("type mismatch: {0}")]
    TypeMismatch(String),
    #[error("dimension mismatch: {0}")]
    DimensionMismatch(String),
    #[error("division by zero")]
    DivisionByZero,
    #[error("domain error: {0}")]
    Domain(String),
    #[error("expression is too large: {found} nodes exceeds limit {limit}")]
    AstTooLarge { limit: usize, found: usize },
    #[error("value is not exactly representable: {0}")]
    NonExact(String),
}

impl ExprError {
    pub fn parse(message: impl Into<String>) -> Self {
        ExprError::Parse(message.into())
    }
}
