use serde::{Deserialize, Serialize};
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
#[serde(rename_all = "snake_case")]
pub enum FailureReason {
    #[error("insufficient data: {0}")]
    InsufficientData(String),
    #[error("ambiguous problem statement: {0}")]
    Ambiguity(String),
    #[error("contradiction: {0}")]
    Contradiction(String),
    #[error("unsupported expression: {0}")]
    UnsupportedExpression(String),
    #[error("no applicable rule: {0}")]
    NoApplicableRule(String),
    #[error("search limit exceeded: {0}")]
    SearchLimitExceeded(String),
    #[error("numerical method did not converge: {0}")]
    NumericalNonConvergence(String),
    #[error("multiple branches require a decision: {0}")]
    MultipleBranches(String),
    #[error("verification is incomplete: {0}")]
    IncompleteVerification(String),
    #[error("verification failed: {0}")]
    VerificationFailed(String),
    #[error("invalid input: {0}")]
    InvalidInput(String),
}

impl FailureReason {
    pub fn kind(&self) -> &'static str {
        match self {
            FailureReason::InsufficientData(_) => "insufficient_data",
            FailureReason::Ambiguity(_) => "ambiguity",
            FailureReason::Contradiction(_) => "contradiction",
            FailureReason::UnsupportedExpression(_) => "unsupported_expression",
            FailureReason::NoApplicableRule(_) => "no_applicable_rule",
            FailureReason::SearchLimitExceeded(_) => "search_limit_exceeded",
            FailureReason::NumericalNonConvergence(_) => "numerical_non_convergence",
            FailureReason::MultipleBranches(_) => "multiple_branches",
            FailureReason::IncompleteVerification(_) => "incomplete_verification",
            FailureReason::VerificationFailed(_) => "verification_failed",
            FailureReason::InvalidInput(_) => "invalid_input",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Error)]
pub enum LumenError {
    #[error("{0}")]
    Failure(#[from] FailureReason),
    #[error("invalid model: {0}")]
    InvalidModel(String),
    #[error("invalid knowledge: {0}")]
    InvalidKnowledge(String),
    #[error("parse error: {0}")]
    Parse(String),
    #[error("evaluation error: {0}")]
    Evaluation(String),
    #[error("unit error: {0}")]
    Unit(String),
    #[error("internal error: {0}")]
    Internal(String),
}

impl LumenError {
    pub fn invalid_model(message: impl Into<String>) -> Self {
        LumenError::InvalidModel(message.into())
    }

    pub fn invalid_knowledge(message: impl Into<String>) -> Self {
        LumenError::InvalidKnowledge(message.into())
    }

    pub fn failure(reason: FailureReason) -> Self {
        LumenError::Failure(reason)
    }

    pub fn unsupported(message: impl Into<String>) -> Self {
        LumenError::Failure(FailureReason::UnsupportedExpression(message.into()))
    }
}

pub type LumenResult<T> = Result<T, LumenError>;
