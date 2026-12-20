pub mod domain;
pub mod error;
pub mod limits;
pub mod model;
pub mod trace;
pub mod value;

pub use domain::{
    DomainCheck, DomainModule, OperationSpec,
};
pub use error::{FailureReason, LumenError, LumenResult};
pub use limits::Limits;
pub use model::{
    Ambiguity, Assumption, Constraint, EquationSpec, Origin, ProblemModel, Quantity, QuantityKind,
    Unknown,
};
pub use trace::{
    CandidateSolution, CheckOutcome, EquationSolution, InequalityInterval, InequalitySolution,
    LevelResult, SearchMetadata, SolutionAssignment, Step, StepResult, TransformRecord,
    VerificationLevel, VerificationReport, VerificationStatus,
};
pub use value::{parse_rational, DomainValue, FloatValue, Value};
