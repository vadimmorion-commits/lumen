use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Error)]
pub enum KnowledgeError {
    #[error("invalid rule '{rule_id}': {message}")]
    InvalidRule { rule_id: String, message: String },
    #[error("invalid package '{package_id}': {message}")]
    InvalidPackage { package_id: String, message: String },
    #[error("duplicate rule id '{0}'")]
    DuplicateRule(String),
    #[error("unknown operation '{0}'")]
    UnknownOperation(String),
    #[error("unknown symbol '{0}' referenced by rule '{1}'")]
    UnknownSymbol(String, String),
    #[error("dimension mismatch in rule '{rule}': {message}")]
    DimensionMismatch { rule: String, message: String },
    #[error("rule cycle detected: {0}")]
    Cycle(String),
    #[error("JSON error: {0}")]
    Json(String),
    #[error("IO error: {0}")]
    Io(String),
    #[error("golden example '{example}' failed: {message}")]
    GoldenFailure { example: String, message: String },
    #[error("checksum mismatch for package '{0}'")]
    ChecksumMismatch(String),
    #[error("invalid concept '{concept_id}': {message}")]
    InvalidConcept { concept_id: String, message: String },
    #[error("duplicate concept id '{0}'")]
    DuplicateConcept(String),
    #[error("unknown concept '{0}' referenced by '{1}'")]
    UnknownConcept(String, String),
    #[error("concept prerequisite cycle detected: {0}")]
    ConceptCycle(String),
    #[error("invalid explanation template '{key}': {message}")]
    InvalidExplanation { key: String, message: String },
    #[error("duplicate explanation template key '{0}'")]
    DuplicateExplanation(String),
    #[error("unknown explanation key '{0}'")]
    UnknownExplanation(String),
}

impl KnowledgeError {
    pub fn rule(rule_id: impl Into<String>, message: impl Into<String>) -> Self {
        KnowledgeError::InvalidRule {
            rule_id: rule_id.into(),
            message: message.into(),
        }
    }

    pub fn package(package_id: impl Into<String>, message: impl Into<String>) -> Self {
        KnowledgeError::InvalidPackage {
            package_id: package_id.into(),
            message: message.into(),
        }
    }

    pub fn concept(concept_id: impl Into<String>, message: impl Into<String>) -> Self {
        KnowledgeError::InvalidConcept {
            concept_id: concept_id.into(),
            message: message.into(),
        }
    }

    pub fn explanation(key: impl Into<String>, message: impl Into<String>) -> Self {
        KnowledgeError::InvalidExplanation {
            key: key.into(),
            message: message.into(),
        }
    }
}

impl From<serde_json::Error> for KnowledgeError {
    fn from(error: serde_json::Error) -> Self {
        KnowledgeError::Json(error.to_string())
    }
}

impl From<std::io::Error> for KnowledgeError {
    fn from(error: std::io::Error) -> Self {
        KnowledgeError::Io(error.to_string())
    }
}
