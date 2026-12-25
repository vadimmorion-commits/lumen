use std::collections::{BTreeMap, BTreeSet};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::path::Path;
use std::process::Command;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use lumen_core::limits::Limits;
use lumen_core::model::ProblemModel;
use lumen_core::trace::VerificationStatus;
use lumen_explain::{
    explain, explain_concept, explain_detail, explain_with_scaffold, normalize_language,
    tutorial_check_step, tutorial_hint, tutorial_solution, Angle, Depth, ExplainOptions,
    TutorialProposal,
};
use lumen_knowledge::KnowledgeSnapshot;
use serde_json::{json, Value as JsonValue};

use crate::golden::{golden_files, GoldenCase, GoldenFile};
use crate::problems::{apply_parameters, load_problem_library, ProblemLibrary};
use crate::scenes::{load_scene_library, scenes_payload, SceneLibrary};
use crate::{
    domain_for_id, domain_for_problem, load_all_knowledge, solve_and_verify, status_label,
    SolveOutcome, DOMAIN_IDS,
};

pub const DEFAULT_PORT: u16 = 4317;
const PORT_ATTEMPTS: u16 = 20;
pub const SHUTDOWN_GRACE: Duration = Duration::from_millis(2500);
const MAX_HEADER_BYTES: usize = 64 * 1024;
const MAX_BODY_BYTES: usize = 256 * 1024;

const INDEX_HTML: &str = include_str!("../../../ui/index.html");
const STYLES_CSS: &str = include_str!("../../../ui/styles.css");
const APP_JS: &str = include_str!("../../../ui/app.js");
const ART_PLATES_JS: &str = include_str!("../../../ui/art-plates.js");
const MATHCAD_JS: &str = include_str!("../../../ui/mathcad.js");
const HELP_JSON: &str = include_str!("../../../ui/help.json");
const HELP_UK_JSON: &str = include_str!("../../../ui/help.uk.json");
const HELP_EN_JSON: &str = include_str!("../../../ui/help.en.json");
const FAVICON_SVG: &str = include_str!("../../../ui/favicon.svg");

const TOPIC_ORDER: [&str; 38] = [
    "arithmetic",
    "algebra",
    "geometry_planimetry",
    "geometry_stereometry",
    "fractions",
    "percent",
    "powers_roots",
    "sequences",
    "trigonometry",
    "word_problems",
    "derivatives",
    "integrals",
    "math_analysis",
    "kinematics",
    "dynamics",
    "conservation_laws",
    "mechanics",
    "fluids",
    "work_energy",
    "thermal",
    "electricity",
    "electrostatics",
    "circuits",
    "molecular_physics",
    "thermodynamics",
    "optics",
    "mole",
    "solutions",
    "stoichiometry",
    "gases",
    "classes",
    "redox",
    "periodic_law",
    "chemical_bond",
    "kinetics",
    "chemical_thermodynamics",
    "analytical_chemistry",
    "coordination",
];

#[derive(Debug, Default)]
struct ServerActivity {
    last_request: Option<Instant>,
    shutdown_requested: Option<Instant>,
}

pub struct AppState {
    knowledge: KnowledgeSnapshot,
    examples: Vec<GoldenCase>,
    problems: ProblemLibrary,
    scenes: SceneLibrary,
    bootstrap: JsonValue,
    activity: Mutex<ServerActivity>,
}

impl AppState {
    pub fn load(root: &Path) -> Result<Self, String> {
        let knowledge = load_all_knowledge(root)
            .map_err(|error| format!("cannot load domain knowledge: {error}"))?;
        let mut examples = Vec::new();
        for path in golden_files(root)? {
            let text = std::fs::read_to_string(&path)
                .map_err(|error| format!("cannot read {}: {error}", path.display()))?;
            let golden: GoldenFile = serde_json::from_str(&text)
                .map_err(|error| format!("cannot parse {}: {error}", path.display()))?;
            examples.extend(golden.cases);
        }
        let problems = load_problem_library(root)
            .map_err(|error| format!("cannot load problem library: {error}"))?;
        let scenes = load_scene_library(root)
            .map_err(|error| format!("cannot load scene library: {error}"))?;
        let bootstrap = build_bootstrap(&knowledge, &examples, &problems, &scenes);
        Ok(Self {
            knowledge,
            examples,
            problems,
            scenes,
            bootstrap,
            activity: Mutex::new(ServerActivity::default()),
        })
    }

    fn example(&self, id: &str) -> Option<&GoldenCase> {
        self.examples.iter().find(|case| case.id == id)
    }

    fn touch_at(&self, now: Instant) {
        if let Ok(mut activity) = self.activity.lock() {
            activity.last_request = Some(now);
            if activity
                .shutdown_requested
                .map(|requested| now > requested)
                .unwrap_or(false)
            {
                activity.shutdown_requested = None;
            }
        }
    }

    fn touch(&self) {
        self.touch_at(Instant::now());
    }

    fn request_shutdown(&self) {
        if let Ok(mut activity) = self.activity.lock() {
            if activity.shutdown_requested.is_none() {
                activity.shutdown_requested = Some(Instant::now());
            }
        }
    }

    fn should_exit_at(&self, now: Instant) -> bool {
        let Ok(activity) = self.activity.lock() else {
            return false;
        };
        let Some(requested) = activity.shutdown_requested else {
            return false;
        };
        let quiet_since_close = activity
            .last_request
            .map(|last| last <= requested)
            .unwrap_or(true);
        quiet_since_close && now.duration_since(requested) >= SHUTDOWN_GRACE
    }
}

fn topic_root(topic: &str) -> &str {
    topic.split('.').next().unwrap_or(topic)
}

