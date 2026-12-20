use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Error)]
pub enum VerifyError {
    #[error("invalid verification input: {0}")]
    InvalidInput(String),
    #[error("verification check '{0}' failed: {1}")]
    CheckFailed(String, String),
    #[error("verification is incomplete: {0}")]
    Incomplete(String),
    #[error("internal verification error: {0}")]
    Internal(String),
}
