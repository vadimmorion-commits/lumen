use std::collections::HashSet;

use lumen_units::{Dimension, UnitRegistry};
use serde::{Deserialize, Serialize};

use crate::error::{FailureReason, LumenError, LumenResult};
use crate::value::Value;

fn default_schema_version() -> String {
    "1.0".into()
}

fn default_origin() -> Origin {
    Origin::UserInput
}

fn default_quantity_kind() -> QuantityKind {
    QuantityKind::Scalar
}

fn default_confidence_status() -> ConfidenceStatus {
    ConfidenceStatus::Parsed
}

fn default_expected_type() -> String {
    "scalar".into()
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Origin {
    #[serde(alias = "user")]
    UserInput,
    Derived,
    Constant,
    Assumption,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum QuantityKind {
    Scalar,
    Vector,
    Matrix,
    Angle,
    Ratio,
    Symbolic,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConfidenceStatus {
    Parsed,
    Confirmed,
    Derived,
    Uncertain,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Quantity {
    #[serde(default)]
    pub id: Option<String>,
    pub symbol: String,
    pub value: Value,
    #[serde(default)]
    pub unit: Option<String>,
    #[serde(default)]
    pub dimension: Option<String>,
    #[serde(default = "default_quantity_kind")]
    pub kind: QuantityKind,
    #[serde(default = "default_origin", alias = "source")]
    pub origin: Origin,
    #[serde(default = "default_confidence_status")]
    pub confidence_status: ConfidenceStatus,
}

impl Quantity {
    pub fn effective_id(&self) -> String {
        self.id
            .clone()
            .unwrap_or_else(|| format!("fact-{}", self.symbol))
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Unknown {
    pub symbol: String,
    #[serde(
        default = "default_expected_type",
        alias = "type",
        alias = "expected_type"
    )]
    pub expected_type: String,
    #[serde(default, alias = "dimension")]
    pub expected_dimension: Option<String>,
    #[serde(default)]
    pub constraints: Vec<Constraint>,
    #[serde(default)]
    pub allowed_domain: Option<String>,
    #[serde(default)]
    pub tolerance: Option<f64>,
    #[serde(default)]
    pub completion_criterion: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct StructuredEquation {
    #[serde(default)]
    pub id: Option<String>,
    #[serde(default)]
    pub expression: Option<String>,
    #[serde(default)]
    pub lhs: Option<String>,
    #[serde(default)]
    pub rhs: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum EquationSpec {
    Text(String),
    Structured(StructuredEquation),
}

impl EquationSpec {
    pub fn text(&self) -> Result<String, LumenError> {
        match self {
            EquationSpec::Text(text) => Ok(text.clone()),
            EquationSpec::Structured(structured) => {
                if let Some(expression) = &structured.expression {
                    if !expression.trim().is_empty() {
                        return Ok(expression.clone());
                    }
                }
                match (&structured.lhs, &structured.rhs) {
                    (Some(lhs), Some(rhs)) if !lhs.trim().is_empty() && !rhs.trim().is_empty() => {
                        Ok(format!("{lhs} = {rhs}"))
                    }
                    _ => Err(LumenError::invalid_model(
                        "structured equation requires expression or lhs/rhs",
                    )),
                }
            }
        }
    }

    pub fn id(&self) -> Option<&str> {
        match self {
            EquationSpec::Text(_) => None,
            EquationSpec::Structured(structured) => structured.id.as_deref(),
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Constraint {
    #[serde(default)]
    pub id: Option<String>,
    #[serde(default)]
    pub symbol: Option<String>,
    #[serde(default, alias = "type")]
    pub kind: String,
    #[serde(default)]
    pub expression: Option<String>,
    #[serde(default)]
    pub lower: Option<Value>,
    #[serde(default)]
    pub upper: Option<Value>,
    #[serde(default)]
    pub value: Option<Value>,
    #[serde(default)]
    pub inclusive: Option<bool>,
    #[serde(default)]
    pub description: Option<String>,
}

impl Constraint {
    pub fn new(symbol: impl Into<String>, kind: impl Into<String>) -> Self {
        Self {
            id: None,
            symbol: Some(symbol.into()),
            kind: kind.into(),
            expression: None,
            lower: None,
            upper: None,
            value: None,
            inclusive: None,
            description: None,
        }
    }

    pub fn inequality(expression: impl Into<String>) -> Self {
        Self {
            id: None,
            symbol: None,
            kind: "inequality".into(),
            expression: Some(expression.into()),
            lower: None,
            upper: None,
            value: None,
            inclusive: None,
            description: None,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Assumption {
    #[serde(default)]
    pub id: Option<String>,
    #[serde(default)]
    pub description: String,
    #[serde(default, alias = "source")]
    pub origin: Option<String>,
    #[serde(default)]
    pub expression: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Ambiguity {
    #[serde(default)]
    pub id: Option<String>,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub options: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ProblemModel {
    #[serde(default = "default_schema_version")]
    pub schema_version: String,
    pub problem_id: String,
    pub domain: String,
    pub topic: String,
    pub level: String,
    pub language: String,
    pub knowns: Vec<Quantity>,
    pub unknowns: Vec<Unknown>,
    #[serde(default)]
    pub equations: Vec<EquationSpec>,
    #[serde(default)]
    pub inequalities: Vec<String>,
    #[serde(default)]
    pub constraints: Vec<Constraint>,
    #[serde(default)]
    pub assumptions: Vec<Assumption>,
    #[serde(default)]
    pub ambiguities: Vec<Ambiguity>,
    pub requested_outputs: Vec<String>,
}

impl ProblemModel {
    pub fn from_json(input: &str) -> LumenResult<Self> {
        let model: ProblemModel = serde_json::from_str(input)
            .map_err(|error| LumenError::invalid_model(format!("invalid JSON model: {error}")))?;
        model.validate()?;
        Ok(model)
    }

    pub fn to_json(&self) -> LumenResult<String> {
        serde_json::to_string_pretty(self)
            .map_err(|error| LumenError::Internal(format!("serialization failed: {error}")))
    }

    pub fn validate(&self) -> LumenResult<()> {
        if self.schema_version.trim().is_empty() || !self.schema_version.starts_with('1') {
            return Err(LumenError::invalid_model(format!(
                "unsupported schema_version '{}'",
                self.schema_version
            )));
        }
        require_non_empty("problem_id", &self.problem_id)?;
        require_non_empty("domain", &self.domain)?;
        require_non_empty("topic", &self.topic)?;
        require_non_empty("level", &self.level)?;
        require_non_empty("language", &self.language)?;
        if self.requested_outputs.is_empty() {
            return Err(LumenError::invalid_model(
                "requested_outputs must contain at least one symbol",
            ));
        }

        let registry = UnitRegistry::si();
        let mut known_symbols = HashSet::new();
        for known in &self.knowns {
            require_non_empty("knowns.symbol", &known.symbol)?;
            if !known_symbols.insert(known.symbol.clone()) {
                return Err(LumenError::invalid_model(format!(
                    "duplicate known symbol '{}'",
                    known.symbol
                )));
            }
            let unit_dimension = match &known.unit {
                Some(unit) => {
                    require_non_empty("knowns.unit", unit)?;
                    Some(
                        registry
                            .parse(unit)
                            .map_err(|error| {
                                LumenError::invalid_model(format!(
                                    "known '{}' has invalid unit '{unit}': {error}",
                                    known.symbol
                                ))
                            })?
                            .dimension,
                    )
                }
                None => None,
            };
            let explicit_dimension = match &known.dimension {
                Some(dimension) => {
                    require_non_empty("knowns.dimension", dimension)?;
                    Some(
                        Dimension::parse(dimension)
                            .map_err(|error| {
                                LumenError::invalid_model(format!(
                                    "known '{}' has invalid dimension '{dimension}': {error}",
                                    known.symbol
                                ))
                            })?,
                    )
                }
                None => None,
            };
            if let (Some(from_unit), Some(explicit)) = (unit_dimension, explicit_dimension) {
                if from_unit != explicit {
                    return Err(LumenError::invalid_model(format!(
                        "known '{}' unit dimension {from_unit} disagrees with declared dimension {explicit}",
                        known.symbol
                    )));
                }
            }
        }

        let mut unknown_symbols = HashSet::new();
        for unknown in &self.unknowns {
            require_non_empty("unknowns.symbol", &unknown.symbol)?;
            if !unknown_symbols.insert(unknown.symbol.clone()) {
                return Err(LumenError::invalid_model(format!(
                    "duplicate unknown symbol '{}'",
                    unknown.symbol
                )));
            }
            if let Some(dimension) = &unknown.expected_dimension {
                require_non_empty("unknowns.expected_dimension", dimension)?;
                Dimension::parse(dimension).map_err(|error| {
                    LumenError::invalid_model(format!(
                        "unknown '{}' has invalid dimension '{dimension}': {error}",
                        unknown.symbol
                    ))
                })?;
            }
            for constraint in &unknown.constraints {
                validate_constraint(constraint)?;
            }
        }

        for output in &self.requested_outputs {
            require_non_empty("requested_outputs", output)?;
            if !unknown_symbols.contains(output) && !known_symbols.contains(output) {
                return Err(LumenError::invalid_model(format!(
                    "requested output '{output}' is not declared as known or unknown"
                )));
            }
        }

        for equation in &self.equations {
            let text = equation.text()?;
            require_non_empty("equations", &text)?;
        }
        for inequality in &self.inequalities {
            require_non_empty("inequalities", inequality)?;
        }
        for constraint in &self.constraints {
            validate_constraint(constraint)?;
        }
        if !self.ambiguities.is_empty() {
            let unresolved = self
                .ambiguities
                .iter()
                .map(|ambiguity| ambiguity.description.clone())
                .filter(|description| !description.trim().is_empty())
                .collect::<Vec<_>>();
            if !unresolved.is_empty() {
                return Err(LumenError::Failure(FailureReason::Ambiguity(
                    unresolved.join("; "),
                )));
            }
        }
        Ok(())
    }

    pub fn equation_texts(&self) -> LumenResult<Vec<String>> {
        self.equations
            .iter()
            .map(EquationSpec::text)
            .collect::<Result<Vec<_>, _>>()
    }
}

fn validate_constraint(constraint: &Constraint) -> LumenResult<()> {
    require_non_empty("constraint.kind", &constraint.kind)?;
    if constraint.expression.is_none()
        && constraint.value.is_none()
        && constraint.lower.is_none()
        && constraint.upper.is_none()
        && constraint.symbol.is_none()
    {
        return Err(LumenError::invalid_model(
            "constraint must specify symbol, expression, value, or bounds",
        ));
    }
    Ok(())
}

fn require_non_empty(field: &str, value: &str) -> LumenResult<()> {
    if value.trim().is_empty() {
        return Err(LumenError::invalid_model(format!(
            "required field '{field}' is missing or empty"
        )));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE: &str = r#"{
      "problem_id": "problem-0001",
      "domain": "physics",
      "topic": "kinematics",
      "level": "school",
      "language": "ru",
      "knowns": [
        {"symbol": "v", "value": 20, "unit": "m/s", "source": "user_input"},
        {"symbol": "t", "value": 5, "unit": "s", "source": "user_input"}
      ],
      "unknowns": [{"symbol": "s", "expected_dimension": "length"}],
      "equations": [],
      "constraints": [],
      "assumptions": [],
      "ambiguities": [],
      "requested_outputs": ["s"]
    }"#;

    #[test]
    fn deserializes_and_roundtrips_model_example() {
        let model = ProblemModel::from_json(SAMPLE).unwrap();
        assert_eq!(model.schema_version, "1.0");
        assert_eq!(model.knowns.len(), 2);
        let json = model.to_json().unwrap();
        let back = ProblemModel::from_json(&json).unwrap();
        assert_eq!(model, back);
    }

    #[test]
    fn rejects_missing_required_fields() {
        let missing_problem_id = SAMPLE.replace("\"problem_id\": \"problem-0001\",", "");
        assert!(ProblemModel::from_json(&missing_problem_id).is_err());

        let missing_unknowns = r#"{
          "problem_id": "p", "domain": "math", "topic": "t", "level": "school",
          "language": "en", "knowns": [], "requested_outputs": []
        }"#;
        assert!(ProblemModel::from_json(missing_unknowns).is_err());
    }

    #[test]
    fn rejects_bad_units_and_dimensions() {
        let bad_unit = SAMPLE.replace("\"m/s\"", "\"furlong/fortnight\"");
        assert!(ProblemModel::from_json(&bad_unit).is_err());
        let mismatch = SAMPLE.replace(
            "\"unit\": \"m/s\", \"source\"",
            "\"unit\": \"m/s\", \"dimension\": \"mass\", \"source\"",
        );
        assert!(ProblemModel::from_json(&mismatch).is_err());
    }
}