fn topic_label(topic: &str) -> JsonValue {
    match topic_root(topic) {
        "arithmetic" => json!({"ru": "Арифметика", "uk": "Арифметика", "en": "Arithmetic"}),
        "algebra" => json!({"ru": "Алгебра", "uk": "Алгебра", "en": "Algebra"}),
        "geometry_planimetry" => {
            json!({"ru": "Планиметрия", "uk": "Планіметрія", "en": "Plane geometry"})
        }
        "geometry_stereometry" => {
            json!({"ru": "Стереометрия", "uk": "Стереометрія", "en": "Solid geometry"})
        }
        "fractions" => json!({"ru": "Дроби", "uk": "Дроби", "en": "Fractions"}),
        "percent" => json!({"ru": "Проценты", "uk": "Відсотки", "en": "Percent"}),
        "powers_roots" => {
            json!({"ru": "Степени и корни", "uk": "Степені та корені", "en": "Powers and roots"})
        }
        "sequences" => json!({"ru": "Прогрессии", "uk": "Прогресії", "en": "Progressions"}),
        "trigonometry" => {
            json!({"ru": "Тригонометрия", "uk": "Тригонометрія", "en": "Trigonometry"})
        }
        "word_problems" => {
            json!({"ru": "Текстовые задачи", "uk": "Текстові задачі", "en": "Word problems"})
        }
        "kinematics" => json!({"ru": "Кинематика", "uk": "Кінематика", "en": "Kinematics"}),
        "dynamics" => json!({"ru": "Динамика", "uk": "Динаміка", "en": "Dynamics"}),
        "conservation_laws" => json!({
            "ru": "Законы сохранения",
            "uk": "Закони збереження",
            "en": "Conservation laws"
        }),
        "mechanics" => json!({"ru": "Механика", "uk": "Механіка", "en": "Mechanics"}),
        "fluids" => json!({"ru": "Жидкости", "uk": "Рідини", "en": "Fluids"}),
        "work_energy" => {
            json!({"ru": "Работа и энергия", "uk": "Робота та енергія", "en": "Work and energy"})
        }
        "thermal" => {
            json!({"ru": "Тепловые явления", "uk": "Теплові явища", "en": "Thermal phenomena"})
        }
        "electricity" => json!({"ru": "Электричество", "uk": "Електрика", "en": "Electricity"}),
        "electrostatics" => json!({"ru": "Электростатика", "uk": "Електростатика", "en": "Electrostatics"}),
        "circuits" => json!({"ru": "Электрические цепи", "uk": "Електричні кола", "en": "Electric circuits"}),
        "molecular_physics" => json!({
            "ru": "Молекулярная физика",
            "uk": "Молекулярна фізика",
            "en": "Molecular physics"
        }),
        "thermodynamics" => json!({
            "ru": "Термодинамика",
            "uk": "Термодинаміка",
            "en": "Thermodynamics"
        }),
        "optics" => json!({"ru": "Оптика", "uk": "Оптика", "en": "Optics"}),
        "magnetism" => json!({"ru": "Магнетизм", "uk": "Магнетизм", "en": "Magnetism"}),
        "waves" => json!({"ru": "Волны", "uk": "Хвилі", "en": "Waves"}),
        "quantum" => {
            json!({"ru": "Квантовая физика", "uk": "Квантова фізика", "en": "Quantum physics"})
        }
        "particles" => {
            json!({"ru": "Физика частиц", "uk": "Фізика частинок", "en": "Particle physics"})
        }
        "relativity" => json!({
            "ru": "Теория относительности",
            "uk": "Теорія відносності",
            "en": "Relativity"
        }),
        "oscillations_ac" => json!({
            "ru": "Колебания и переменный ток",
            "uk": "Коливання та змінний струм",
            "en": "Oscillations and AC"
        }),
        "atomic_nuclear" => json!({
            "ru": "Атомная и ядерная физика",
            "uk": "Атомна та ядерна фізика",
            "en": "Atomic and nuclear physics"
        }),
        "quantum_mechanics" => json!({
            "ru": "Квантовая механика",
            "uk": "Квантова механіка",
            "en": "Quantum mechanics"
        }),
        "statistical_physics" => json!({
            "ru": "Статистическая физика",
            "uk": "Статистична фізика",
            "en": "Statistical physics"
        }),
        "electrodynamics" => json!({
            "ru": "Электродинамика",
            "uk": "Електродинаміка",
            "en": "Electrodynamics"
        }),
        "mole" => json!({"ru": "Количество вещества", "uk": "Кількість речовини", "en": "Amount of substance"}),
        "solutions" => json!({"ru": "Растворы", "uk": "Розчини", "en": "Solutions"}),
        "stoichiometry" => {
            json!({"ru": "Стехиометрия", "uk": "Стехіометрія", "en": "Stoichiometry"})
        }
        "gases" => json!({"ru": "Газовые законы", "uk": "Газові закони", "en": "Gas laws"}),
        "classes" => {
            json!({"ru": "Классы веществ", "uk": "Класи речовин", "en": "Classes of substances"})
        }
        "acids_bases" => json!({
            "ru": "Кислоты и основания",
            "uk": "Кислоти й основи",
            "en": "Acids and bases"
        }),
        "atomic_structure" => json!({
            "ru": "Строение атома",
            "uk": "Будова атома",
            "en": "Atomic structure"
        }),
        "electrochemistry" => json!({
            "ru": "Электрохимия",
            "uk": "Електрохімія",
            "en": "Electrochemistry"
        }),
        "organic" => json!({
            "ru": "Органическая химия",
            "uk": "Органічна хімія",
            "en": "Organic chemistry"
        }),
        "thermochemistry" => json!({
            "ru": "Термохимия",
            "uk": "Термохімія",
            "en": "Thermochemistry"
        }),
        "redox" => json!({
            "ru": "Окислительно-восстановительные реакции",
            "uk": "Окисно-відновні реакції",
            "en": "Redox reactions"
        }),
        "periodic_law" => json!({
            "ru": "Периодический закон",
            "uk": "Періодичний закон",
            "en": "Periodic law"
        }),
        "chemical_bond" => json!({
            "ru": "Химическая связь",
            "uk": "Хімічний зв'язок",
            "en": "Chemical bonding"
        }),
        "kinetics" => json!({
            "ru": "Кинетика и равновесие",
            "uk": "Кінетика та рівновага",
            "en": "Kinetics and equilibrium"
        }),
        "chemical_thermodynamics" => json!({
            "ru": "Химическая термодинамика",
            "uk": "Хімічна термодинаміка",
            "en": "Chemical thermodynamics"
        }),
        "analytical_chemistry" => json!({
            "ru": "Аналитическая химия",
            "uk": "Аналітична хімія",
            "en": "Analytical chemistry"
        }),
        "coordination" => json!({
            "ru": "Комплексные соединения",
            "uk": "Комплексні сполуки",
            "en": "Coordination compounds"
        }),
        "equations" => json!({"ru": "Уравнения", "uk": "Рівняння", "en": "Equations"}),
        "systems" => json!({
            "ru": "Системы уравнений",
            "uk": "Системи рівнянь",
            "en": "Systems of equations"
        }),
        "inequalities" => json!({
            "ru": "Неравенства",
            "uk": "Нерівності",
            "en": "Inequalities"
        }),
        "functions" => json!({"ru": "Функции", "uk": "Функції", "en": "Functions"}),
        "exponents_logarithms" => json!({
            "ru": "Степени и логарифмы",
            "uk": "Степені та логарифми",
            "en": "Exponents and logarithms"
        }),
        "vectors" => json!({"ru": "Векторы", "uk": "Вектори", "en": "Vectors"}),
        "analytic_geometry" => json!({
            "ru": "Аналитическая геометрия",
            "uk": "Аналітична геометрія",
            "en": "Analytic geometry"
        }),
        "derivatives" => json!({
            "ru": "Производные",
            "uk": "Похідні",
            "en": "Derivatives"
        }),
        "integrals" => json!({"ru": "Интегралы", "uk": "Інтеграли", "en": "Integrals"}),
        "math_analysis" => json!({
            "ru": "Начала анализа",
            "uk": "Початки аналізу",
            "en": "Introduction to analysis"
        }),
        "linear_algebra" => json!({
            "ru": "Линейная алгебра",
            "uk": "Лінійна алгебра",
            "en": "Linear algebra"
        }),
        "complex_numbers" => json!({
            "ru": "Комплексные числа",
            "uk": "Комплексні числа",
            "en": "Complex numbers"
        }),
        "differential_equations" => json!({
            "ru": "Дифференциальные уравнения",
            "uk": "Диференціальні рівняння",
            "en": "Differential equations"
        }),
        "probability_combinatorics" => json!({
            "ru": "Вероятность и комбинаторика",
            "uk": "Ймовірність і комбінаторика",
            "en": "Probability and combinatorics"
        }),
        other => json!({"ru": other, "uk": other, "en": other}),
    }
}

fn topic_input_schema(knowledge: &KnowledgeSnapshot, topic: &str) -> JsonValue {
    let mut quantities: Vec<JsonValue> = Vec::new();
    let mut index: BTreeMap<String, usize> = BTreeMap::new();
    let mut rules: Vec<JsonValue> = Vec::new();
    let mut subject_domain = false;
    for rule in &knowledge.rules {
        if topic_root(&rule.topic) != topic {
            continue;
        }
        if domain_for_id(&rule.domain) != "mathematics" {
            subject_domain = true;
        }
        for symbol in rule.inputs.iter().chain(rule.outputs.iter()) {
            let description = symbol.description.trim();
            match index.get(&symbol.symbol) {
                Some(position) => {
                    let entry = &mut quantities[*position];
                    if !description.is_empty() {
                        let existing = entry["description"].as_str().unwrap_or("").to_string();
                        if !existing.split(" / ").any(|part| part == description) {
                            let merged = if existing.is_empty() {
                                description.to_string()
                            } else {
                                format!("{existing} / {description}")
                            };
                            entry["description"] = JsonValue::String(merged);
                        }
                    }
                }
                None => {
                    index.insert(symbol.symbol.clone(), quantities.len());
                    quantities.push(json!({
                        "symbol": symbol.symbol,
                        "description": description,
                        "type": symbol.value_type,
                        "dimension": symbol.dimension,
                    }));
                }
            }
        }
        if !rule.expression.trim().is_empty() {
            let rule_symbols: BTreeSet<String> = rule
                .inputs
                .iter()
                .chain(rule.outputs.iter())
                .map(|item| item.symbol.trim().to_string())
                .filter(|symbol| !symbol.is_empty())
                .collect();
            rules.push(json!({
                "id": rule.id,
                "name": lumen_explain::symbols::prettify_prose(&rule.name, "ru", &rule_symbols),
                "expression": lumen_explain::symbols::prettify_formula(&rule.expression, &rule_symbols),
            }));
        }
    }
    json!({
        "quantities": quantities,
        "rules": rules,
        "supports_equations": topic == "algebra" || subject_domain,
        "supports_inequalities": topic == "algebra",
        "supports_units": subject_domain,
    })
}

