use serde::{Deserialize, Serialize};

use crate::error::{FailureReason, LumenError, LumenResult};
use crate::limits::Limits;
use crate::model::ProblemModel;
use crate::trace::{
    CandidateSolution, EquationSolution, InequalitySolution, VerificationLevel,
};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct OperationSpec {
    pub id: String,
    pub version: u32,
    pub name: String,
    #[serde(default)]
    pub description: String,
    pub min_arity: usize,
    pub max_arity: usize,
}

impl OperationSpec {
    pub fn new(
        id: impl Into<String>,
        version: u32,
        name: impl Into<String>,
        min_arity: usize,
        max_arity: usize,
    ) -> Self {
        Self {
            id: id.into(),
            version,
            name: name.into(),
            description: String::new(),
            min_arity,
            max_arity,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct DomainCheck {
    pub id: String,
    pub level: VerificationLevel,
    pub passed: bool,
    pub message: String,
    #[serde(default)]
    pub independent: bool,
    #[serde(default)]
    pub details: Option<serde_json::Value>,
}

impl DomainCheck {
    pub fn new(
        id: impl Into<String>,
        level: VerificationLevel,
        passed: bool,
        message: impl Into<String>,
    ) -> Self {
        Self {
            id: id.into(),
            level,
            passed,
            message: message.into(),
            independent: false,
            details: None,
        }
    }

    pub fn independent(mut self) -> Self {
        self.independent = true;
        self
    }
}

pub trait DomainModule: Send + Sync {
    fn id(&self) -> &str;

    fn operations(&self) -> Vec<OperationSpec>;

    fn knowledge_paths(&self) -> Vec<String>;

    fn concept_paths(&self) -> Vec<String> {
        Vec::new()
    }

    fn explanation_paths(&self) -> Vec<String> {
        Vec::new()
    }

    fn solve_equation(
        &self,
        _equation: &str,
        _unknown: &str,
        _limits: &Limits,
    ) -> LumenResult<EquationSolution> {
        Err(LumenError::Failure(FailureReason::UnsupportedExpression(
            format!("domain '{}' cannot solve equations directly", self.id()),
        )))
    }

    fn solve_system(
        &self,
        _equations: &[String],
        _unknowns: &[String],
        _limits: &Limits,
    ) -> LumenResult<EquationSolution> {
        Err(LumenError::Failure(FailureReason::UnsupportedExpression(
            format!("domain '{}' cannot solve systems directly", self.id()),
        )))
    }

    fn solve_inequality(
        &self,
        _inequality: &str,
        _unknown: &str,
        _limits: &Limits,
    ) -> LumenResult<InequalitySolution> {
        Err(LumenError::Failure(FailureReason::UnsupportedExpression(
            format!("domain '{}' cannot solve inequalities directly", self.id()),
        )))
    }

    fn validate_solution(
        &self,
        _problem: &ProblemModel,
        _candidate: &CandidateSolution,
        _limits: &Limits,
    ) -> Vec<DomainCheck> {
        Vec::new()
    }
}
