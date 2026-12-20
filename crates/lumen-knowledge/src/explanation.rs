use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use crate::concept::LocalizedText;
use crate::package::{default_package_version, default_schema_version};

/// Alternative explanation angles supported by the knowledge base.
pub const EXPLANATION_ANGLES: [&str; 5] = ["plain", "why", "visual", "dimension", "reverse"];

/// Explanation of one step (technical specification section 22): what is done,
/// why this method or formula was chosen, formula, substitution, result, warnings.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, Default)]
pub struct DetailedExplanation {
    #[serde(default)]
    pub what: LocalizedText,
    #[serde(default)]
    pub why: LocalizedText,
    #[serde(default)]
    pub result: LocalizedText,
    #[serde(default)]
    pub warnings: LocalizedText,
    #[serde(default)]
    pub formula: String,
    #[serde(default)]
    pub substitution: String,
}

/// Deep dive: an introduction and micro-steps that explain each detail in turn.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, Default)]
pub struct DeepExplanation {
    #[serde(default)]
    pub intro: LocalizedText,
    #[serde(default)]
    pub micro_steps: Vec<LocalizedText>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ExplanationTemplate {
    /// Rule id, rule explanation_key, `rule.<id>` or symbolic operation key.
    pub key: String,
    #[serde(default)]
    pub domain: String,
    #[serde(default)]
    pub topic: String,
    #[serde(default)]
    pub title: LocalizedText,
    #[serde(default)]
    pub short: LocalizedText,
    #[serde(default)]
    pub detailed: DetailedExplanation,
    #[serde(default)]
    pub deep: DeepExplanation,
    /// Alternative explanation angles: plain, why, visual, dimension, reverse.
    #[serde(default)]
    pub angles: BTreeMap<String, LocalizedText>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ExplanationPackage {
    #[serde(default)]
    pub package_id: String,
    #[serde(default = "default_package_version")]
    pub version: String,
    #[serde(default = "default_schema_version")]
    pub schema_version: String,
    #[serde(default)]
    pub domain: String,
    #[serde(default)]
    pub topic: String,
    #[serde(default)]
    pub source: String,
    #[serde(default)]
    pub templates: Vec<ExplanationTemplate>,
}