fn subject_label(domain: &str) -> JsonValue {
    match domain {
        "mathematics" => json!({"ru": "Математика", "uk": "Математика", "en": "Mathematics"}),
        "physics" => json!({"ru": "Физика", "uk": "Фізика", "en": "Physics"}),
        "chemistry" => json!({"ru": "Химия", "uk": "Хімія", "en": "Chemistry"}),
        other => json!({"ru": other, "uk": other, "en": other}),
    }
}

fn build_bootstrap(
    knowledge: &KnowledgeSnapshot,
    examples: &[GoldenCase],
    problems: &ProblemLibrary,
    scenes: &SceneLibrary,
) -> JsonValue {
    let mut topic_counts: BTreeMap<String, usize> = BTreeMap::new();
    let mut topic_domains: BTreeMap<String, String> = BTreeMap::new();
    for case in examples {
        let root = topic_root(&case.model.topic).to_string();
        *topic_counts.entry(root.clone()).or_insert(0) += 1;
        topic_domains
            .entry(root)
            .or_insert_with(|| domain_for_id(&case.model.domain).to_string());
    }
    for rule in &knowledge.rules {
        topic_domains
            .entry(topic_root(&rule.topic).to_string())
            .or_insert_with(|| domain_for_id(&rule.domain).to_string());
    }
    let mut topics: Vec<JsonValue> = TOPIC_ORDER
        .iter()
        .filter_map(|id| {
            topic_counts.get(*id).map(|count| {
                json!({
                    "id": id,
                    "domain": topic_domains.get(*id).cloned().unwrap_or_else(|| "mathematics".to_string()),
                    "label": topic_label(id),
                    "count": count,
                    "input_schema": topic_input_schema(knowledge, id),
                })
            })
        })
        .collect();
    for (id, count) in &topic_counts {
        if !TOPIC_ORDER.contains(&id.as_str()) {
            topics.push(json!({
                "id": id,
                "domain": topic_domains.get(id).cloned().unwrap_or_else(|| "mathematics".to_string()),
                "label": topic_label(id),
                "count": count,
                "input_schema": topic_input_schema(knowledge, id),
            }));
        }
    }

    let subjects_json: Vec<JsonValue> = DOMAIN_IDS
        .iter()
        .map(|domain| {
            let id = *domain;
            let topic_count = topic_counts
                .keys()
                .filter(|topic| {
                    topic_domains
                        .get(*topic)
                        .map(|owner| owner == id)
                        .unwrap_or(false)
                })
                .count();
            let rule_count = knowledge
                .rules
                .iter()
                .filter(|rule| domain_for_id(&rule.domain) == id)
                .count();
            let concept_count = knowledge
                .concepts
                .iter()
                .filter(|concept| domain_for_id(&concept.domain) == id)
                .count();
            let explanation_count = knowledge
                .explanations
                .iter()
                .filter(|explanation| domain_for_id(&explanation.domain) == id)
                .count();
            let golden_count = examples
                .iter()
                .filter(|case| domain_for_id(&case.model.domain) == id)
                .count();
            let status = if rule_count > 0 && golden_count > 0 {
                "ready"
            } else {
                "planned"
            };
            json!({
                "id": id,
                "label": subject_label(id),
                "status": status,
                "topic_count": topic_count,
                "rule_count": rule_count,
                "concept_count": concept_count,
                "explanation_count": explanation_count,
                "golden_count": golden_count,
                "problem_count": problems.domain_problem_count(id),
            })
        })
        .collect();

    let examples_json: Vec<JsonValue> = examples
        .iter()
        .map(|case| {
            let model = &case.model;
            let knowns: Vec<JsonValue> = model
                .knowns
                .iter()
                .map(|known| {
                    json!({
                        "symbol": known.symbol,
                        "value": serde_json::to_value(&known.value).unwrap_or(JsonValue::Null),
                        "unit": known.unit,
                    })
                })
                .collect();
            let unknowns: Vec<JsonValue> = model
                .unknowns
                .iter()
                .map(|unknown| json!({"symbol": unknown.symbol}))
                .collect();
            let equations: Vec<String> = model
                .equations
                .iter()
                .filter_map(|equation| equation.text().ok())
                .collect();
            json!({
                "id": case.id,
                "topic": topic_root(&model.topic),
                "description": case.description,
                "expected_status": case.expected_status,
                "statement": {
                    "knowns": knowns,
                    "unknowns": unknowns,
                    "equations": equations,
                    "inequalities": model.inequalities,
                    "requested_outputs": model.requested_outputs,
                }
            })
        })
        .collect();

    let concepts_json: Vec<JsonValue> = knowledge
        .concepts
        .iter()
        .map(|concept| {
            json!({
                "id": concept.id,
                "topic": concept.topic,
                "title": {
                    "ru": concept.title.ru,
                    "uk": concept.title.uk,
                    "en": concept.title.en,
                },
                "definition": {
                    "ru": concept.definition.ru,
                    "uk": concept.definition.uk,
                    "en": concept.definition.en,
                },
                "prerequisites": concept.prerequisites,
                "related": concept.related,
                "rule_ids": concept.rule_ids,
            })
        })
        .collect();

    let packages_json: Vec<JsonValue> = knowledge
        .packages
        .iter()
        .map(|package| {
            json!({
                "id": package.package_id,
                "topic": package.topic,
                "rule_count": package.rule_count,
                "version": package.version,
            })
        })
        .collect();

    json!({
        "app": {
            "name": "LUMEN",
            "version": env!("CARGO_PKG_VERSION"),
            "domain": "mathematics",
            "domains": DOMAIN_IDS,
        },
        "subjects": subjects_json,
        "languages": ["ru", "uk", "en"],
        "depths": ["short", "detailed", "deep"],
        "knowledge": {
            "version": knowledge.version,
            "schema_version": knowledge.schema_version,
            "rule_count": knowledge.rules.len(),
            "concept_count": knowledge.concepts.len(),
            "explanation_count": knowledge.explanations.len(),
            "package_count": knowledge.packages.len(),
            "packages": packages_json,
        },
        "topics": topics,
        "examples": examples_json,
        "concepts": concepts_json,
        "scenes": scenes_payload(scenes),
        "symbol_display": symbol_display_json(),
    })
}

fn symbol_display_json() -> JsonValue {
    let mut map = serde_json::Map::new();
    for (symbol, shown) in lumen_explain::symbols::symbol_display_pairs() {
        map.insert(symbol, JsonValue::String(shown));
    }
    JsonValue::Object(map)
}

struct ApiError {
    status: u16,
    message: String,
}

impl ApiError {
    fn bad_request(message: impl Into<String>) -> Self {
        Self {
            status: 400,
            message: message.into(),
        }
    }

    fn not_found(message: impl Into<String>) -> Self {
        Self {
            status: 404,
            message: message.into(),
        }
    }
}

fn parse_body(body: &[u8]) -> Result<JsonValue, ApiError> {
    if body.is_empty() {
        return Ok(json!({}));
    }
    serde_json::from_slice(body)
        .map_err(|error| ApiError::bad_request(format!("invalid JSON body: {error}")))
}

