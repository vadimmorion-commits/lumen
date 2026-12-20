use std::collections::BTreeMap;
use std::fmt;

use serde::{Deserialize, Serialize};
use serde_json::Value as JsonValue;

use crate::error::FailureReason;
use crate::value::Value;

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum VerificationLevel {
    #[serde(rename = "A")]
    A,
    #[serde(rename = "B")]
    B,
    #[serde(rename = "C")]
    C,
    #[serde(rename = "D")]
    D,
}

impl fmt::Display for VerificationLevel {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            VerificationLevel::A => write!(f, "A"),
            VerificationLevel::B => write!(f, "B"),
            VerificationLevel::C => write!(f, "C"),
            VerificationLevel::D => write!(f, "D"),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum VerificationStatus {
    Verified,
    PartiallyVerified,
    VerificationIncomplete,
    Failed,
    #[default]
    NotSolved,
}

impl VerificationStatus {
    pub fn as_str(&self) -> &'static str {
        match self {
            VerificationStatus::Verified => "verified",
            VerificationStatus::PartiallyVerified => "partially_verified",
            VerificationStatus::VerificationIncomplete => "verification_incomplete",
            VerificationStatus::Failed => "failed",
            VerificationStatus::NotSolved => "not_solved",
        }
    }
}

impl fmt::Display for VerificationStatus {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.as_str())
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum CheckOutcome {
    #[default]
    Pending,
    Passed,
    Failed,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct StepResult {
    pub symbol: String,
    pub value: Value,
    #[serde(default)]
    pub unit: Option<String>,
    pub dimension: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Step {
    pub step_id: u32,
    #[serde(default)]
    pub rule_id: Option<String>,
    #[serde(default)]
    pub rule_version: Option<u32>,
    #[serde(default)]
    pub inputs: Vec<String>,
    #[serde(default)]
    pub expression: Option<String>,
    #[serde(default)]
    pub operation: Option<String>,
    #[serde(default)]
    pub result: Option<StepResult>,
    #[serde(default)]
    pub depends_on: Vec<u32>,
    #[serde(default)]
    pub preconditions: Vec<String>,
    #[serde(default)]
    pub constraints: Vec<String>,
    #[serde(default)]
    pub explanation_key: Option<String>,
    #[serde(default)]
    pub explanation_data: Option<JsonValue>,
    #[serde(default)]
    pub visualization_data: Option<JsonValue>,
    #[serde(default)]
    pub verification_status: CheckOutcome,
    #[serde(default)]
    pub verification_details: Option<JsonValue>,
}

impl Step {
    pub fn new(step_id: u32) -> Self {
        Self {
            step_id,
            rule_id: None,
            rule_version: None,
            inputs: Vec::new(),
            expression: None,
            operation: None,
            result: None,
            depends_on: Vec::new(),
            preconditions: Vec::new(),
            constraints: Vec::new(),
            explanation_key: None,
            explanation_data: None,
            visualization_data: None,
            verification_status: CheckOutcome::Pending,
            verification_details: None,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct SolutionAssignment {
    pub values: BTreeMap<String, Value>,
}

impl SolutionAssignment {
    pub fn new() -> Self {
        Self {
            values: BTreeMap::new(),
        }
    }

    pub fn single(symbol: impl Into<String>, value: Value) -> Self {
        let mut values = BTreeMap::new();
        values.insert(symbol.into(), value);
        Self { values }
    }

    pub fn insert(&mut self, symbol: impl Into<String>, value: Value) {
        self.values.insert(symbol.into(), value);
    }
}

impl Default for SolutionAssignment {
    fn default() -> Self {
        Self::new()
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct TransformRecord {
    pub operation: String,
    pub original: String,
    pub result: String,
    pub equivalence_condition: String,
    #[serde(default)]
    pub restrictions: Vec<String>,
}

impl TransformRecord {
    pub fn new(
        operation: impl Into<String>,
        original: impl Into<String>,
        result: impl Into<String>,
        equivalence_condition: impl Into<String>,
    ) -> Self {
        Self {
            operation: operation.into(),
            original: original.into(),
            result: result.into(),
            equivalence_condition: equivalence_condition.into(),
            restrictions: Vec::new(),
        }
    }

    pub fn with_restrictions(mut self, restrictions: Vec<String>) -> Self {
        self.restrictions = restrictions;
        self
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct EquationSolution {
    pub unknown: String,
    #[serde(default)]
    pub original: String,
    #[serde(default)]
    pub normalized: Option<String>,
    #[serde(default)]
    pub solutions: Vec<SolutionAssignment>,
    #[serde(default)]
    pub extraneous: Vec<Value>,
    #[serde(default)]
    pub transforms: Vec<TransformRecord>,
    #[serde(default)]
    pub conditions: Vec<String>,
    #[serde(default)]
    pub restrictions: Vec<String>,
    #[serde(default)]
    pub complete: bool,
    #[serde(default)]
    pub kind: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct InequalityInterval {
    #[serde(default)]
    pub lower: Option<Value>,
    #[serde(default)]
    pub lower_inclusive: bool,
    #[serde(default)]
    pub upper: Option<Value>,
    #[serde(default)]
    pub upper_inclusive: bool,
}

impl InequalityInterval {
    pub fn all_reals() -> Self {
        Self {
            lower: None,
            lower_inclusive: false,
            upper: None,
            upper_inclusive: false,
        }
    }

    pub fn empty() -> Self {
        Self {
            lower: Some(Value::zero()),
            lower_inclusive: false,
            upper: Some(Value::zero()),
            upper_inclusive: false,
        }
    }

    pub fn to_expression(&self, unknown: &str) -> String {
        match (&self.lower, &self.upper) {
            (None, None) => "all real numbers".into(),
            (Some(lower), None) => {
                let op = if self.lower_inclusive { "<=" } else { "<" };
                format!("{} {op} {unknown}", lower.to_display_string())
            }
            (None, Some(upper)) => {
                let op = if self.upper_inclusive { "<=" } else { "<" };
                format!("{unknown} {op} {}", upper.to_display_string())
            }
            (Some(lower), Some(upper)) => {
                if lower == upper && self.lower_inclusive && self.upper_inclusive {
                    format!("{unknown} = {}", lower.to_display_string())
                } else {
                    let left = if self.lower_inclusive { "<=" } else { "<" };
                    let right = if self.upper_inclusive { "<=" } else { "<" };
                    format!(
                        "{} {left} {unknown} {right} {}",
                        lower.to_display_string(),
                        upper.to_display_string()
                    )
                }
            }
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct InequalitySolution {
    pub unknown: String,
    #[serde(default)]
    pub original: String,
    #[serde(default)]
    pub intervals: Vec<InequalityInterval>,
    #[serde(default)]
    pub transforms: Vec<TransformRecord>,
    #[serde(default)]
    pub complete: bool,
    #[serde(default)]
    pub kind: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, Default)]
pub struct SearchMetadata {
    pub strategy: String,
    pub states_explored: usize,
    pub depth: usize,
    pub elapsed_ms: u64,
    #[serde(default)]
    pub path_score: Option<f64>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct CandidateSolution {
    pub problem_id: String,
    #[serde(default)]
    pub solutions: Vec<SolutionAssignment>,
    #[serde(default)]
    pub intervals: Option<InequalitySolution>,
    #[serde(default)]
    pub steps: Vec<Step>,
    #[serde(default)]
    pub failure_reason: Option<FailureReason>,
    #[serde(default)]
    pub complete: bool,
    #[serde(default)]
    pub search: SearchMetadata,
}

impl CandidateSolution {
    pub fn unsolved(problem_id: impl Into<String>, reason: FailureReason) -> Self {
        Self {
            problem_id: problem_id.into(),
            solutions: Vec::new(),
            intervals: None,
            steps: Vec::new(),
            failure_reason: Some(reason),
            complete: false,
            search: SearchMetadata::default(),
        }
    }

    pub fn is_solved(&self) -> bool {
        self.failure_reason.is_none()
            && (self.complete || !self.solutions.is_empty() || self.intervals.is_some())
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct CheckResult {
    pub id: String,
    pub level: VerificationLevel,
    pub passed: bool,
    pub message: String,
    #[serde(default)]
    pub independent: bool,
    #[serde(default)]
    pub details: Option<JsonValue>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct LevelResult {
    pub level: VerificationLevel,
    pub performed: bool,
    pub passed: bool,
    #[serde(default)]
    pub checks: Vec<CheckResult>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct VerificationReport {
    pub status: VerificationStatus,
    #[serde(default)]
    pub levels: Vec<LevelResult>,
    #[serde(default)]
    pub checks: Vec<CheckResult>,
    #[serde(default)]
    pub failed_check_ids: Vec<String>,
    #[serde(default)]
    pub message: String,
    #[serde(default)]
    pub rule_versions: BTreeMap<String, u32>,
    #[serde(default)]
    pub independent_check_performed: bool,
}

impl VerificationReport {
    pub fn from_checks(
        status: VerificationStatus,
        checks: Vec<CheckResult>,
        message: impl Into<String>,
    ) -> Self {
        let failed_check_ids = checks
            .iter()
            .filter(|check| !check.passed)
            .map(|check| check.id.clone())
            .collect::<Vec<_>>();
        let independent_check_performed = checks.iter().any(|check| check.independent);
        let levels = [VerificationLevel::A, VerificationLevel::B, VerificationLevel::C, VerificationLevel::D]
            .into_iter()
            .map(|level| {
                let level_checks: Vec<CheckResult> = checks
                    .iter()
                    .filter(|check| check.level == level)
                    .cloned()
                    .collect();
                let performed = !level_checks.is_empty();
                let passed = performed && level_checks.iter().all(|check| check.passed);
                LevelResult {
                    level,
                    performed,
                    passed,
                    checks: level_checks,
                }
            })
            .collect();
        Self {
            status,
            levels,
            checks,
            failed_check_ids,
            message: message.into(),
            rule_versions: BTreeMap::new(),
            independent_check_performed,
        }
    }
}

impl Default for VerificationReport {
    fn default() -> Self {
        Self::from_checks(
            VerificationStatus::NotSolved,
            Vec::new(),
            "solution has not been verified",
        )
    }
}
