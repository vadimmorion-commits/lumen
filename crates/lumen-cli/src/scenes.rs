use std::collections::{BTreeMap, HashSet};
use std::path::{Path, PathBuf};

use lumen_core::model::ProblemModel;
use lumen_knowledge::LocalizedText;
use serde::{Deserialize, Serialize};
use serde_json::{json, Map, Value as JsonValue};

fn default_schema_version() -> String {
    "1.0".to_string()
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SceneView {
    pub width: u32,
    pub height: u32,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ScenePoint {
    pub x: f64,
    pub y: f64,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SceneShape {
    pub id: String,
    pub kind: String,
    #[serde(default)]
    pub points: Vec<ScenePoint>,
    #[serde(default)]
    pub cx: Option<f64>,
    #[serde(default)]
    pub cy: Option<f64>,
    #[serde(default)]
    pub r: Option<f64>,
    #[serde(default)]
    pub rx: Option<f64>,
    #[serde(default)]
    pub ry: Option<f64>,
    #[serde(default)]
    pub start: Option<f64>,
    #[serde(default)]
    pub end: Option<f64>,
    #[serde(default)]
    pub size: Option<f64>,
    #[serde(default)]
    pub thin: Option<bool>,
    #[serde(default)]
    pub fill: Option<String>,
    #[serde(default)]
    pub dashed: Option<bool>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SceneLabel {
    pub id: String,
    pub text: String,
    pub at: ScenePoint,
    #[serde(default)]
    pub anchor: Option<String>,
    #[serde(default)]
    pub size: Option<u32>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SceneMeasure {
    pub id: String,
    pub symbol: String,
    #[serde(default)]
    pub caption: LocalizedText,
    #[serde(default)]
    pub at: Option<ScenePoint>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SceneFindable {
    pub id: String,
    pub symbol: String,
    #[serde(default)]
    pub label: LocalizedText,
    #[serde(default)]
    pub topic: Option<String>,
    #[serde(default)]
    pub given: BTreeMap<String, JsonValue>,
    #[serde(default)]
    pub equations: Vec<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SceneEntry {
    pub scene_id: String,
    #[serde(default)]
    pub title: LocalizedText,
    #[serde(default)]
    pub description: LocalizedText,
    #[serde(default)]
    pub subject: String,
    pub view: SceneView,
    #[serde(default)]
    pub shapes: Vec<SceneShape>,
    #[serde(default)]
    pub labels: Vec<SceneLabel>,
    #[serde(default)]
    pub measures: Vec<SceneMeasure>,
    #[serde(default)]
    pub findable: Vec<SceneFindable>,
    #[serde(default)]
    pub notes: Option<LocalizedText>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ScenePackage {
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
    pub scenes: Vec<SceneEntry>,
}

#[derive(Clone, Debug, Default, Serialize)]
pub struct SceneLibrary {
    pub packages: Vec<ScenePackage>,
}

pub enum SceneModelError {
    SceneNotFound(String),
    FindableNotFound(String),
    Invalid(String),
}

impl SceneModelError {
    pub fn message(&self) -> &str {
        match self {
            SceneModelError::SceneNotFound(message)
            | SceneModelError::FindableNotFound(message)
            | SceneModelError::Invalid(message) => message,
        }
    }

    pub fn is_not_found(&self) -> bool {
        matches!(
            self,
            SceneModelError::SceneNotFound(_) | SceneModelError::FindableNotFound(_)
        )
    }
}

impl SceneLibrary {
    pub fn scenes(&self) -> impl Iterator<Item = &SceneEntry> {
        self.packages
            .iter()
            .flat_map(|package| package.scenes.iter())
    }

    pub fn scene_count(&self) -> usize {
        self.scenes().count()
    }

    pub fn find(&self, id: &str) -> Option<&SceneEntry> {
        self.scenes().find(|scene| scene.scene_id == id)
    }

    pub fn package_of(&self, scene_id: &str) -> Option<&ScenePackage> {
        self.packages
            .iter()
            .find(|package| package.scenes.iter().any(|scene| scene.scene_id == scene_id))
    }

    pub fn scene_model(
        &self,
        scene_id: &str,
        findable_id: &str,
        given_overrides: Option<&Map<String, JsonValue>>,
        equations_override: Option<&[String]>,
    ) -> Result<ProblemModel, SceneModelError> {
        let package = self
            .package_of(scene_id)
            .ok_or_else(|| SceneModelError::SceneNotFound(format!("unknown scene '{scene_id}'")))?;
        let scene = package
            .scenes
            .iter()
            .find(|scene| scene.scene_id == scene_id)
            .ok_or_else(|| SceneModelError::SceneNotFound(format!("unknown scene '{scene_id}'")))?;
        let findable = scene
            .findable
            .iter()
            .find(|findable| findable.id == findable_id)
            .ok_or_else(|| {
                SceneModelError::FindableNotFound(format!(
                    "unknown findable '{findable_id}' in scene '{scene_id}'"
                ))
            })?;
        build_scene_model(package, scene, findable, given_overrides, equations_override)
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

pub fn load_scene_library(root: &Path) -> Result<SceneLibrary, String> {
    let mut library = SceneLibrary::default();
    let mut seen: HashSet<String> = HashSet::new();
    for domain in crate::DOMAIN_IDS {
        let directory = root.join("scenes").join(domain);
        if !directory.is_dir() {
            continue;
        }
        for path in json_files(&directory)? {
            let text = std::fs::read_to_string(&path)
                .map_err(|error| format!("cannot read {}: {error}", path.display()))?;
            let package: ScenePackage = serde_json::from_str(&text)
                .map_err(|error| format!("{}: {error}", path.display()))?;
            validate_scene_package(&package, &mut seen)
                .map_err(|error| format!("{}: {error}", path.display()))?;
            library.packages.push(package);
        }
    }
    Ok(library)
}

fn is_symbol_text(text: &str) -> bool {
    let mut chars = text.chars();
    match chars.next() {
        Some(first) if first.is_alphabetic() || first == '_' => {}
        _ => return false,
    }
    chars.all(|character| character.is_alphanumeric() || character == '_')
}

fn require_localized(value: &LocalizedText, field: &str, scene_id: &str) -> Result<(), String> {
    for language in ["ru", "uk", "en"] {
        let text = value.get(language).map(str::trim).unwrap_or("");
        if text.is_empty() {
            return Err(format!(
                "scene '{scene_id}': {field}.{language} must not be empty"
            ));
        }
    }
    Ok(())
}

pub fn validate_scene_package(
    package: &ScenePackage,
    seen_ids: &mut HashSet<String>,
) -> Result<(), String> {
    if package.schema_version.trim().is_empty() || !package.schema_version.starts_with('1') {
        return Err(format!(
            "unsupported schema_version '{}'",
            package.schema_version
        ));
    }
    if package.package_id.trim().is_empty()
        || package.domain.trim().is_empty()
        || package.topic.trim().is_empty()
    {
        return Err("package_id, domain and topic must not be empty".to_string());
    }
    if crate::domain_for(&package.domain).is_none() {
        return Err(format!("unknown domain '{}'", package.domain));
    }
    if package.scenes.is_empty() {
        return Err(format!("package '{}' has no scenes", package.package_id));
    }
    for scene in &package.scenes {
        if scene.scene_id.trim().is_empty() {
            return Err(format!(
                "package '{}' has a scene without scene_id",
                package.package_id
            ));
        }
        if !seen_ids.insert(scene.scene_id.clone()) {
            return Err(format!("duplicate scene_id '{}'", scene.scene_id));
        }
        let id = &scene.scene_id;
        require_localized(&scene.title, "title", id)?;
        require_localized(&scene.description, "description", id)?;
        if !matches!(scene.subject.as_str(), "planimetry" | "stereometry") {
            return Err(format!(
                "scene '{id}': subject must be planimetry or stereometry"
            ));
        }
        if scene.view.width == 0 || scene.view.height == 0 {
            return Err(format!("scene '{id}': view size must be positive"));
        }
        if scene.shapes.is_empty() {
            return Err(format!("scene '{id}': at least one shape is required"));
        }
        let mut shape_ids: HashSet<&str> = HashSet::new();
        for shape in &scene.shapes {
            if !shape_ids.insert(shape.id.as_str()) {
                return Err(format!("scene '{id}': duplicate shape id '{}'", shape.id));
            }
            match shape.kind.as_str() {
                "polygon" => {
                    if shape.points.len() < 3 {
                        return Err(format!(
                            "scene '{id}': polygon '{}' needs at least three points",
                            shape.id
                        ));
                    }
                }
                "circle" => {
                    if shape.cx.is_none() || shape.cy.is_none() || shape.r.is_none() {
                        return Err(format!(
                            "scene '{id}': circle '{}' needs cx, cy and r",
                            shape.id
                        ));
                    }
                }
                "ellipse" => {
                    if shape.cx.is_none() || shape.cy.is_none() || shape.rx.is_none() || shape.ry.is_none() {
                        return Err(format!(
                            "scene '{id}': ellipse '{}' needs cx, cy, rx and ry",
                            shape.id
                        ));
                    }
                }
                "arc" => {
                    let radii = shape.r.is_some() || (shape.rx.is_some() && shape.ry.is_some());
                    if shape.cx.is_none() || shape.cy.is_none() || shape.start.is_none() || shape.end.is_none() || !radii {
                        return Err(format!(
                            "scene '{id}': arc '{}' needs cx, cy, start, end and r or rx/ry",
                            shape.id
                        ));
                    }
                }
                "segment" | "arrow" => {
                    if shape.points.len() != 2 {
                        return Err(format!(
                            "scene '{id}': shape '{}' needs exactly two points",
                            shape.id
                        ));
                    }
                }
                "rightAngle" => {
                    if shape.points.len() != 3 {
                        return Err(format!(
                            "scene '{id}': rightAngle '{}' needs exactly three points",
                            shape.id
                        ));
                    }
                }
                "dot" => {
                    if shape.points.is_empty() {
                        return Err(format!(
                            "scene '{id}': dot '{}' needs at least one point",
                            shape.id
                        ));
                    }
                }
                _ => {
                    return Err(format!(
                        "scene '{id}': shape '{}' has unknown kind '{}'",
                        shape.id, shape.kind
                    ));
                }
            }
        }
        let mut label_ids: HashSet<&str> = HashSet::new();
        for label in &scene.labels {
            if !label_ids.insert(label.id.as_str()) {
                return Err(format!("scene '{id}': duplicate label id '{}'", label.id));
            }
            if label.text.trim().is_empty() {
                return Err(format!("scene '{id}': label '{}' has empty text", label.id));
            }
        }
        let mut measure_ids: HashSet<&str> = HashSet::new();
        let mut measure_symbols: HashSet<&str> = HashSet::new();
        for measure in &scene.measures {
            if !measure_ids.insert(measure.id.as_str()) {
                return Err(format!(
                    "scene '{id}': duplicate measure id '{}'",
                    measure.id
                ));
            }
            if !is_symbol_text(&measure.symbol) {
                return Err(format!(
                    "scene '{id}': measure '{}' has invalid symbol '{}'",
                    measure.id, measure.symbol
                ));
            }
            if !measure_symbols.insert(measure.symbol.as_str()) {
                return Err(format!(
                    "scene '{id}': duplicate measure symbol '{}'",
                    measure.symbol
                ));
            }
            require_localized(&measure.caption, "measures.caption", id)?;
        }
        if measure_symbols.is_empty() {
            return Err(format!("scene '{id}': at least one measure is required"));
        }
        if scene.findable.is_empty() {
            return Err(format!("scene '{id}': at least one findable is required"));
        }
        let mut findable_ids: HashSet<&str> = HashSet::new();
        for findable in &scene.findable {
            if !findable_ids.insert(findable.id.as_str()) {
                return Err(format!(
                    "scene '{id}': duplicate findable id '{}'",
                    findable.id
                ));
            }
            if !is_symbol_text(&findable.symbol) {
                return Err(format!(
                    "scene '{id}': findable '{}' has invalid symbol '{}'",
                    findable.id, findable.symbol
                ));
            }
            if !measure_symbols.contains(findable.symbol.as_str()) {
                return Err(format!(
                    "scene '{id}': findable symbol '{}' is not a scene measure",
                    findable.symbol
                ));
            }
            require_localized(&findable.label, "findable.label", id)?;
            if findable.given.is_empty() {
                return Err(format!(
                    "scene '{id}': findable '{}' needs given values",
                    findable.id
                ));
            }
            for (symbol, raw) in &findable.given {
                if !is_symbol_text(symbol) {
                    return Err(format!(
                        "scene '{id}': findable '{}' has invalid given symbol '{symbol}'",
                        findable.id
                    ));
                }
                if symbol == &findable.symbol {
                    return Err(format!(
                        "scene '{id}': findable '{}' cannot give its own target '{}'",
                        findable.id, findable.symbol
                    ));
                }
                if number_value(raw).is_none() {
                    return Err(format!(
                        "scene '{id}': findable '{}' given '{symbol}' must be a positive number",
                        findable.id
                    ));
                }
            }
            if let Some(topic) = &findable.topic {
                if topic.trim().is_empty() {
                    return Err(format!(
                        "scene '{id}': findable '{}' has an empty topic",
                        findable.id
                    ));
                }
            }
            for equation in &findable.equations {
                if equation.trim().is_empty() {
                    return Err(format!(
                        "scene '{id}': findable '{}' has an empty equation",
                        findable.id
                    ));
                }
            }
        }
        if let Some(notes) = &scene.notes {
            require_localized(notes, "notes", id)?;
        }
    }
    Ok(())
}

fn number_value(raw: &JsonValue) -> Option<JsonValue> {
    match raw {
        JsonValue::Number(number) => {
            let value = number.as_f64()?;
            if value > 0.0 {
                Some(raw.clone())
            } else {
                None
            }
        }
        JsonValue::String(text) => {
            let trimmed = text.trim();
            let parsed: f64 = trimmed.parse().ok()?;
            if parsed > 0.0 {
                if parsed.fract() == 0.0 && parsed <= 9_007_199_254_740_992.0 {
                    Some(json!(parsed as i64))
                } else {
                    Some(json!(parsed))
                }
            } else {
                None
            }
        }
        _ => None,
    }
}

fn build_scene_model(
    package: &ScenePackage,
    scene: &SceneEntry,
    findable: &SceneFindable,
    given_overrides: Option<&Map<String, JsonValue>>,
    equations_override: Option<&[String]>,
) -> Result<ProblemModel, SceneModelError> {
    let mut given: BTreeMap<String, JsonValue> = findable.given.clone();
    if let Some(overrides) = given_overrides {
        for (symbol, raw) in overrides {
            given.insert(symbol.clone(), raw.clone());
        }
    }
    let mut knowns = Vec::new();
    for (symbol, raw) in &given {
        if !is_symbol_text(symbol) {
            return Err(SceneModelError::Invalid(format!(
                "invalid symbol '{symbol}'"
            )));
        }
        if symbol == &findable.symbol {
            return Err(SceneModelError::Invalid(format!(
                "symbol '{}' cannot be both given and sought",
                findable.symbol
            )));
        }
        let value = number_value(raw).ok_or_else(|| {
            SceneModelError::Invalid(format!("value for '{symbol}' must be a positive number"))
        })?;
        knowns.push(json!({"symbol": symbol, "value": value}));
    }
    let equation_list: Vec<String> = match equations_override {
        Some(list) => list
            .iter()
            .map(|line| line.trim().to_string())
            .filter(|line| !line.is_empty())
            .collect(),
        None => findable.equations.clone(),
    };
    let topic = findable
        .topic
        .as_deref()
        .map(str::trim)
        .filter(|topic| !topic.is_empty())
        .unwrap_or(package.topic.as_str());
    let model_json = json!({
        "problem_id": scene.scene_id,
        "domain": package.domain,
        "topic": topic,
        "level": "school",
        "language": "ru",
        "knowns": knowns,
        "unknowns": [{"symbol": findable.symbol}],
        "equations": equation_list,
        "requested_outputs": [findable.symbol],
    });
    let model: ProblemModel = serde_json::from_value(model_json)
        .map_err(|error| SceneModelError::Invalid(format!("invalid model: {error}")))?;
    model
        .validate()
        .map_err(|error| SceneModelError::Invalid(format!("invalid model: {error}")))?;
    Ok(model)
}

pub fn scenes_payload(library: &SceneLibrary) -> JsonValue {
    let mut by_topic: BTreeMap<String, JsonValue> = BTreeMap::new();
    for package in &library.packages {
        let entry = by_topic
            .entry(package.topic.clone())
            .or_insert_with(|| json!({"topic": package.topic, "scenes": []}));
        if let Some(scenes) = entry.get_mut("scenes").and_then(JsonValue::as_array_mut) {
            for scene in &package.scenes {
                scenes.push(json!({
                    "scene_id": scene.scene_id,
                    "title": scene.title,
                    "description": scene.description,
                    "subject": scene.subject,
                    "topic": package.topic,
                    "view": scene.view,
                    "shapes": scene.shapes,
                    "labels": scene.labels,
                    "measures": scene.measures,
                    "findable": scene.findable,
                    "notes": scene.notes,
                }));
            }
        }
    }
    json!({
        "topics": by_topic.into_values().collect::<Vec<_>>(),
        "total": library.scene_count(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn sample_library() -> SceneLibrary {
        let package: ScenePackage = serde_json::from_value(json!({
            "package_id": "scenes.test",
            "version": "1.0.0",
            "schema_version": "1.0",
            "domain": "mathematics",
            "topic": "geometry_planimetry",
            "scenes": [{
                "scene_id": "scene.test_rectangle",
                "title": {"ru": "Прямоугольник", "uk": "Прямокутник", "en": "Rectangle"},
                "description": {"ru": "Сцена", "uk": "Сцена", "en": "Scene"},
                "subject": "planimetry",
                "view": {"width": 400, "height": 300},
                "shapes": [{"id": "rect", "kind": "polygon", "points": [{"x": 0, "y": 0}, {"x": 10, "y": 0}, {"x": 10, "y": 10}, {"x": 0, "y": 10}]}],
                "labels": [],
                "measures": [
                    {"id": "m-a", "symbol": "a", "caption": {"ru": "a", "uk": "a", "en": "a"}},
                    {"id": "m-b", "symbol": "b", "caption": {"ru": "b", "uk": "b", "en": "b"}},
                    {"id": "m-S", "symbol": "S", "caption": {"ru": "S", "uk": "S", "en": "S"}}
                ],
                "findable": [
                    {"id": "f-S", "symbol": "S", "label": {"ru": "Найти S", "uk": "Знайти S", "en": "Find S"}, "given": {"a": 4, "b": 6}, "equations": ["S = a * b"]},
                    {"id": "f-a", "symbol": "a", "label": {"ru": "Найти a", "uk": "Знайти a", "en": "Find a"}, "given": {"b": 6, "S": 24}, "equations": ["S = a * b"]}
                ]
            }]
        }))
        .expect("sample package");
        let mut seen = HashSet::new();
        validate_scene_package(&package, &mut seen).expect("valid package");
        SceneLibrary { packages: vec![package] }
    }

    #[test]
    fn scene_model_builds_from_findable_and_overrides() {
        let library = sample_library();
        let model = library
            .scene_model("scene.test_rectangle", "f-S", None, None)
            .ok()
            .expect("model");
        assert_eq!(model.knowns.len(), 2);
        assert_eq!(model.unknowns.len(), 1);
        assert_eq!(model.requested_outputs, vec!["S".to_string()]);
        assert_eq!(model.equations.len(), 1);
        assert_eq!(model.topic, "geometry_planimetry");

        let mut overrides = Map::new();
        overrides.insert("a".to_string(), json!("5"));
        overrides.insert("b".to_string(), json!(3));
        let model = library
            .scene_model("scene.test_rectangle", "f-S", Some(&overrides), None)
            .ok()
            .expect("model with overrides");
        assert_eq!(model.knowns.len(), 2);
    }

    #[test]
    fn scene_model_rejects_bad_requests() {
        let library = sample_library();
        assert!(matches!(
            library.scene_model("scene.missing", "f-S", None, None),
            Err(SceneModelError::SceneNotFound(_))
        ));
        assert!(matches!(
            library.scene_model("scene.test_rectangle", "f-nope", None, None),
            Err(SceneModelError::FindableNotFound(_))
        ));
        let mut overrides = Map::new();
        overrides.insert("a".to_string(), json!(-2));
        assert!(matches!(
            library.scene_model("scene.test_rectangle", "f-S", Some(&overrides), None),
            Err(SceneModelError::Invalid(_))
        ));
        let mut overrides = Map::new();
        overrides.insert("S".to_string(), json!(4));
        assert!(matches!(
            library.scene_model("scene.test_rectangle", "f-S", Some(&overrides), None),
            Err(SceneModelError::Invalid(_))
        ));
        let empty: Vec<String> = Vec::new();
        let model = library
            .scene_model("scene.test_rectangle", "f-S", None, Some(&empty))
            .ok()
            .expect("rule-based model without equations");
        assert!(model.equations.is_empty());
    }

    #[test]
    fn scene_model_accepts_equation_override() {
        let library = sample_library();
        let model = library
            .scene_model(
                "scene.test_rectangle",
                "f-S",
                None,
                Some(&["P = 2 * (a + b)".to_string()]),
            )
            .ok()
            .expect("model");
        assert_eq!(
            model.equations,
            vec![lumen_core::model::EquationSpec::Text(
                "P = 2 * (a + b)".to_string()
            )]
        );
        assert_eq!(model.requested_outputs, vec!["S".to_string()]);
    }
}