fn text_field(request: &JsonValue, key: &str) -> Option<String> {
    request
        .get(key)
        .and_then(JsonValue::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string)
}

fn request_language(request: &JsonValue) -> String {
    request
        .get("language")
        .and_then(JsonValue::as_str)
        .and_then(normalize_language)
        .unwrap_or("ru")
        .to_string()
}

fn request_depth(request: &JsonValue) -> Depth {
    request
        .get("depth")
        .and_then(JsonValue::as_str)
        .and_then(Depth::parse)
        .unwrap_or(Depth::Detailed)
}

fn request_angle(request: &JsonValue) -> Angle {
    request
        .get("angle")
        .and_then(JsonValue::as_str)
        .and_then(Angle::parse)
        .unwrap_or(Angle::Standard)
}

fn resolve_example<'a>(
    state: &'a AppState,
    request: &JsonValue,
) -> Result<&'a GoldenCase, ApiError> {
    let id = request
        .get("example_id")
        .and_then(JsonValue::as_str)
        .ok_or_else(|| ApiError::bad_request("example_id is required"))?;
    state
        .example(id)
        .ok_or_else(|| ApiError::not_found(format!("unknown example '{id}'")))
}

enum SolveTarget<'a> {
    Example(&'a GoldenCase),
    Model(ProblemModel),
}

impl SolveTarget<'_> {
    fn model(&self) -> &ProblemModel {
        match self {
            SolveTarget::Example(case) => &case.model,
            SolveTarget::Model(model) => model,
        }
    }
}

fn parse_inline_model(request: &JsonValue) -> Result<Option<ProblemModel>, ApiError> {
    let value = match request.get("model") {
        None | Some(JsonValue::Null) => return Ok(None),
        Some(value) => value,
    };
    if !value.is_object() {
        return Err(ApiError::bad_request("model must be a JSON object"));
    }
    let model: ProblemModel = serde_json::from_value(value.clone())
        .map_err(|error| ApiError::bad_request(format!("invalid model: {error}")))?;
    model
        .validate()
        .map_err(|error| ApiError::bad_request(error.to_string()))?;
    Ok(Some(model))
}

fn scene_request_model(state: &AppState, request: &JsonValue) -> Result<ProblemModel, ApiError> {
    let scene_id = request
        .get("scene_id")
        .and_then(JsonValue::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| ApiError::bad_request("scene_id is required"))?;
    let findable_id = request
        .get("findable")
        .and_then(JsonValue::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| ApiError::bad_request("findable is required"))?;
    let empty = serde_json::Map::new();
    let given = match request.get("given") {
        None | Some(JsonValue::Null) => &empty,
        Some(JsonValue::Object(map)) => map,
        Some(_) => return Err(ApiError::bad_request("given must be a JSON object")),
    };
    let equations: Option<Vec<String>> = match request.get("equations") {
        None | Some(JsonValue::Null) => None,
        Some(JsonValue::Array(items)) => Some(
            items
                .iter()
                .map(|item| item.as_str().map(str::to_string))
                .collect::<Option<Vec<_>>>()
                .ok_or_else(|| ApiError::bad_request("equations must be an array of strings"))?,
        ),
        Some(_) => return Err(ApiError::bad_request("equations must be an array of strings")),
    };
    state
        .scenes
        .scene_model(
            scene_id,
            findable_id,
            if given.is_empty() { None } else { Some(given) },
            equations.as_deref(),
        )
        .map_err(|error| {
            if error.is_not_found() {
                ApiError::not_found(error.message().to_string())
            } else {
                ApiError::bad_request(error.message().to_string())
            }
        })
}

fn api_scene_model(state: &AppState, request: &JsonValue) -> Result<JsonValue, ApiError> {
    let model = scene_request_model(state, request)?;
    Ok(json!({
        "model": serde_json::to_value(&model).unwrap_or(JsonValue::Null),
    }))
}

fn resolve_target<'a>(
    state: &'a AppState,
    request: &JsonValue,
) -> Result<SolveTarget<'a>, ApiError> {
    if request.get("scene_id").is_some() {
        let model = scene_request_model(state, request)?;
        return Ok(SolveTarget::Model(model));
    }
    if let Some(problem_id) = request.get("problem_id").and_then(JsonValue::as_str) {
        let problem = state
            .problems
            .find(problem_id)
            .ok_or_else(|| ApiError::not_found(format!("unknown problem '{problem_id}'")))?;
        let empty = serde_json::Map::new();
        let overrides = match request.get("params") {
            None | Some(JsonValue::Null) => &empty,
            Some(JsonValue::Object(map)) => map,
            Some(_) => return Err(ApiError::bad_request("params must be a JSON object")),
        };
        let model = apply_parameters(problem, overrides).map_err(|error| {
            if error.is_not_found() {
                ApiError::not_found(error.message())
            } else {
                ApiError::bad_request(error.message())
            }
        })?;
        return Ok(SolveTarget::Model(model));
    }
    match parse_inline_model(request)? {
        Some(model) => Ok(SolveTarget::Model(model)),
        None => Ok(SolveTarget::Example(resolve_example(state, request)?)),
    }
}

fn solve_target(state: &AppState, target: &SolveTarget<'_>) -> Result<SolveOutcome, String> {
    let model = target.model();
    let domain = domain_for_problem(model)
        .ok_or_else(|| format!("unsupported domain '{}'", model.domain))?;
    solve_and_verify(model, &state.knowledge, domain, Limits::default())
}

fn api_solve(state: &AppState, request: &JsonValue) -> Result<JsonValue, ApiError> {
    let target = resolve_target(state, request)?;
    let model = target.model();
    let example_id = match &target {
        SolveTarget::Example(case) => JsonValue::String(case.id.clone()),
        SolveTarget::Model(_) => JsonValue::Null,
    };
    match solve_target(state, &target) {
        Ok(outcome) => Ok(json!({
            "example_id": example_id,
            "problem_id": model.problem_id,
            "domain": model.domain,
            "verification_status": status_label(outcome.report.status),
            "candidate": outcome.candidate,
            "verification": outcome.report,
        })),
        Err(error) => Ok(json!({
            "example_id": example_id,
            "problem_id": model.problem_id,
            "domain": model.domain,
            "verification_status": "not_solved",
            "solver_error": error,
        })),
    }
}

fn api_model_check(request: &JsonValue) -> Result<JsonValue, ApiError> {
    let value = request
        .get("model")
        .ok_or_else(|| ApiError::bad_request("model is required"))?;
    if !value.is_object() {
        return Err(ApiError::bad_request("model must be a JSON object"));
    }
    let mut issues: Vec<JsonValue> = Vec::new();
    let mut warnings: Vec<JsonValue> = Vec::new();
    let model: ProblemModel = match serde_json::from_value(value.clone()) {
        Ok(model) => model,
        Err(error) => {
            return Ok(json!({
                "ok": false,
                "issues": [{"field": "model", "message": format!("invalid model: {error}")}],
                "warnings": [],
            }));
        }
    };
    for (position, equation) in model.equations.iter().enumerate() {
        let field = format!("equations[{}]", position + 1);
        match equation.text() {
            Ok(text) => {
                if let Err(error) = lumen_expr::parse_equation(&text) {
                    issues.push(json!({"field": field, "message": error.to_string()}));
                }
            }
            Err(error) => issues.push(json!({"field": field, "message": error.to_string()})),
        }
    }
    for (position, inequality) in model.inequalities.iter().enumerate() {
        let field = format!("inequalities[{}]", position + 1);
        if let Err(error) = lumen_expr::parse_inequality(inequality) {
            issues.push(json!({"field": field, "message": error.to_string()}));
        }
    }
    if let Err(error) = model.validate() {
        issues.push(json!({"field": "model", "message": error.to_string()}));
    }
    for unknown in &model.unknowns {
        if model.knowns.iter().any(|known| known.symbol == unknown.symbol) {
            warnings.push(json!(format!(
                "symbol '{}' is both given and unknown",
                unknown.symbol
            )));
        }
    }
    if model.equations.is_empty() && model.inequalities.is_empty() && model.unknowns.is_empty() {
        warnings.push(json!("no unknowns selected"));
    }
    Ok(json!({"ok": issues.is_empty(), "issues": issues, "warnings": warnings}))
}

