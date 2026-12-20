use std::fs;
use std::path::Path;

use lumen_core::domain::OperationSpec;

use crate::concept::ConceptPackage;
use crate::error::KnowledgeError;
use crate::explanation::ExplanationPackage;
use crate::package::{KnowledgeSnapshot, RulePackage};

pub fn load_package(path: &Path, allowed_operations: &[OperationSpec]) -> Result<RulePackage, KnowledgeError> {
    let text = fs::read_to_string(path)
        .map_err(|error| KnowledgeError::Io(format!("{}: {error}", path.display())))?;
    let package: RulePackage = serde_json::from_str(&text)
        .map_err(|error| KnowledgeError::Json(format!("{}: {error}", path.display())))?;
    crate::validate::validate_package(&package, allowed_operations)?;
    Ok(package)
}

pub fn load_knowledge_dir(
    dir: &Path,
    allowed_operations: &[OperationSpec],
) -> Result<KnowledgeSnapshot, KnowledgeError> {
    let mut packages = Vec::new();
    for path in json_files(dir)? {
        packages.push(load_package(&path, allowed_operations)?);
    }
    KnowledgeSnapshot::from_packages(packages)
}

pub fn load_concept_package(path: &Path) -> Result<ConceptPackage, KnowledgeError> {
    let text = fs::read_to_string(path)
        .map_err(|error| KnowledgeError::Io(format!("{}: {error}", path.display())))?;
    let package: ConceptPackage = serde_json::from_str(&text)
        .map_err(|error| KnowledgeError::Json(format!("{}: {error}", path.display())))?;
    crate::validate::validate_concept_package(&package)?;
    Ok(package)
}

pub fn load_concepts_dir(dir: &Path) -> Result<Vec<ConceptPackage>, KnowledgeError> {
    let mut packages = Vec::new();
    for path in json_files(dir)? {
        packages.push(load_concept_package(&path)?);
    }
    Ok(packages)
}

pub fn load_explanation_package(path: &Path) -> Result<ExplanationPackage, KnowledgeError> {
    let text = fs::read_to_string(path)
        .map_err(|error| KnowledgeError::Io(format!("{}: {error}", path.display())))?;
    let package: ExplanationPackage = serde_json::from_str(&text)
        .map_err(|error| KnowledgeError::Json(format!("{}: {error}", path.display())))?;
    crate::validate::validate_explanation_package(&package)?;
    Ok(package)
}

pub fn load_explanations_dir(dir: &Path) -> Result<Vec<ExplanationPackage>, KnowledgeError> {
    let mut packages = Vec::new();
    for path in json_files(dir)? {
        packages.push(load_explanation_package(&path)?);
    }
    Ok(packages)
}

pub fn json_files(dir: &Path) -> Result<Vec<std::path::PathBuf>, KnowledgeError> {
    let mut paths = Vec::new();
    let entries = fs::read_dir(dir)
        .map_err(|error| KnowledgeError::Io(format!("{}: {error}", dir.display())))?;
    for entry in entries {
        let entry = entry
            .map_err(|error| KnowledgeError::Io(format!("{}: {error}", dir.display())))?;
        let path = entry.path();
        if path.extension().and_then(|ext| ext.to_str()) == Some("json") && path.is_file() {
            paths.push(path);
        }
    }
    paths.sort();
    Ok(paths)
}
