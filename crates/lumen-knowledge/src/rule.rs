use std::collections::BTreeMap;

use lumen_expr::DimEnv;
use lumen_units::Dimension;
use serde::{Deserialize, Serialize};
use serde_json::Value as JsonValue;

use crate::error::KnowledgeError;

pub fn default_value_type() -> String {
    "scalar".to_string()
}

pub fn default_rule_kind() -> String {
    "derive".to_string()
}

pub const ALLOWED_VALUE_TYPES: [&str; 6] = [
    "scalar",
    "number",
    "integer",
    "real",
    "angle",
    "dimensionless",
];

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct DimensionedSymbol {
    pub symbol: String,
    #[serde(rename = "type", default = "default_value_type")]
    pub value_type: String,
    #[serde(default)]
    pub dimension: Option<String>,
    #[serde(default)]
    pub description: String,
    #[serde(default = "default_invertible")]
    pub invertible: bool,
}

pub fn default_invertible() -> bool {
    true
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct GoldenExample {
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub inputs: BTreeMap<String, JsonValue>,
    #[serde(default)]
    pub expected: BTreeMap<String, JsonValue>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Rule {
    pub id: String,
    pub version: u32,
    pub domain: String,
    pub topic: String,
    #[serde(default)]
    pub level: Vec<String>,
    #[serde(default = "default_rule_kind")]
    pub kind: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub inputs: Vec<DimensionedSymbol>,
    #[serde(default)]
    pub outputs: Vec<DimensionedSymbol>,
    #[serde(default)]
    pub expression: String,
    #[serde(default)]
    pub preconditions: Vec<String>,
    #[serde(default)]
    pub constraints: Vec<String>,
    #[serde(default)]
    pub inverse_forms: Vec<String>,
    #[serde(default)]
    pub verification: Vec<String>,
    #[serde(default)]
    pub explanation_key: String,
    #[serde(default)]
    pub explanation_data: JsonValue,
    #[serde(default)]
    pub golden_examples: Vec<GoldenExample>,
    #[serde(default)]
    pub depends_on: Vec<String>,
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub source: String,
    #[serde(default)]
    pub license: String,
}

impl Rule {
    pub fn symbol_spec(&self, symbol: &str) -> Option<&DimensionedSymbol> {
        self.inputs
            .iter()
            .chain(self.outputs.iter())
            .find(|spec| spec.symbol == symbol)
    }

    pub fn all_symbols(&self) -> Vec<String> {
        let mut names: Vec<String> = self
            .inputs
            .iter()
            .chain(self.outputs.iter())
            .map(|spec| spec.symbol.clone())
            .collect();
        names.sort();
        names.dedup();
        names
    }

    pub fn output_symbols(&self) -> Vec<String> {
        self.outputs.iter().map(|spec| spec.symbol.clone()).collect()
    }

    pub fn input_symbols(&self) -> Vec<String> {
        self.inputs.iter().map(|spec| spec.symbol.clone()).collect()
    }

    pub fn declared_dimension(&self, symbol: &str) -> Option<Dimension> {
        let spec = self.symbol_spec(symbol)?;
        Some(declared_dimension(spec).unwrap_or_else(|_| Dimension::dimensionless()))
    }

    pub fn dim_env(&self) -> Result<DimEnv, KnowledgeError> {
        let mut env = DimEnv::new();
        for spec in self.inputs.iter().chain(self.outputs.iter()) {
            let dimension = declared_dimension(spec)
                .map_err(|message| KnowledgeError::rule(self.id.clone(), message))?;
            env.insert(spec.symbol.clone(), dimension);
        }
        Ok(env)
    }
}

pub fn declared_dimension(spec: &DimensionedSymbol) -> Result<Dimension, String> {
    match spec.dimension.as_deref() {
        None | Some("") | Some("scalar") | Some("dimensionless") => {
            if spec.value_type == "angle" {
                Dimension::base("angle").map_err(|error| error.to_string())
            } else {
                Ok(Dimension::dimensionless())
            }
        }
        Some(raw) => Dimension::parse(raw).map_err(|error| format!("invalid dimension '{raw}': {error}")),
    }
}