fn api_explain(state: &AppState, request: &JsonValue) -> Result<JsonValue, ApiError> {
    let options = ExplainOptions::new(request_language(request), request_depth(request))
        .with_angle(request_angle(request));
    if let Some(concept_id) = request.get("concept").and_then(JsonValue::as_str) {
        return match explain_concept(concept_id, &state.knowledge, &options) {
            Some(explanation) => Ok(json!({"kind": "concept", "payload": explanation})),
            None => Err(ApiError::not_found(format!("unknown concept '{concept_id}'"))),
        };
    }
    let target = resolve_target(state, request)?;
    let model = target.model();
    let outcome = match solve_target(state, &target) {
        Ok(outcome) => outcome,
        Err(error) => {
            return Ok(json!({
                "kind": "not_solved",
                "verification_status": "not_solved",
                "message": error,
            }))
        }
    };
    let status = status_label(outcome.report.status);
    if outcome.report.status == VerificationStatus::NotSolved {
        let explanation = explain(
            model,
            &outcome.candidate,
            &outcome.report,
            &state.knowledge,
            &options,
        );
        return Ok(json!({
            "kind": "not_solved",
            "verification_status": status,
            "payload": explanation,
        }));
    }
    if let Some(step_id) = request.get("step").and_then(JsonValue::as_u64) {
        let step_id = step_id as u32;
        if let Some(focus) = request.get("focus").and_then(JsonValue::as_str) {
            return match explain_detail(
                model,
                &outcome.candidate,
                step_id,
                Some(focus),
                &state.knowledge,
                &options,
            ) {
                Some(payload) => Ok(json!({
                    "kind": "step_detail",
                    "verification_status": status,
                    "payload": payload,
                })),
                None => Err(ApiError::not_found(format!("unknown step {step_id}"))),
            };
        }
        return match explain_with_scaffold(
            model,
            &outcome.candidate,
            step_id,
            &state.knowledge,
            &options,
        ) {
            Some(payload) => Ok(json!({
                "kind": "scaffold",
                "verification_status": status,
                "payload": payload,
            })),
            None => Err(ApiError::not_found(format!("unknown step {step_id}"))),
        };
    }
    let explanation = explain(
        model,
        &outcome.candidate,
        &outcome.report,
        &state.knowledge,
        &options,
    );
    Ok(json!({
        "kind": "explanation",
        "verification_status": status,
        "payload": explanation,
    }))
}

fn api_tutorial(state: &AppState, request: &JsonValue) -> Result<JsonValue, ApiError> {
    let target = resolve_target(state, request)?;
    let model = target.model();
    let language = request_language(request);
    let action = request
        .get("action")
        .and_then(JsonValue::as_str)
        .unwrap_or("hint");
    let options = ExplainOptions::new(language, Depth::Detailed);
    let outcome = match solve_target(state, &target) {
        Ok(outcome) => outcome,
        Err(error) => return Ok(json!({"kind": "not_solved", "message": error})),
    };
    if outcome.report.status == VerificationStatus::NotSolved {
        let explanation = explain(
            model,
            &outcome.candidate,
            &outcome.report,
            &state.knowledge,
            &options,
        );
        return Ok(json!({"kind": "not_solved", "payload": explanation}));
    }
    let candidate = &outcome.candidate;
    let step_id = request
        .get("step")
        .and_then(JsonValue::as_u64)
        .map(|value| value as u32)
        .or_else(|| candidate.steps.first().map(|step| step.step_id))
        .ok_or_else(|| ApiError::bad_request("step is required"))?;
    match action {
        "solution" => {
            let explanation = tutorial_solution(
                model,
                candidate,
                &outcome.report,
                &state.knowledge,
                &options,
            );
            Ok(json!({
                "kind": "solution",
                "payload": explanation,
                "step_count": candidate.steps.len(),
            }))
        }
        "hint" => {
            let level = request
                .get("level")
                .and_then(JsonValue::as_u64)
                .map(|value| value as u32)
                .unwrap_or(1);
            match tutorial_hint(
                model,
                candidate,
                step_id,
                level,
                &state.knowledge,
                &options,
            ) {
                Some(hint) => Ok(json!({"kind": "hint", "payload": hint})),
                None => Err(ApiError::not_found(format!("unknown step {step_id}"))),
            }
        }
        "check" => {
            let proposal = TutorialProposal {
                rule_id: text_field(request, "rule"),
                expression: text_field(request, "expression"),
                result: text_field(request, "answer"),
            };
            if proposal.is_empty() {
                return Err(ApiError::bad_request(
                    "answer, expression or rule is required",
                ));
            }
            match tutorial_check_step(
                model,
                candidate,
                step_id,
                &proposal,
                &state.knowledge,
                &options,
            ) {
                Some(feedback) => Ok(json!({"kind": "feedback", "payload": feedback})),
                None => Err(ApiError::not_found(format!("unknown step {step_id}"))),
            }
        }
        other => Err(ApiError::bad_request(format!(
            "unknown tutorial action '{other}'"
        ))),
    }
}

pub struct ApiResponse {
    pub status: u16,
    pub content_type: &'static str,
    pub body: Vec<u8>,
}

impl ApiResponse {
    fn ok(content_type: &'static str, body: impl Into<Vec<u8>>) -> Self {
        Self {
            status: 200,
            content_type,
            body: body.into(),
        }
    }

    fn json(value: &JsonValue) -> Self {
        Self::ok(
            "application/json; charset=utf-8",
            serde_json::to_vec(value).unwrap_or_else(|_| b"{}".to_vec()),
        )
    }

    fn error(status: u16, message: &str) -> Self {
        Self {
            status,
            content_type: "application/json; charset=utf-8",
            body: serde_json::to_vec(&json!({"error": message}))
                .unwrap_or_else(|_| b"{\"error\":\"internal error\"}".to_vec()),
        }
    }
}

