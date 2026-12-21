use std::collections::{BTreeMap, HashSet};
use std::path::{Path, PathBuf};

use lumen_core::model::ProblemModel;
use lumen_core::value::{parse_rational, Value};
use lumen_knowledge::LocalizedText;
use num_rational::BigRational;
use serde::{Deserialize, Serialize};
use serde_json::Value as JsonValue;

pub const PROBLEM_SCHEMA_PATH: &str = "problems/schemas/problem.v1.json";

fn default_schema_version() -> String {
    "1.0".into()
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(untagged)]
pub enum ParameterValue {
    Number(serde_json::Number),
    Text(String),
}

impl ParameterValue {
    pub fn text(&self) -> String {
        match self {
            ParameterValue::Number(number) => number.to_string(),
            ParameterValue::Text(text) => text.trim().to_string(),
        }
    }

    pub fn rational(&self) -> Option<BigRational> {
        parse_rational(&self.text())
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ProblemParameter {
    pub symbol: String,
    #[serde(default)]
    pub label: Option<LocalizedText>,
    pub min: ParameterValue,
    pub max: ParameterValue,
    #[serde(default)]
    pub step: Option<ParameterValue>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ProblemEntry {
    pub id: String,
    #[serde(default)]
    pub title: LocalizedText,
    #[serde(default)]
    pub statement: LocalizedText,
    pub model: ProblemModel,
    #[serde(default)]
    pub parameters: Vec<ProblemParameter>,
    #[serde(default)]
    pub expected_answer: Option<BTreeMap<String, String>>,
    #[serde(default)]
    pub difficulty: Option<u8>,
    #[serde(default)]
    pub template: Option<String>,
    #[serde(default)]
    pub tags: Vec<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ProblemPackage {
    pub package_id: String,
    pub version: String,
    #[serde(default = "default_schema_version")]
    pub schema_version: String,
    pub domain: String,
    pub topic: String,
    #[serde(default)]
    pub source: Option<String>,
    #[serde(default)]
    pub license: Option<String>,
    #[serde(default)]
    pub problems: Vec<ProblemEntry>,
}

#[derive(Clone, Debug, Default, Serialize)]
pub struct ProblemLibrary {
    pub packages: Vec<ProblemPackage>,
}

impl ProblemLibrary {
    pub fn problems(&self) -> impl Iterator<Item = &ProblemEntry> {
        self.packages
            .iter()
            .flat_map(|package| package.problems.iter())
    }

    pub fn problem_count(&self) -> usize {
        self.problems().count()
    }

    pub fn find(&self, id: &str) -> Option<&ProblemEntry> {
        self.problems().find(|problem| problem.id == id)
    }

    pub fn domain_problem_count(&self, domain: &str) -> usize {
        self.packages
            .iter()
            .filter(|package| crate::domain_for_id(&package.domain) == domain)
            .map(|package| package.problems.len())
            .sum()
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum ProblemLookupError {
    NotFound(String),
    Invalid(String),
}

impl ProblemLookupError {
    pub fn message(&self) -> &str {
        match self {
            ProblemLookupError::NotFound(message) | ProblemLookupError::Invalid(message) => {
                message
            }
        }
    }

    pub fn is_not_found(&self) -> bool {
        matches!(self, ProblemLookupError::NotFound(_))
    }
}

fn json_files(directory: &Path) -> Result<Vec<PathBuf>, String> {
    let entries = std::fs::read_dir(directory)
        .map_err(|error| format!("cannot read {}: {error}", directory.display()))?;
    let mut files = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|error| format!("cannot read {}: {error}", directory.display()))?;
        let path = entry.path();
        if path.extension().and_then(|extension| extension.to_str()) == Some("json") && path.is_file()
        {
            files.push(path);
        }
    }
    files.sort();
    Ok(files)
}

pub fn load_problem_library(root: &Path) -> Result<ProblemLibrary, String> {
    let mut library = ProblemLibrary::default();
    let mut seen: HashSet<String> = HashSet::new();
    for domain in crate::DOMAIN_IDS {
        let directory = root.join("problems").join(domain);
        if !directory.is_dir() {
            continue;
        }
        for path in json_files(&directory)? {
            let text = std::fs::read_to_string(&path)
                .map_err(|error| format!("cannot read {}: {error}", path.display()))?;
            let package: ProblemPackage = serde_json::from_str(&text)
                .map_err(|error| format!("{}: {error}", path.display()))?;
            validate_problem_package(&package, &mut seen)
                .map_err(|error| format!("{}: {error}", path.display()))?;
            library.packages.push(package);
        }
    }
    Ok(library)
}

fn require_localized(value: &LocalizedText, field: &str, problem_id: &str) -> Result<(), String> {
    for language in ["ru", "uk", "en"] {
        let text = value.get(language).map(str::trim).unwrap_or("");
        if text.is_empty() {
            return Err(format!(
                "problem '{problem_id}': {field}.{language} must not be empty"
            ));
        }
    }
    Ok(())
}

pub fn validate_problem_package(
    package: &ProblemPackage,
    seen_ids: &mut HashSet<String>,
) -> Result<(), String> {
    if package.schema_version.trim().is_empty() || !package.schema_version.starts_with('1') {
        return Err(format!(
            "unsupported schema_version '{}'",
            package.schema_version
        ));
    }
    if package.package_id.trim().is_empty() || package.domain.trim().is_empty() || package.topic.trim().is_empty() {
        return Err("package_id, domain and topic must not be empty".to_string());
    }
    if crate::domain_for(&package.domain).is_none() {
        return Err(format!("unknown domain '{}'", package.domain));
    }
    if package.problems.is_empty() {
        return Err(format!(
            "package '{}' has no problems",
            package.package_id
        ));
    }
    for problem in &package.problems {
        if problem.id.trim().is_empty() {
            return Err(format!("package '{}' has a problem without id", package.package_id));
        }
        if !seen_ids.insert(problem.id.clone()) {
            return Err(format!("duplicate problem id '{}'", problem.id));
        }
        problem
            .model
            .validate()
            .map_err(|error| format!("problem '{}': invalid model: {error}", problem.id))?;
        if crate::domain_for_id(&problem.model.domain) != crate::domain_for_id(&package.domain) {
            return Err(format!(
                "problem '{}': model domain '{}' does not match package domain '{}'",
                problem.id, problem.model.domain, package.domain
            ));
        }
        if problem.model.topic != package.topic {
            return Err(format!(
                "problem '{}': model topic '{}' does not match package topic '{}'",
                problem.id, problem.model.topic, package.topic
            ));
        }
        require_localized(&problem.title, "title", &problem.id)?;
        require_localized(&problem.statement, "statement", &problem.id)?;
        if let Some(difficulty) = problem.difficulty {
            if !(1..=3).contains(&difficulty) {
                return Err(format!(
                    "problem '{}': difficulty must be between 1 and 3",
                    problem.id
                ));
            }
        }
        if let Some(template) = &problem.template {
            if template.trim().is_empty() {
                return Err(format!("problem '{}': template must not be empty", problem.id));
            }
        }
        validate_parameters(problem)?;
        if let Some(expected) = &problem.expected_answer {
            if expected.is_empty() {
                return Err(format!("problem '{}': expected_answer must not be empty", problem.id));
            }
            for (symbol, value) in expected {
                if !problem
                    .model
                    .requested_outputs
                    .iter()
                    .any(|output| output == symbol)
                {
                    return Err(format!(
                        "problem '{}': expected_answer symbol '{}' is not in requested_outputs",
                        problem.id, symbol
                    ));
                }
                if value.trim().is_empty() {
                    return Err(format!(
                        "problem '{}': expected_answer value for '{}' must not be empty",
                        problem.id, symbol
                    ));
                }
            }
        }
    }
    Ok(())
}

fn validate_parameters(problem: &ProblemEntry) -> Result<(), String> {
    let mut seen: HashSet<&str> = HashSet::new();
    for parameter in &problem.parameters {
        if !seen.insert(parameter.symbol.as_str()) {
            return Err(format!(
                "problem '{}': duplicate parameter '{}'",
                problem.id, parameter.symbol
            ));
        }
        let Some(known) = problem
            .model
            .knowns
            .iter()
            .find(|known| known.symbol == parameter.symbol)
        else {
            return Err(format!(
                "problem '{}': parameter '{}' is not a known symbol of the model",
                problem.id, parameter.symbol
            ));
        };
        let min = parameter.min.rational().ok_or_else(|| {
            format!(
                "problem '{}': parameter '{}' has invalid min '{}'",
                problem.id,
                parameter.symbol,
                parameter.min.text()
            )
        })?;
        let max = parameter.max.rational().ok_or_else(|| {
            format!(
                "problem '{}': parameter '{}' has invalid max '{}'",
                problem.id,
                parameter.symbol,
                parameter.max.text()
            )
        })?;
        if min > max {
            return Err(format!(
                "problem '{}': parameter '{}' has min > max",
                problem.id, parameter.symbol
            ));
        }
        if let Some(step) = &parameter.step {
            let step = step.rational().ok_or_else(|| {
                format!(
                    "problem '{}': parameter '{}' has invalid step '{}'",
                    problem.id,
                    parameter.symbol,
                    parameter.step.as_ref().map(ParameterValue::text).unwrap_or_default()
                )
            })?;
            if step <= BigRational::from_integer(0.into()) {
                return Err(format!(
                    "problem '{}': parameter '{}' has non-positive step",
                    problem.id, parameter.symbol
                ));
            }
        }
        if let Value::Rational(value) = &known.value {
            if value < &min || value > &max {
                return Err(format!(
                    "problem '{}': base value of parameter '{}' is outside min..max",
                    problem.id, parameter.symbol
                ));
            }
        }
    }
    Ok(())
}

fn override_text(raw: &JsonValue) -> Option<String> {
    match raw {
        JsonValue::String(text) => Some(text.trim().to_string()),
        JsonValue::Number(number) => Some(number.to_string()),
        _ => None,
    }
}

pub fn apply_parameters(
    problem: &ProblemEntry,
    overrides: &serde_json::Map<String, JsonValue>,
) -> Result<ProblemModel, ProblemLookupError> {
    let mut model = problem.model.clone();
    for (symbol, raw) in overrides {
        let Some(parameter) = problem
            .parameters
            .iter()
            .find(|parameter| &parameter.symbol == symbol)
        else {
            return Err(ProblemLookupError::Invalid(format!(
                "unknown parameter '{symbol}'"
            )));
        };
        let text = override_text(raw).ok_or_else(|| {
            ProblemLookupError::Invalid(format!("parameter '{symbol}' must be a number"))
        })?;
        let value = parse_rational(&text).ok_or_else(|| {
            ProblemLookupError::Invalid(format!(
                "parameter '{symbol}' must be a number, got '{text}'"
            ))
        })?;
        let min = parameter.min.rational().unwrap_or_else(|| BigRational::from_integer(0.into()));
        let max = parameter.max.rational().unwrap_or_else(|| BigRational::from_integer(0.into()));
        if value < min || value > max {
            return Err(ProblemLookupError::Invalid(format!(
                "parameter '{symbol}' value '{text}' is outside {}..{}",
                parameter.min.text(),
                parameter.max.text()
            )));
        }
        if let Some(known) = model
            .knowns
            .iter_mut()
            .find(|known| known.symbol == *symbol)
        {
            known.value = Value::Rational(value);
        }
    }
    Ok(model)
}

pub struct ProblemProbe {
    pub problem_id: String,
    pub parameter: String,
    pub label: String,
    pub value: String,
    pub model: ProblemModel,
}

pub fn parameter_probes(problem: &ProblemEntry) -> Vec<ProblemProbe> {
    let mut probes = Vec::new();
    for parameter in &problem.parameters {
        let base = problem
            .model
            .knowns
            .iter()
            .find(|known| known.symbol == parameter.symbol)
            .and_then(|known| match &known.value {
                Value::Rational(value) => Some(value.clone()),
                _ => None,
            });
        for (edge_name, edge) in [("min", &parameter.min), ("max", &parameter.max)] {
            let Some(edge_value) = edge.rational() else {
                continue;
            };
            if base.as_ref() == Some(&edge_value) {
                continue;
            }
            let mut model = problem.model.clone();
            if let Some(known) = model
                .knowns
                .iter_mut()
                .find(|known| known.symbol == parameter.symbol)
            {
                known.value = Value::Rational(edge_value);
            }
            probes.push(ProblemProbe {
                problem_id: problem.id.clone(),
                parameter: parameter.symbol.clone(),
                label: edge_name.to_string(),
                value: edge.text(),
                model,
            });
        }
    }
    probes
}

#[cfg(test)]
mod tests {
    use super::*;

    fn package_with(problem: ProblemEntry) -> ProblemPackage {
        ProblemPackage {
            package_id: "test.package".to_string(),
            version: "1.0.0".to_string(),
            schema_version: "1.0".to_string(),
            domain: "mathematics".to_string(),
            topic: "arithmetic".to_string(),
            source: None,
            license: None,
            problems: vec![problem],
        }
    }

    fn sample_problem() -> ProblemEntry {
        let model: ProblemModel = serde_json::from_value(serde_json::json!({
            "problem_id": "test-problem-1",
            "domain": "mathematics",
            "topic": "arithmetic",
            "level": "school",
            "language": "ru",
            "knowns": [
                {"symbol": "whole", "value": 200},
                {"symbol": "fraction", "value": "0.75"}
            ],
            "unknowns": [{"symbol": "part"}],
            "equations": [],
            "requested_outputs": ["part"]
        }))
        .expect("model");
        ProblemEntry {
            id: "problem.test.fraction".to_string(),
            title: LocalizedText::new("Дробь от целого", "Дріб від цілого", "Fraction of a whole"),
            statement: LocalizedText::new("Найдите 3/4 от 200.", "Знайдіть 3/4 від 200.", "Find 3/4 of 200."),
            model,
            parameters: vec![ProblemParameter {
                symbol: "whole".to_string(),
                label: None,
                min: ParameterValue::Text("10".to_string()),
                max: ParameterValue::Text("5000".to_string()),
                step: Some(ParameterValue::Text("10".to_string())),
            }],
            expected_answer: Some(BTreeMap::from([("part".to_string(), "150".to_string())])),
            difficulty: Some(1),
            template: None,
            tags: vec![],
        }
    }

    #[test]
    fn validates_package_and_rejects_unknown_parameter_symbol() {
        let mut problem = sample_problem();
        let mut seen = HashSet::new();
        assert!(validate_problem_package(&package_with(problem.clone()), &mut seen).is_ok());

        problem.parameters[0].symbol = "missing".to_string();
        let mut seen = HashSet::new();
        let error = validate_problem_package(&package_with(problem.clone()), &mut seen).unwrap_err();
        assert!(error.contains("not a known symbol"), "{error}");

        problem.parameters[0].symbol = "whole".to_string();
        problem.parameters[0].max = ParameterValue::Text("100".to_string());
        let mut seen = HashSet::new();
        let error = validate_problem_package(&package_with(problem), &mut seen).unwrap_err();
        assert!(error.contains("outside min..max"), "{error}");
    }

    #[test]
    fn apply_parameters_substitutes_value_and_rejects_bounds() {
        let problem = sample_problem();
        let overrides = serde_json::json!({"whole": 400});
        let model = apply_parameters(&problem, overrides.as_object().unwrap()).unwrap();
        assert_eq!(model.knowns[0].value, Value::Rational(BigRational::from_integer(400.into())));

        let out_of_range = serde_json::json!({"whole": 999999});
        let error = apply_parameters(&problem, out_of_range.as_object().unwrap()).unwrap_err();
        assert!(error.message().contains("outside"));

        let unknown = serde_json::json!({"fraction": "0.5"});
        let error = apply_parameters(&problem, unknown.as_object().unwrap()).unwrap_err();
        assert!(error.message().contains("unknown parameter"));
    }
}
