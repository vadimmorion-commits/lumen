use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Error)]
pub enum SymbolicError {
    #[error("not a polynomial in {0}")]
    NotPolynomial(String),
    #[error("equation is linear in {0} but has no solution")]
    NoSolution(String),
    #[error("equation in {0} has infinitely many solutions")]
    InfiniteSolutions(String),
    #[error("division by zero while solving for {0}")]
    DivisionByZero(String),
    #[error("no real solution")]
    NoRealSolution,
    #[error("transcendental equation in {0} is not supported by exact solving")]
    Transcendental(String),
    #[error("symbolic transformation is not supported: {0}")]
    Unsupported(String),
}