pub fn dispatch(state: &AppState, method: &str, raw_path: &str, body: &[u8]) -> ApiResponse {
    let path = raw_path.split('?').next().unwrap_or(raw_path);
    if !(method == "POST" && path == "/api/shutdown") {
        state.touch();
    }
    match (method, path) {
        ("GET", "/") | ("GET", "/index.html") => {
            ApiResponse::ok("text/html; charset=utf-8", INDEX_HTML.as_bytes().to_vec())
        }
        ("GET", "/styles.css") => {
            ApiResponse::ok("text/css; charset=utf-8", STYLES_CSS.as_bytes().to_vec())
        }
        ("GET", "/app.js") => ApiResponse::ok(
            "text/javascript; charset=utf-8",
            APP_JS.as_bytes().to_vec(),
        ),
        ("GET", "/art-plates.js") => ApiResponse::ok(
            "text/javascript; charset=utf-8",
            ART_PLATES_JS.as_bytes().to_vec(),
        ),
        ("GET", "/mathcad.js") => ApiResponse::ok(
            "text/javascript; charset=utf-8",
            MATHCAD_JS.as_bytes().to_vec(),
        ),
        ("GET", "/help.json") => ApiResponse::ok(
            "application/json; charset=utf-8",
            HELP_JSON.as_bytes().to_vec(),
        ),
        ("GET", "/help.uk.json") => ApiResponse::ok(
            "application/json; charset=utf-8",
            HELP_UK_JSON.as_bytes().to_vec(),
        ),
        ("GET", "/help.en.json") => ApiResponse::ok(
            "application/json; charset=utf-8",
            HELP_EN_JSON.as_bytes().to_vec(),
        ),
        ("GET", "/favicon.svg") => ApiResponse::ok(
            "image/svg+xml; charset=utf-8",
            FAVICON_SVG.as_bytes().to_vec(),
        ),
        ("GET", "/api/health") => {
            ApiResponse::json(&json!({"app": "LUMEN", "version": env!("CARGO_PKG_VERSION")}))
        }
        ("GET", "/api/ping") => ApiResponse::json(&json!({"ok": true})),
        ("POST", "/api/shutdown") => {
            state.request_shutdown();
            ApiResponse::json(&json!({
                "ok": true,
                "grace_ms": SHUTDOWN_GRACE.as_millis() as u64,
            }))
        }
        ("GET", "/api/bootstrap") => ApiResponse::json(&state.bootstrap),
        ("GET", "/api/problems") => {
            ApiResponse::json(&json!({"packages": state.problems.packages}))
        }
        ("GET", "/api/scenes") => ApiResponse::json(&scenes_payload(&state.scenes)),
        ("POST", "/api/scenes/model") => {
            let request = match parse_body(body) {
                Ok(request) => request,
                Err(error) => return ApiResponse::error(error.status, &error.message),
            };
            match api_scene_model(state, &request) {
                Ok(value) => ApiResponse::json(&value),
                Err(error) => ApiResponse::error(error.status, &error.message),
            }
        }
        ("POST", "/api/solve")
        | ("POST", "/api/explain")
        | ("POST", "/api/tutorial")
        | ("POST", "/api/model/check") => {
            let request = match parse_body(body) {
                Ok(request) => request,
                Err(error) => return ApiResponse::error(error.status, &error.message),
            };
            let result = match path {
                "/api/solve" => api_solve(state, &request),
                "/api/explain" => api_explain(state, &request),
                "/api/model/check" => api_model_check(&request),
                _ => api_tutorial(state, &request),
            };
            match result {
                Ok(value) => ApiResponse::json(&value),
                Err(error) => ApiResponse::error(error.status, &error.message),
            }
        }
        (
            _,
            "/api/bootstrap"
            | "/api/solve"
            | "/api/explain"
            | "/api/tutorial"
            | "/api/model/check"
            | "/api/health"
            | "/api/ping"
            | "/api/shutdown"
            | "/api/problems"
            | "/api/scenes"
            | "/api/scenes/model",
        ) => ApiResponse::error(405, "method not allowed"),
        _ => ApiResponse::error(404, "not found"),
    }
}

struct HttpRequest {
    method: String,
    path: String,
    body: Vec<u8>,
}

fn find_header_end(buffer: &[u8]) -> Option<usize> {
    buffer
        .windows(4)
        .position(|window| window == b"\r\n\r\n")
}

fn read_request(stream: &mut TcpStream) -> Result<HttpRequest, String> {
    let mut buffer: Vec<u8> = Vec::new();
    let mut chunk = [0u8; 4096];
    let header_end = loop {
        if let Some(position) = find_header_end(&buffer) {
            break position;
        }
        if buffer.len() > MAX_HEADER_BYTES {
            return Err("request headers are too large".to_string());
        }
        let read = stream
            .read(&mut chunk)
            .map_err(|error| format!("cannot read request: {error}"))?;
        if read == 0 {
            return Err("connection closed before the request headers".to_string());
        }
        buffer.extend_from_slice(&chunk[..read]);
    };
    let head = String::from_utf8_lossy(&buffer[..header_end]).to_string();
    let mut lines = head.lines();
    let request_line = lines.next().ok_or("empty request line")?;
    let mut parts = request_line.split_whitespace();
    let method = parts.next().unwrap_or("").to_string();
    let path = parts.next().unwrap_or("/").to_string();
    let mut content_length: usize = 0;
    for line in lines {
        if let Some((name, value)) = line.split_once(':') {
            if name.trim().eq_ignore_ascii_case("content-length") {
                content_length = value.trim().parse::<usize>().unwrap_or(0);
            }
        }
    }
    if content_length > MAX_BODY_BYTES {
        return Err("request body is too large".to_string());
    }
    let mut body: Vec<u8> = buffer[header_end + 4..].to_vec();
    while body.len() < content_length {
        let read = stream
            .read(&mut chunk)
            .map_err(|error| format!("cannot read request body: {error}"))?;
        if read == 0 {
            break;
        }
        body.extend_from_slice(&chunk[..read]);
    }
    body.truncate(content_length);
    Ok(HttpRequest { method, path, body })
}

fn reason_phrase(status: u16) -> &'static str {
    match status {
        200 => "OK",
        400 => "Bad Request",
        404 => "Not Found",
        405 => "Method Not Allowed",
        _ => "Internal Server Error",
    }
}

fn write_response(
    stream: &mut TcpStream,
    response: &ApiResponse,
) -> std::io::Result<()> {
    let head = format!(
        "HTTP/1.1 {} {}\r\nContent-Type: {}\r\nContent-Length: {}\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n",
        response.status,
        reason_phrase(response.status),
        response.content_type,
        response.body.len()
    );
    stream.write_all(head.as_bytes())?;
    stream.write_all(&response.body)?;
    stream.flush()
}

fn handle_connection(mut stream: TcpStream, state: Arc<AppState>) -> std::io::Result<()> {
    stream.set_read_timeout(Some(Duration::from_secs(15)))?;
    stream.set_write_timeout(Some(Duration::from_secs(15)))?;
    let response = match read_request(&mut stream) {
        Ok(request) => dispatch(&state, &request.method, &request.path, &request.body),
        Err(message) => ApiResponse::error(400, &message),
    };
    write_response(&mut stream, &response)
}

fn probe_lumen(candidate: u16) -> bool {
    let address = SocketAddr::from(([127, 0, 0, 1], candidate));
    let Ok(mut stream) = TcpStream::connect_timeout(&address, Duration::from_millis(300)) else {
        return false;
    };
    let _ = stream.set_read_timeout(Some(Duration::from_millis(500)));
    let _ = stream.set_write_timeout(Some(Duration::from_millis(500)));
    let request = "GET /api/health HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n";
    if stream.write_all(request.as_bytes()).is_err() {
        return false;
    }
    let mut received: Vec<u8> = Vec::new();
    let mut chunk = [0u8; 512];
    while received.len() < chunk.len() {
        match stream.read(&mut chunk) {
            Ok(0) => break,
            Ok(read) => received.extend_from_slice(&chunk[..read]),
            Err(_) => break,
        }
    }
    let text = String::from_utf8_lossy(&received);
    text.starts_with("HTTP/1.1 200") && text.contains("\"app\":\"LUMEN\"")
}

enum ListenerOrExisting {
    Listener(TcpListener),
    AlreadyRunning(u16),
}

fn bind_or_find(port: Option<u16>) -> Result<ListenerOrExisting, String> {
    match port {
        Some(port) => match TcpListener::bind(("127.0.0.1", port)) {
            Ok(listener) => Ok(ListenerOrExisting::Listener(listener)),
            Err(error) => {
                if probe_lumen(port) {
                    Ok(ListenerOrExisting::AlreadyRunning(port))
                } else {
                    Err(format!("cannot listen on 127.0.0.1:{port}: {error}"))
                }
            }
        },
        None => {
            for offset in 0..PORT_ATTEMPTS {
                let candidate = DEFAULT_PORT.saturating_add(offset);
                match TcpListener::bind(("127.0.0.1", candidate)) {
                    Ok(listener) => return Ok(ListenerOrExisting::Listener(listener)),
                    Err(_) => {
                        if probe_lumen(candidate) {
                            return Ok(ListenerOrExisting::AlreadyRunning(candidate));
                        }
                    }
                }
            }
            Err(format!(
                "cannot listen on 127.0.0.1:{}..{}: every port is busy",
                DEFAULT_PORT,
                DEFAULT_PORT + PORT_ATTEMPTS - 1
            ))
        }
    }
}

fn spawn_shutdown_watchdog(state: Arc<AppState>) {
    std::thread::spawn(move || loop {
        std::thread::sleep(Duration::from_millis(100));
        if state.should_exit_at(Instant::now()) {
            println!("LUMEN app: window closed, stopping server.");
            let _ = std::io::stdout().flush();
            std::process::exit(0);
        }
    });
}

