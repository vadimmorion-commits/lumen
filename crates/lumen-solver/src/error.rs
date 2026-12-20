use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Error)]
pub enum SolverError {
    #[error("invalid problem: {0}")]
    InvalidProblem(String),
    #[error("search limit exceeded: {0}")]
    LimitExceeded(String),
    #[error("no rule chain found: {0}")]
    NoPath(String),
    #[error("rule '{0}' could not be applied: {1}")]
    RuleApplication(String, String),
    #[error("cycle detected while applying rules: {0}")]
    Cycle(String),
    #[error("internal solver error: {0}")]
    Internal(String),
}
