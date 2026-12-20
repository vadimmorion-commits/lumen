use std::collections::BTreeSet;

use lumen_core::domain::OperationSpec;
use serde::{Deserialize, Serialize};

use crate::concept::{Concept, ConceptPackage};
use crate::error::KnowledgeError;
use crate::explanation::{ExplanationPackage, ExplanationTemplate};
use crate::rule::Rule;
use crate::validate::{
    check_concept_graph, validate_concept_package, validate_explanation_keys,
    validate_explanation_package,
};

pub fn default_schema_version() -> String {
    "1.0".to_string()
}

pub fn default_package_version() -> String {
    "1.0.0".to_string()
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct RulePackage {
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
    pub license: String,
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub checksum: Option<String>,
    #[serde(default)]
    pub rules: Vec<Rule>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PackageMeta {
    pub package_id: String,
    pub version: String,
    pub schema_version: String,
    pub domain: String,
    pub topic: String,
    pub status: String,
    pub rule_count: usize,
    pub checksum: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct KnowledgeSnapshot {
    pub schema_version: String,
    pub version: String,
    pub checksum: String,
    pub packages: Vec<PackageMeta>,
    pub rules: Vec<Rule>,
    #[serde(default)]
    pub concepts: Vec<Concept>,
    #[serde(default)]
    pub explanations: Vec<ExplanationTemplate>,
}

pub fn content_checksum(rules: &[Rule]) -> String {
    let text = serde_json::to_string(rules).unwrap_or_default();
    fnv1a64(text.as_bytes())
}

pub fn snapshot_checksum(
    rules: &[Rule],
    concepts: &[Concept],
    explanations: &[ExplanationTemplate],
) -> String {
    if concepts.is_empty() && explanations.is_empty() {
        return content_checksum(rules);
    }
    let text = serde_json::to_string(&(rules, concepts, explanations)).unwrap_or_default();
    fnv1a64(text.as_bytes())
}

fn fnv1a64(bytes: &[u8]) -> String {
    let mut hash: u64 = 0xcbf29ce484222325;
    for byte in bytes {
        hash ^= u64::from(*byte);
        hash = hash.wrapping_mul(0x100000001b3);
    }
    format!("fnv1a64:{hash:016x}")
}

impl KnowledgeSnapshot {
    pub fn empty() -> Self {
        Self {
            schema_version: default_schema_version(),
            version: "0.0.0".to_string(),
            checksum: content_checksum(&[]),
            packages: Vec::new(),
            rules: Vec::new(),
            concepts: Vec::new(),
            explanations: Vec::new(),
        }
    }

    pub fn from_packages(mut packages: Vec<RulePackage>) -> Result<Self, KnowledgeError> {
        packages.sort_by(|left, right| left.package_id.cmp(&right.package_id));
        let mut seen = BTreeSet::new();
        let mut rules: Vec<Rule> = Vec::new();
        let mut meta: Vec<PackageMeta> = Vec::new();
        for package in &packages {
            let package_checksum = content_checksum(&package.rules);
            if let Some(declared) = &package.checksum {
                if !declared.is_empty() && declared != &package_checksum {
                    return Err(KnowledgeError::ChecksumMismatch(package.package_id.clone()));
                }
            }
            for rule in &package.rules {
                if !seen.insert(rule.id.clone()) {
                    return Err(KnowledgeError::DuplicateRule(rule.id.clone()));
                }
                rules.push(rule.clone());
            }
            meta.push(PackageMeta {
                package_id: package.package_id.clone(),
                version: package.version.clone(),
                schema_version: package.schema_version.clone(),
                domain: package.domain.clone(),
                topic: package.topic.clone(),
                status: package.status.clone(),
                rule_count: package.rules.len(),
                checksum: package_checksum,
            });
        }
        rules.sort_by(|left, right| left.id.cmp(&right.id));
        let checksum = content_checksum(&rules);
        let version = meta
            .iter()
            .map(|item| format!("{}@{}", item.package_id, item.version))
            .collect::<Vec<_>>()
            .join("+");
        Ok(Self {
            schema_version: default_schema_version(),
            version: if version.is_empty() {
                "0.0.0".to_string()
            } else {
                version
            },
            checksum,
            packages: meta,
            rules,
            concepts: Vec::new(),
            explanations: Vec::new(),
        })
    }

    pub fn with_concepts(mut self, packages: &[ConceptPackage]) -> Result<Self, KnowledgeError> {
        let mut concepts: Vec<Concept> = Vec::new();
        for package in packages {
            validate_concept_package(package)?;
            concepts.extend(package.concepts.iter().cloned());
        }
        concepts.sort_by(|left, right| left.id.cmp(&right.id));
        check_concept_graph(&concepts, &self.rules)?;
        self.concepts = concepts;
        self.checksum = snapshot_checksum(&self.rules, &self.concepts, &self.explanations);
        Ok(self)
    }

    pub fn with_explanations(
        mut self,
        packages: &[ExplanationPackage],
        operations: &[OperationSpec],
    ) -> Result<Self, KnowledgeError> {
        let mut templates: Vec<ExplanationTemplate> = Vec::new();
        let mut seen = BTreeSet::new();
        for package in packages {
            validate_explanation_package(package)?;
            for template in &package.templates {
                if !seen.insert(template.key.clone()) {
                    return Err(KnowledgeError::DuplicateExplanation(template.key.clone()));
                }
                templates.push(template.clone());
            }
        }
        templates.sort_by(|left, right| left.key.cmp(&right.key));
        validate_explanation_keys(&templates, &self.rules, operations)?;
        self.explanations = templates;
        self.checksum = snapshot_checksum(&self.rules, &self.concepts, &self.explanations);
        Ok(self)
    }

    pub fn rule(&self, id: &str) -> Option<&Rule> {
        self.rules.iter().find(|rule| rule.id == id)
    }

    pub fn rules_for_domain(&self, domain: &str) -> Vec<&Rule> {
        self.rules
            .iter()
            .filter(|rule| rule.domain == domain)
            .collect()
    }

    pub fn rule_count(&self) -> usize {
        self.rules.len()
    }

    pub fn concept(&self, id: &str) -> Option<&Concept> {
        self.concepts.iter().find(|concept| concept.id == id)
    }

    pub fn concepts_for_rule(&self, rule_id: &str) -> Vec<&Concept> {
        self.concepts
            .iter()
            .filter(|concept| concept.rule_ids.iter().any(|id| id == rule_id))
            .collect()
    }

    pub fn explanation(&self, key: &str) -> Option<&ExplanationTemplate> {
        self.explanations
            .iter()
            .find(|template| template.key == key)
    }

    pub fn concept_count(&self) -> usize {
        self.concepts.len()
    }

    pub fn explanation_count(&self) -> usize {
        self.explanations.len()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use lumen_core::domain::OperationSpec;
    use serde_json::json;

    fn concept_package(concepts: serde_json::Value) -> ConceptPackage {
        serde_json::from_value(json!({
            "package_id": "test.concepts",
            "version": "1.0.0",
            "schema_version": "1.0",
            "domain": "mathematics",
            "topic": "test",
            "concepts": concepts
        }))
        .expect("concept package json")
    }

    fn concept_json(id: &str, prerequisites: &[&str]) -> serde_json::Value {
        json!({
            "id": id,
            "domain": "mathematics",
            "title": { "ru": format!("Понятие {id}"), "en": format!("Concept {id}") },
            "definition": { "ru": "Определение", "en": "Definition" },
            "examples": [{ "ru": "Пример", "en": "Example" }],
            "prerequisites": prerequisites
        })
    }

    fn explanation_package(templates: serde_json::Value) -> ExplanationPackage {
        serde_json::from_value(json!({
            "package_id": "test.explanations",
            "version": "1.0.0",
            "schema_version": "1.0",
            "domain": "mathematics",
            "topic": "test",
            "templates": templates
        }))
        .expect("explanation package json")
    }

    fn template_json(key: &str) -> serde_json::Value {
        json!({
            "key": key,
            "domain": "mathematics",
            "title": { "ru": "Заголовок" },
            "short": { "ru": "Кратко" },
            "detailed": { "what": { "ru": "Что делаем" } },
            "deep": { "intro": { "ru": "Вступление" } }
        })
    }

    #[test]
    fn concepts_are_sorted_and_cycle_rejected() {
        let ordered = concept_package(json!([
            concept_json("b", &["a"]),
            concept_json("a", &[])
        ]));
        let snapshot = KnowledgeSnapshot::empty()
            .with_concepts(&[ordered])
            .expect("acyclic concepts accepted");
        assert_eq!(snapshot.concept_count(), 2);
        assert!(snapshot.concept("a").is_some());
        let ids: Vec<&str> = snapshot
            .concepts
            .iter()
            .map(|concept| concept.id.as_str())
            .collect();
        assert_eq!(ids, vec!["a", "b"]);

        let cyclic = concept_package(json!([
            concept_json("a", &["b"]),
            concept_json("b", &["a"])
        ]));
        let error = KnowledgeSnapshot::empty()
            .with_concepts(&[cyclic])
            .expect_err("cycle must be rejected");
        assert!(matches!(error, crate::KnowledgeError::ConceptCycle(_)));
    }

    #[test]
    fn concepts_reject_unknown_or_duplicate_entries() {
        let dangling = concept_package(json!([concept_json("a", &["missing"])]));
        let error = KnowledgeSnapshot::empty()
            .with_concepts(&[dangling])
            .expect_err("unknown prerequisite must be rejected");
        assert!(matches!(error, crate::KnowledgeError::UnknownConcept(_, _)));

        let duplicate = concept_package(json!([
            concept_json("a", &[]),
            concept_json("a", &[])
        ]));
        assert!(KnowledgeSnapshot::empty().with_concepts(&[duplicate]).is_err());

        let untitled = concept_package(json!([{
            "id": "a",
            "domain": "mathematics",
            "title": {},
            "definition": { "ru": "Определение" },
            "examples": [{ "ru": "Пример" }]
        }]));
        let error = KnowledgeSnapshot::empty()
            .with_concepts(&[untitled])
            .expect_err("missing title must be rejected");
        assert!(matches!(error, crate::KnowledgeError::InvalidConcept { .. }));
    }

    #[test]
    fn explanations_accept_known_keys_and_reject_unknown_ones() {
        let operations = vec![OperationSpec::new("solve_linear", 1, "Solve linear", 1, 1)];
        let valid = explanation_package(json!([template_json("math.symbolic.solve_linear")]));
        let snapshot = KnowledgeSnapshot::empty()
            .with_explanations(&[valid], &operations)
            .expect("known symbolic key accepted");
        assert_eq!(snapshot.explanation_count(), 1);
        assert!(snapshot
            .explanation("math.symbolic.solve_linear")
            .is_some());

        let unknown = explanation_package(json!([template_json("math.symbolic.unknown_op")]));
        let error = KnowledgeSnapshot::empty()
            .with_explanations(&[unknown], &operations)
            .expect_err("unknown key must be rejected");
        assert!(matches!(
            error,
            crate::KnowledgeError::UnknownExplanation(_)
        ));

        let duplicate = explanation_package(json!([
            template_json("math.symbolic.solve_linear"),
            template_json("math.symbolic.solve_linear")
        ]));
        let error = KnowledgeSnapshot::empty()
            .with_explanations(&[duplicate], &operations)
            .expect_err("duplicate key must be rejected");
        assert!(matches!(
            error,
            crate::KnowledgeError::DuplicateExplanation(_)
        ));
    }
}