fn open_in_browser(url: &str) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    let result = {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        Command::new("cmd")
            .args(["/C", "start", "", url])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
    };
    #[cfg(target_os = "macos")]
    let result = Command::new("open").arg(url).spawn();
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    let result = Command::new("xdg-open").arg(url).spawn();
    result
        .map(|_| ())
        .map_err(|error| format!("cannot open a browser automatically: {error}"))
}

pub fn run(root: &Path, port: Option<u16>, open_browser: bool) -> Result<(), String> {
    let listener = match bind_or_find(port)? {
        ListenerOrExisting::AlreadyRunning(existing_port) => {
            let url = format!("http://127.0.0.1:{existing_port}/");
            println!("LUMEN app is already running: {url}");
            if open_browser {
                if let Err(error) = open_in_browser(&url) {
                    eprintln!("{error}; open the address above manually");
                }
            }
            return Ok(());
        }
        ListenerOrExisting::Listener(listener) => listener,
    };
    let state = Arc::new(AppState::load(root)?);
    let address = listener
        .local_addr()
        .map_err(|error| format!("cannot read the listening address: {error}"))?;
    let url = format!("http://127.0.0.1:{}/", address.port());
    println!("LUMEN app: {url}");
    println!("Press Ctrl+C to stop.");
    spawn_shutdown_watchdog(Arc::clone(&state));
    if open_browser {
        if let Err(error) = open_in_browser(&url) {
            eprintln!("{error}; open the address above manually");
        }
    }
    for stream in listener.incoming() {
        match stream {
            Ok(stream) => {
                let state = Arc::clone(&state);
                std::thread::spawn(move || {
                    let _ = handle_connection(stream, state);
                });
            }
            Err(error) => eprintln!("connection failed: {error}"),
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn state() -> Arc<AppState> {
        Arc::new(AppState::load(&crate::find_workspace_root()).expect("app state"))
    }

    fn post(state: &AppState, path: &str, body: &JsonValue) -> (u16, JsonValue) {
        let response = dispatch(state, "POST", path, body.to_string().as_bytes());
        let value: JsonValue =
            serde_json::from_slice(&response.body).expect("JSON response body");
        (response.status, value)
    }

    #[test]
    fn bootstrap_exposes_knowledge_and_examples() {
        let state = state();
        let response = dispatch(&state, "GET", "/api/bootstrap", b"");
        assert_eq!(response.status, 200);
        let bootstrap: JsonValue = serde_json::from_slice(&response.body).unwrap();
        assert_eq!(
            bootstrap["knowledge"]["rule_count"].as_u64(),
            Some(state.knowledge.rules.len() as u64)
        );
        assert_eq!(
            bootstrap["knowledge"]["concept_count"].as_u64(),
            Some(state.knowledge.concepts.len() as u64)
        );
        assert_eq!(
            bootstrap["examples"].as_array().map(Vec::len),
            Some(state.examples.len())
        );
        assert!(state.examples.len() >= 47);
        assert!(bootstrap["examples"]
            .as_array()
            .unwrap()
            .iter()
            .any(|example| example["id"] == "plan.pythagoras"));
        assert!(
            bootstrap["examples"]
                .as_array()
                .unwrap()
                .iter()
                .all(|example| example["statement"]["equations"].is_array())
        );
    }

    #[test]
    fn bootstrap_exposes_subjects_with_readiness() {
        let state = state();
        let response = dispatch(&state, "GET", "/api/bootstrap", b"");
        assert_eq!(response.status, 200);
        let bootstrap: JsonValue = serde_json::from_slice(&response.body).unwrap();
        let subjects = bootstrap["subjects"].as_array().expect("subjects array");
        let ids: Vec<&str> = subjects
            .iter()
            .filter_map(|subject| subject["id"].as_str())
            .collect();
        assert_eq!(ids, vec!["mathematics", "physics", "chemistry"]);
        let mathematics = &subjects[0];
        assert_eq!(mathematics["status"], "ready");
        assert!(mathematics["rule_count"].as_u64().unwrap_or(0) >= 38);
        assert!(mathematics["golden_count"].as_u64().unwrap_or(0) >= 47);
        for subject in &subjects[1..] {
            let expected = if subject["rule_count"].as_u64().unwrap_or(0) > 0
                && subject["golden_count"].as_u64().unwrap_or(0) > 0
            {
                "ready"
            } else {
                "planned"
            };
            assert_eq!(subject["status"], expected);
        }
        for topic in bootstrap["topics"].as_array().unwrap() {
            assert!(topic["domain"].is_string());
        }
    }

    #[test]
    fn health_and_ping_routes_respond() {
        let state = state();
        let health = dispatch(&state, "GET", "/api/health", b"");
        assert_eq!(health.status, 200);
        let health: JsonValue = serde_json::from_slice(&health.body).unwrap();
        assert_eq!(health["app"], "LUMEN");
        let ping = dispatch(&state, "GET", "/api/ping", b"");
        assert_eq!(ping.status, 200);
        let ping: JsonValue = serde_json::from_slice(&ping.body).unwrap();
        assert_eq!(ping["ok"], true);
        let wrong = dispatch(&state, "GET", "/api/shutdown", b"");
        assert_eq!(wrong.status, 405);
    }

    #[test]
    fn shutdown_waits_for_grace_and_cancels_on_reconnect() {
        let state = state();
        let later = Instant::now() + SHUTDOWN_GRACE + Duration::from_secs(1);
        assert!(!state.should_exit_at(later));
        let (status, body) = post(&state, "/api/shutdown", &json!({"source": "ui"}));
        assert_eq!(status, 200);
        assert_eq!(body["ok"], true);
        assert!(!state.should_exit_at(Instant::now() + Duration::from_millis(100)));
        assert!(state.should_exit_at(later));
        let ping = dispatch(&state, "GET", "/api/ping", b"");
        assert_eq!(ping.status, 200);
        assert!(!state.should_exit_at(later));
        let (status, _) = post(&state, "/api/shutdown", &json!({}));
        assert_eq!(status, 200);
        assert!(state.should_exit_at(later));
    }

    #[test]
    fn problems_endpoint_lists_library() {
        let state = state();
        let response = dispatch(&state, "GET", "/api/problems", b"");
        assert_eq!(response.status, 200);
        let body: JsonValue = serde_json::from_slice(&response.body).unwrap();
        let packages = body["packages"].as_array().expect("packages array");
        assert_eq!(packages.len(), 66);
        let mut total = 0usize;
        for package in packages {
            let problems = package["problems"].as_array().unwrap();
            assert!(!problems.is_empty());
            total += problems.len();
        }
        assert_eq!(total, 563);
        let arithmetic = packages
            .iter()
            .find(|package| package["topic"] == "arithmetic")
            .expect("arithmetic package");
        let problems = arithmetic["problems"].as_array().unwrap();
        assert_eq!(problems.len(), 8);
        assert!(problems[0]["statement"]["en"].as_str().is_some());
        assert!(problems[0]["parameters"].as_array().unwrap().len() >= 1);
    }

    #[test]
    fn solve_with_problem_id_applies_parameter_variation() {
        let state = state();
        let (base_status, base) =
            post(&state, "/api/solve", &json!({"problem_id": "problem.arith.percent_of_number.1"}));
        assert_eq!(base_status, 200);
        assert_eq!(base["verification_status"], "verified");
        let (vary_status, varied) = post(
            &state,
            "/api/solve",
            &json!({
                "problem_id": "problem.arith.percent_of_number.1",
                "params": {"percent": 15, "base": 400}
            }),
        );
        assert_eq!(vary_status, 200);
        assert_eq!(varied["verification_status"], "verified");
        let base_text = serde_json::to_string(&base["candidate"]).unwrap();
        let varied_text = serde_json::to_string(&varied["candidate"]).unwrap();
        assert_ne!(base_text, varied_text);

        let (bad_status, bad) = post(
            &state,
            "/api/solve",
            &json!({
                "problem_id": "problem.arith.percent_of_number.1",
                "params": {"percent": 150}
            }),
        );
        assert_eq!(bad_status, 400);
        assert!(bad["error"].as_str().unwrap_or("").contains("outside"));

        let (missing_status, _) =
            post(&state, "/api/solve", &json!({"problem_id": "problem.arith.no_such_problem"}));
        assert_eq!(missing_status, 404);
    }

    #[test]
    fn solve_returns_verified_answer() {
        let state = state();
        let (status, body) = post(
            &state,
            "/api/solve",
            &json!({"example_id": "plan.pythagoras"}),
        );
        assert_eq!(status, 200);
        assert_eq!(body["verification_status"], "verified");
        let solutions = body["candidate"]["solutions"].as_array().unwrap();
        assert_eq!(solutions.len(), 1);
        assert!(solutions[0]["values"]["c"].as_f64().is_some_and(|value| value == 5.0));
    }

    #[test]
    fn explain_builds_steps_and_step_scaffold() {
        let state = state();
        let (status, body) = post(
            &state,
            "/api/explain",
            &json!({"example_id": "plan.pythagoras", "language": "en", "depth": "detailed"}),
        );
        assert_eq!(status, 200);
        assert_eq!(body["kind"], "explanation");
        let steps = body["payload"]["steps"].as_array().unwrap();
        assert!(!steps.is_empty());

        let (status, scaffold) = post(
            &state,
            "/api/explain",
            &json!({"example_id": "plan.pythagoras", "language": "en", "step": 1}),
        );
        assert_eq!(status, 200);
        assert_eq!(scaffold["kind"], "scaffold");
        assert_eq!(scaffold["payload"]["step"]["step_id"], 1);
    }

    #[test]
    fn tutorial_returns_hint_and_full_solution() {
        let state = state();
        let (status, hint) = post(
            &state,
            "/api/tutorial",
            &json!({"example_id": "plan.pythagoras", "language": "ru", "step": 1, "action": "hint", "level": 1}),
        );
        assert_eq!(status, 200);
        assert_eq!(hint["kind"], "hint");
        assert_eq!(hint["payload"]["level"], 1);

        let (status, solution) = post(
            &state,
            "/api/tutorial",
            &json!({"example_id": "plan.pythagoras", "language": "ru", "action": "solution"}),
        );
        assert_eq!(status, 200);
        assert_eq!(solution["kind"], "solution");
        assert!(!solution["payload"]["steps"].as_array().unwrap().is_empty());
    }

    #[test]
    fn concept_and_unknown_routes() {
        let state = state();
        let concept_id = &state.knowledge.concepts[0].id;
        let (status, body) = post(
            &state,
            "/api/explain",
            &json!({"concept": concept_id, "language": "ru", "depth": "detailed"}),
        );
        assert_eq!(status, 200);
        assert_eq!(body["kind"], "concept");
        assert_eq!(body["payload"]["concept_id"], concept_id.as_str());

        let (status, _) = post(&state, "/api/solve", &json!({"example_id": "missing"}));
        assert_eq!(status, 404);

        let response = dispatch(&state, "GET", "/", b"");
        assert_eq!(response.status, 200);
        assert!(String::from_utf8_lossy(&response.body).contains("LUMEN"));
    }

    #[test]
    fn scenes_endpoint_lists_library() {
        let state = state();
        let response = dispatch(&state, "GET", "/api/scenes", b"");
        assert_eq!(response.status, 200);
        let body: JsonValue = serde_json::from_slice(&response.body).unwrap();
        assert_eq!(body["total"].as_u64(), Some(10));
        let topics = body["topics"].as_array().expect("topics array");
        assert!(!topics.is_empty());
        let mut scenes = 0usize;
        for topic in topics {
            let list = topic["scenes"].as_array().unwrap();
            assert!(!list.is_empty());
            scenes += list.len();
            for scene in list {
                assert!(scene["scene_id"].is_string());
                assert!(!scene["findable"].as_array().unwrap().is_empty());
                assert!(scene["title"]["ru"].is_string());
                assert!(scene["title"]["uk"].is_string());
                assert!(scene["title"]["en"].is_string());
            }
        }
        assert_eq!(scenes, 10);
        let bootstrap = dispatch(&state, "GET", "/api/bootstrap", b"");
        let bootstrap: JsonValue = serde_json::from_slice(&bootstrap.body).unwrap();
        assert_eq!(bootstrap["scenes"]["total"].as_u64(), Some(10));
    }

    #[test]
    fn scene_model_endpoint_builds_model_and_solves() {
        let state = state();
        let (status, body) = post(
            &state,
            "/api/scenes/model",
            &json!({
                "scene_id": "scene.rect_area",
                "findable": "f-S",
                "given": {"a": 10, "b": 3}
            }),
        );
        assert_eq!(status, 200);
        let knowns = body["model"]["knowns"].as_array().expect("knowns");
        let a = knowns.iter().find(|item| item["symbol"] == "a").unwrap();
        let b = knowns.iter().find(|item| item["symbol"] == "b").unwrap();
        assert_eq!(a["value"].as_f64(), Some(10.0));
        assert_eq!(b["value"].as_f64(), Some(3.0));
        assert_eq!(body["model"]["unknowns"][0]["symbol"], "S");

        let (status, solved) = post(
            &state,
            "/api/solve",
            &json!({
                "scene_id": "scene.rect_area",
                "findable": "f-S",
                "given": {"a": 10, "b": 3}
            }),
        );
        assert_eq!(status, 200);
        assert_eq!(solved["verification_status"], "verified");
        let value = solved["candidate"]["solutions"][0]["values"]["S"]
            .as_f64()
            .expect("S value");
        assert!((value - 30.0).abs() < 1e-9, "unexpected S = {value}");
    }

    #[test]
    fn scene_solve_uses_rules_for_cylinder_volume() {
        let state = state();
        let (status, body) = post(
            &state,
            "/api/solve",
            &json!({"scene_id": "scene.cylinder_volume", "findable": "f-V"}),
        );
        assert_eq!(status, 200);
        assert_eq!(body["verification_status"], "verified");
        let raw = &body["candidate"]["solutions"][0]["values"]["V"];
        let expected = 45.0 * std::f64::consts::PI;
        let ok = match raw {
            JsonValue::Number(number) => number
                .as_f64()
                .is_some_and(|value| (value - expected).abs() < 1e-6),
            JsonValue::String(text) => {
                text == "45*pi"
                    || text
                        .parse::<f64>()
                        .is_ok_and(|value| (value - expected).abs() < 1e-6)
            }
            JsonValue::Object(map) => map
                .get("$float")
                .and_then(|float| float.get("value"))
                .and_then(JsonValue::as_f64)
                .is_some_and(|value| (value - expected).abs() < 1e-6),
            _ => false,
        };
        assert!(ok, "unexpected V = {raw}, expected 45*pi");
    }

    #[test]
    fn scene_endpoint_errors() {
        let state = state();
        let (status, _) = post(
            &state,
            "/api/scenes/model",
            &json!({"scene_id": "scene.missing", "findable": "f-S"}),
        );
        assert_eq!(status, 404);
        let (status, _) = post(
            &state,
            "/api/scenes/model",
            &json!({"scene_id": "scene.rect_area", "findable": "f-nope"}),
        );
        assert_eq!(status, 404);
        let (status, _) = post(
            &state,
            "/api/solve",
            &json!({"scene_id": "scene.rect_area", "findable": "f-S", "given": {"a": -5}}),
        );
        assert_eq!(status, 400);
        let (status, _) = post(&state, "/api/scenes/model", &json!({"findable": "f-S"}));
        assert_eq!(status, 400);
        let response = dispatch(&state, "GET", "/api/scenes/model", b"");
        assert_eq!(response.status, 405);
    }
}
