use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use crate::package::{default_package_version, default_schema_version};

pub const LANGUAGES: [&str; 3] = ["ru", "uk", "en"];
pub const DEFAULT_LANGUAGE: &str = "ru";

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct LocalizedText {
    #[serde(default)]
    pub ru: String,
    #[serde(default)]
    pub uk: String,
    #[serde(default)]
    pub en: String,
}

impl LocalizedText {
    pub fn new(ru: &str, uk: &str, en: &str) -> Self {
        Self {
            ru: ru.to_string(),
            uk: uk.to_string(),
            en: en.to_string(),
        }
    }

    pub fn is_empty(&self) -> bool {
        self.get("ru").is_none() && self.get("uk").is_none() && self.get("en").is_none()
    }

    pub fn has(&self, language: &str) -> bool {
        self.get(language).is_some()
    }

    pub fn get(&self, language: &str) -> Option<&str> {
        let raw = match language {
            "ru" => &self.ru,
            "uk" => &self.uk,
            "en" => &self.en,
            _ => return None,
        };
        let trimmed = raw.trim();
        if trimmed.is_empty() {
            None
        } else {
            Some(trimmed)
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Concept {
    pub id: String,
    #[serde(default)]
    pub domain: String,
    #[serde(default)]
    pub topic: String,
    #[serde(default)]
    pub title: LocalizedText,
    #[serde(default)]
    pub definition: LocalizedText,
    #[serde(default)]
    pub examples: Vec<LocalizedText>,
    #[serde(default)]
    pub prerequisites: Vec<String>,
    #[serde(default)]
    pub related: Vec<String>,
    #[serde(default)]
    pub rule_ids: Vec<String>,
    #[serde(default)]
    pub source: String,
    /// Alternative explanation angles: plain, why, visual, dimension, reverse.
    #[serde(default)]
    pub angles: BTreeMap<String, LocalizedText>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ConceptPackage {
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
    pub concepts: Vec<Concept>,
}
