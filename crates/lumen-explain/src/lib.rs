use std::collections::{BTreeMap, BTreeSet};

use lumen_core::model::ProblemModel;
use lumen_core::trace::{CandidateSolution, Step, VerificationReport};
use lumen_core::value::Value;
use lumen_knowledge::{
    Concept, ExplanationTemplate, KnowledgeSnapshot, LocalizedText, Rule, DEFAULT_LANGUAGE,
    EXPLANATION_ANGLES,
};
use serde::{Deserialize, Serialize};

pub mod symbols;

pub const DEPTHS: [&str; 3] = ["short", "detailed", "deep"];
pub const ANGLES: [&str; 6] = ["standard", "plain", "why", "visual", "dimension", "reverse"];

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum Angle {
    #[default]
    Standard,
    Plain,
    Why,
    Visual,
    Dimension,
    Reverse,
}

impl Angle {
    pub fn parse(value: &str) -> Option<Self> {
        match value.trim().to_ascii_lowercase().as_str() {
            "" | "standard" | "default" | "обычное" | "звичайне" => Some(Self::Standard),
            "plain" | "simple" | "на пальцах" | "на пальцях" => Some(Self::Plain),
            "why" | "зачем" | "навіщо" | "почему" | "чому" => Some(Self::Why),
            "visual" | "визуально" | "візуально" | "через чертёж" | "через креслення" => {
                Some(Self::Visual)
            }
            "dimension" | "units" | "размерность" | "розмірність" | "единицы" | "одиниці" => {
                Some(Self::Dimension)
            }
            "reverse" | "check" | "обратный ход" | "зворотний хід" | "проверка" | "перевірка" => {
                Some(Self::Reverse)
            }
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Standard => "standard",
            Self::Plain => "plain",
            Self::Why => "why",
            Self::Visual => "visual",
            Self::Dimension => "dimension",
            Self::Reverse => "reverse",
        }
    }

    pub fn is_standard(self) -> bool {
        self == Self::Standard
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Depth {
    Short,
    Detailed,
    Deep,
}

impl Depth {
    pub fn parse(value: &str) -> Option<Self> {
        match value.trim().to_ascii_lowercase().as_str() {
            "short" | "кратко" => Some(Depth::Short),
            "detailed" | "подробно" => Some(Depth::Detailed),
            "deep" | "углубленно" | "углублённо" => Some(Depth::Deep),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Depth::Short => "short",
            Depth::Detailed => "detailed",
            Depth::Deep => "deep",
        }
    }
}

pub fn normalize_language(language: &str) -> Option<&'static str> {
    match language.trim().to_ascii_lowercase().as_str() {
        "ru" | "russian" | "русский" => Some("ru"),
        "uk" | "ukrainian" | "українська" => Some("uk"),
        "en" | "english" => Some("en"),
        _ => None,
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct ExplainOptions {
    pub language: String,
    pub depth: Depth,
    #[serde(default)]
    pub angle: Angle,
}

impl Default for ExplainOptions {
    fn default() -> Self {
        Self {
            language: DEFAULT_LANGUAGE.to_string(),
            depth: Depth::Detailed,
            angle: Angle::Standard,
        }
    }
}

impl ExplainOptions {
    pub fn new(language: impl Into<String>, depth: Depth) -> Self {
        Self {
            language: language.into(),
            depth,
            angle: Angle::Standard,
        }
    }

    pub fn with_angle(mut self, angle: Angle) -> Self {
        self.angle = angle;
        self
    }

    fn normalized(&self) -> ExplainOptions {
        ExplainOptions {
            language: normalize_language(&self.language)
                .unwrap_or(DEFAULT_LANGUAGE)
                .to_string(),
            depth: self.depth,
            angle: self.angle,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, Default)]
pub struct DetailedText {
    #[serde(default)]
    pub what: String,
    #[serde(default)]
    pub why: String,
    #[serde(default)]
    pub formula: String,
    #[serde(default)]
    pub substitution: String,
    #[serde(default)]
    pub result: String,
    #[serde(default)]
    pub warnings: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, Default)]
pub struct DeepText {
    #[serde(default)]
    pub intro: String,
    #[serde(default)]
    pub micro_steps: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct StepExplanation {
    pub step_id: u32,
    #[serde(default)]
    pub rule_id: Option<String>,
    #[serde(default)]
    pub operation: Option<String>,
    pub title: String,
    pub short: String,
    #[serde(default)]
    pub detailed: DetailedText,
    #[serde(default)]
    pub deep: DeepText,
    #[serde(default)]
    pub focus: Option<String>,
    #[serde(default)]
    pub prerequisite_concepts: Vec<String>,
    #[serde(default)]
    pub missing: Vec<String>,
    /// Requested alternative angle ("plain", "why", ...), absent for the standard explanation.
    #[serde(default)]
    pub angle: Option<String>,
    /// Rendered text of the requested angle when the template provides it.
    #[serde(default)]
    pub angle_text: Option<String>,
    /// True when an angle was requested but the template has no text for it.
    #[serde(default)]
    pub angle_fallback: bool,
    /// Angles this template provides an alternative explanation for.
    #[serde(default)]
    pub angles_available: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Explanation {
    pub problem_id: String,
    pub domain: String,
    pub language: String,
    pub depth: String,
    #[serde(default)]
    pub angle: String,
    pub verification_status: String,
    pub summary: String,
    #[serde(default)]
    pub steps: Vec<StepExplanation>,
    #[serde(default)]
    pub missing: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, Default)]
pub struct ConceptRef {
    pub id: String,
    pub title: String,
    pub definition: String,
    #[serde(default)]
    pub examples: Vec<String>,
    #[serde(default)]
    pub prerequisites: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ConceptExplanation {
    pub concept_id: String,
    pub topic: String,
    pub title: String,
    pub definition: String,
    #[serde(default)]
    pub examples: Vec<String>,
    #[serde(default)]
    pub prerequisites: Vec<ConceptRef>,
    #[serde(default)]
    pub related: Vec<ConceptRef>,
    #[serde(default)]
    pub used_by_rules: Vec<String>,
    #[serde(default)]
    pub missing: Vec<String>,
    #[serde(default)]
    pub angle: Option<String>,
    #[serde(default)]
    pub angle_text: Option<String>,
    #[serde(default)]
    pub angle_fallback: bool,
    #[serde(default)]
    pub angles_available: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ScaffoldExplanation {
    pub step: StepExplanation,
    #[serde(default)]
    pub prerequisites: Vec<ConceptRef>,
    #[serde(default)]
    pub related: Vec<ConceptRef>,
    #[serde(default)]
    pub missing: Vec<String>,
}

pub const TUTORIAL_HINT_LEVELS: u32 = 3;

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct TutorialHint {
    pub step_id: u32,
    pub level: u32,
    pub max_level: u32,
    pub title: String,
    pub text: String,
    #[serde(default)]
    pub formula: String,
    #[serde(default)]
    pub missing: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, Default)]
pub struct TutorialProposal {
    #[serde(default)]
    pub rule_id: Option<String>,
    #[serde(default)]
    pub expression: Option<String>,
    #[serde(default)]
    pub result: Option<String>,
}

impl TutorialProposal {
    pub fn from_answer(text: &str) -> Self {
        Self {
            rule_id: None,
            expression: None,
            result: Some(text.trim().to_string()),
        }
    }

    pub fn is_empty(&self) -> bool {
        self.rule_id
            .as_deref()
            .map(str::trim)
            .unwrap_or("")
            .is_empty()
            && self
                .expression
                .as_deref()
                .map(str::trim)
                .unwrap_or("")
                .is_empty()
            && self
                .result
                .as_deref()
                .map(str::trim)
                .unwrap_or("")
                .is_empty()
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct TutorialFeedback {
    pub step_id: u32,
    pub accepted: bool,
    pub message: String,
    #[serde(default)]
    pub matched: Vec<String>,
    #[serde(default)]
    pub mistake: String,
    #[serde(default)]
    pub explanation: Option<StepExplanation>,
    #[serde(default)]
    pub next_hint: Option<TutorialHint>,
    #[serde(default)]
    pub prerequisites: Vec<ConceptRef>,
    #[serde(default)]
    pub missing: Vec<String>,
}

fn tr(language: &str, ru: &str, uk: &str, en: &str) -> String {
    match language {
        "uk" => uk.to_string(),
        "en" => en.to_string(),
        _ => ru.to_string(),
    }
}

fn missing_template_message(key: &str, language: &str) -> String {
    tr(
        language,
        &format!("Объяснение для «{key}» пока не добавлено в базу знаний."),
        &format!("Пояснення для «{key}» ще не додано до бази знань."),
        &format!("No explanation for '{key}' has been added to the knowledge base yet."),
    )
}

struct Localizer<'a> {
    language: &'a str,
    missing: Vec<String>,
}

impl<'a> Localizer<'a> {
    fn new(language: &'a str) -> Self {
        Self {
            language,
            missing: Vec::new(),
        }
    }

    fn pick(&mut self, text: &LocalizedText, template_key: &str, field: &str) -> String {
        if let Some(value) = text.get(self.language) {
            return value.to_string();
        }
        for fallback in ["ru", "en", "uk"] {
            if let Some(value) = text.get(fallback) {
                if fallback != self.language {
                    let notice = format!(
                        "template '{template_key}': no '{}' text for '{field}', '{}' shown",
                        self.language, fallback
                    );
                    push_unique(&mut self.missing, notice);
                }
                return value.to_string();
            }
        }
        String::new()
    }

    fn pick_opt(&mut self, text: &LocalizedText, template_key: &str, field: &str) -> Option<String> {
        let value = self.pick(text, template_key, field);
        if value.trim().is_empty() {
            None
        } else {
            Some(value)
        }
    }
}

fn push_unique(list: &mut Vec<String>, item: String) {
    if !item.trim().is_empty() && !list.iter().any(|existing| existing == &item) {
        list.push(item);
    }
}

fn dedup(list: &mut Vec<String>) {
    let mut seen = BTreeSet::new();
    list.retain(|item| seen.insert(item.clone()));
}

fn non_empty(value: String) -> Option<String> {
    if value.trim().is_empty() {
        None
    } else {
        Some(value)
    }
}

fn value_text(value: &Value) -> String {
    value.to_display_string()
}

fn json_str(value: Option<&serde_json::Value>, key: &str) -> Option<String> {
    value
        .and_then(|node| node.get(key))
        .and_then(|node| node.as_str())
        .map(|text| text.to_string())
}

fn substitute(template: &str, tokens: &BTreeMap<String, String>) -> String {
    let chars: Vec<char> = template.chars().collect();
    let mut result = String::with_capacity(template.len());
    let mut index = 0;
    while index < chars.len() {
        if chars[index] == '{' {
            if let Some(offset) = chars[index + 1..].iter().position(|ch| *ch == '}') {
                let name: String = chars[index + 1..index + 1 + offset].iter().collect();
                if let Some(value) = tokens.get(&name) {
                    result.push_str(value);
                    index += offset + 2;
                    continue;
                }
            }
        }
        result.push(chars[index]);
        index += 1;
    }
    result
}

fn find_template<'a>(knowledge: &'a KnowledgeSnapshot, step: &Step) -> Option<&'a ExplanationTemplate> {
    let mut candidates: Vec<String> = Vec::new();
    if let Some(key) = &step.explanation_key {
        if !key.trim().is_empty() {
            candidates.push(key.clone());
        }
    }
    if let Some(rule_id) = &step.rule_id {
        candidates.push(format!("rule.{rule_id}"));
        candidates.push(rule_id.clone());
        if let Some(rule) = knowledge.rule(rule_id) {
            if !rule.explanation_key.trim().is_empty() {
                candidates.push(rule.explanation_key.clone());
            }
        }
    }
    if let Some(operation) = &step.operation {
        candidates.push(format!("math.symbolic.{operation}"));
        candidates.push(operation.clone());
    }
    for key in candidates {
        if let Some(template) = knowledge.explanation(&key) {
            return Some(template);
        }
    }
    None
}

fn build_tokens(
    problem: Option<&ProblemModel>,
    candidate: Option<&CandidateSolution>,
    step: &Step,
    rule: Option<&Rule>,
) -> BTreeMap<String, String> {
    let mut tokens: BTreeMap<String, String> = BTreeMap::new();
    if let Some(problem) = problem {
        for known in &problem.knowns {
            let mut text = value_text(&known.value);
            if let Some(unit) = &known.unit {
                if !unit.trim().is_empty() {
                    text.push(' ');
                    text.push_str(unit);
                }
            }
            tokens.insert(known.symbol.clone(), text);
        }
    }
    if let Some(candidate) = candidate {
        for previous in &candidate.steps {
            if previous.step_id >= step.step_id {
                continue;
            }
            if let Some(result) = &previous.result {
                tokens.insert(result.symbol.clone(), value_text(&result.value));
            }
        }
    }
    let expression = step.expression.clone().unwrap_or_default();
    let original = json_str(step.visualization_data.as_ref(), "original").unwrap_or_default();
    let equivalence =
        json_str(step.visualization_data.as_ref(), "equivalence_condition").unwrap_or_default();
    let (result_text, result_symbol, result_value) = match &step.result {
        Some(result) => (
            format!("{} = {}", result.symbol, value_text(&result.value)),
            result.symbol.clone(),
            value_text(&result.value),
        ),
        None => (expression.clone(), String::new(), String::new()),
    };
    tokens.insert("expression".to_string(), expression);
    tokens.insert("original".to_string(), original);
    tokens.insert("equivalence_condition".to_string(), equivalence);
    tokens.insert("result".to_string(), result_text);
    tokens.insert("result_symbol".to_string(), result_symbol.clone());
    tokens.insert("result_value".to_string(), result_value.clone());
    tokens.insert(
        "operation".to_string(),
        step.operation.clone().unwrap_or_default(),
    );
    tokens.insert(
        "rule_id".to_string(),
        step.rule_id.clone().unwrap_or_default(),
    );
    if let Some(rule) = rule {
        tokens.insert("rule_name".to_string(), rule.name.clone());
        tokens.insert("rule_description".to_string(), rule.description.clone());
        tokens.insert("formula".to_string(), rule.expression.clone());
    }
    if let Some(result) = &step.result {
        tokens.insert(result.symbol.clone(), value_text(&result.value));
    }
    if !result_symbol.is_empty() {
        tokens.insert(result_symbol, result_value);
    }
    tokens
}

fn fallback_what(language: &str, rule: Option<&Rule>, tokens: &BTreeMap<String, String>) -> String {
    if rule.is_some() {
        substitute(
            &tr(
                language,
                "Применяем правило «{rule_name}»: {formula}.",
                "Застосовуємо правило «{rule_name}»: {formula}.",
                "Apply the rule '{rule_name}': {formula}.",
            ),
            tokens,
        )
    } else {
        let original = tokens.get("original").map(String::as_str).unwrap_or("");
        let template = if original.trim().is_empty() {
            tr(
                language,
                "Выполняем преобразование «{operation}»: {expression}.",
                "Виконуємо перетворення «{operation}»: {expression}.",
                "Apply the transformation '{operation}': {expression}.",
            )
        } else {
            tr(
                language,
                "Выполняем преобразование «{operation}»: {original} → {expression}.",
                "Виконуємо перетворення «{operation}»: {original} → {expression}.",
                "Apply the transformation '{operation}': {original} → {expression}.",
            )
        };
        substitute(&template, tokens)
    }
}

fn build_step_explanation(
    problem: Option<&ProblemModel>,
    candidate: Option<&CandidateSolution>,
    step: &Step,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
    focus: Option<&str>,
) -> StepExplanation {
    let language = normalize_language(&options.language).unwrap_or(DEFAULT_LANGUAGE);
    let mut loc = Localizer::new(language);
    let rule = step.rule_id.as_deref().and_then(|id| knowledge.rule(id));
    let template = find_template(knowledge, step);
    let fallback_key = step
        .explanation_key
        .clone()
        .or_else(|| step.rule_id.clone())
        .or_else(|| {
            step.operation
                .as_ref()
                .map(|operation| format!("math.symbolic.{operation}"))
        })
        .unwrap_or_else(|| format!("step-{}", step.step_id));
    let mut missing: Vec<String> = Vec::new();
    let mut tokens = build_tokens(problem, candidate, step, rule);

    let template_formula = template
        .map(|item| substitute(item.detailed.formula.trim(), &tokens))
        .unwrap_or_default();
    let formula = non_empty(template_formula)
        .or_else(|| {
            ["formula", "original", "expression"]
                .iter()
                .find_map(|key| tokens.get(*key).filter(|value| !value.trim().is_empty()).cloned())
        })
        .unwrap_or_else(|| {
            tr(
                language,
                "формула не указана",
                "формула не вказана",
                "no formula given",
            )
        });
    tokens.insert("formula".to_string(), formula.clone());

    let template_substitution = template
        .map(|item| substitute(item.detailed.substitution.trim(), &tokens))
        .unwrap_or_default();
    let substitution = non_empty(template_substitution).unwrap_or_else(|| {
        let original = tokens.get("original").cloned().unwrap_or_default();
        let expression = tokens.get("expression").cloned().unwrap_or_default();
        let result = tokens.get("result").cloned().unwrap_or_default();
        if !original.trim().is_empty() && !expression.trim().is_empty() {
            format!("{original} → {expression}")
        } else if !result.trim().is_empty() {
            format!("{formula} → {result}")
        } else {
            formula.clone()
        }
    });
    tokens.insert("substitution".to_string(), substitution.clone());

    let (title, short, what, why, result, warnings, deep_intro, micro_steps) =
        if let Some(template) = template {
            let title = loc
                .pick_opt(&template.title, &template.key, "title")
                .unwrap_or_else(|| template.key.clone());
            let short = loc.pick(&template.short, &template.key, "short");
            let what = loc.pick(&template.detailed.what, &template.key, "detailed.what");
            let why = loc.pick(&template.detailed.why, &template.key, "detailed.why");
            let result = loc.pick(&template.detailed.result, &template.key, "detailed.result");
            let warnings = loc.pick(&template.detailed.warnings, &template.key, "detailed.warnings");
            let deep_intro = loc.pick(&template.deep.intro, &template.key, "deep.intro");
            let micro_steps: Vec<String> = template
                .deep
                .micro_steps
                .iter()
                .map(|text| loc.pick(text, &template.key, "deep.micro_steps"))
                .collect();
            (
                title,
                short,
                what,
                why,
                result,
                warnings,
                deep_intro,
                micro_steps,
            )
        } else {
            missing.push(missing_template_message(&fallback_key, language));
            let title = rule
                .map(|item| item.name.clone())
                .or_else(|| step.operation.clone())
                .unwrap_or_else(|| fallback_key.clone());
            (
                title,
                String::new(),
                String::new(),
                String::new(),
                String::new(),
                String::new(),
                String::new(),
                Vec::new(),
            )
        };

    let title = substitute(&title, &tokens);
    let short = non_empty(substitute(&short, &tokens)).unwrap_or_else(|| {
        substitute(
            &tr(
                language,
                "Шаг {step_id}: {rule_name_or_operation}.",
                "Крок {step_id}: {rule_name_or_operation}.",
                "Step {step_id}: {rule_name_or_operation}.",
            ),
            &{
                let mut with_step = tokens.clone();
                with_step.insert("step_id".to_string(), step.step_id.to_string());
                with_step.insert(
                    "rule_name_or_operation".to_string(),
                    if rule.is_some() {
                        tokens.get("rule_name").cloned().unwrap_or_default()
                    } else {
                        tokens.get("operation").cloned().unwrap_or_default()
                    },
                );
                with_step
            },
        )
    });
    let what = non_empty(substitute(&what, &tokens))
        .unwrap_or_else(|| fallback_what(language, rule, &tokens));
    let why = non_empty(substitute(&why, &tokens))
        .or_else(|| rule.map(|item| item.description.clone()).filter(|text| !text.trim().is_empty()))
        .or_else(|| json_str(step.explanation_data.as_ref(), "rule"))
        .unwrap_or_else(|| {
            tr(
                language,
                "Шаг следует из условия задачи и уже известных величин.",
                "Крок спирається на умову задачі та вже відомі величини.",
                "The step follows from the problem statement and the values already known.",
            )
        });
    let result = non_empty(substitute(&result, &tokens)).unwrap_or_else(|| {
        tokens
            .get("result")
            .cloned()
            .filter(|text| !text.trim().is_empty())
            .unwrap_or_else(|| expression_or_formula(&tokens, &formula))
    });

    let mut warning_parts: Vec<String> = Vec::new();
    if let Some(text) = non_empty(substitute(&warnings, &tokens)) {
        warning_parts.push(text);
    }
    if !step.constraints.is_empty() {
        warning_parts.push(format!(
            "{}: {}",
            tr(language, "Ограничения", "Обмеження", "Constraints"),
            step.constraints.join("; ")
        ));
    }
    if !step.preconditions.is_empty() {
        warning_parts.push(format!(
            "{}: {}",
            tr(
                language,
                "Предусловия",
                "Передумови",
                "Preconditions"
            ),
            step.preconditions.join("; ")
        ));
    }
    let warnings = warning_parts.join(" ");

    let deep_intro = non_empty(substitute(&deep_intro, &tokens)).unwrap_or_else(|| why.clone());
    let mut micro_steps: Vec<String> = micro_steps
        .into_iter()
        .map(|item| substitute(&item, &tokens))
        .filter(|item| !item.trim().is_empty())
        .collect();
    if micro_steps.is_empty() {
        micro_steps = vec![
            substitute(
                &tr(
                    language,
                    "Формула: {formula}.",
                    "Формула: {formula}.",
                    "Formula: {formula}.",
                ),
                &tokens,
            ),
            substitute(
                &tr(
                    language,
                    "Подстановка: {substitution}.",
                    "Підстановка: {substitution}.",
                    "Substitution: {substitution}.",
                ),
                &tokens,
            ),
            substitute(
                &tr(
                    language,
                    "Результат: {result}.",
                    "Результат: {result}.",
                    "Result: {result}.",
                ),
                &tokens,
            ),
        ];
    }

    let mut focus_value = None;
    if let Some(focus_text) = focus.map(str::trim).filter(|item| !item.is_empty()) {
        focus_value = Some(focus_text.to_string());
        let needle = focus_text.to_lowercase();
        let matched: Vec<String> = micro_steps
            .iter()
            .filter(|item| item.to_lowercase().contains(&needle))
            .cloned()
            .collect();
        if matched.is_empty() {
            push_unique(
                &mut missing,
                tr(
                    language,
                    &format!("В разборе шага нет отдельного упоминания «{focus_text}», показан полный разбор."),
                    &format!("У розборі кроку немає окремої згадки «{focus_text}», показано повний розбір."),
                    &format!("The step breakdown has no separate mention of '{focus_text}'; the full breakdown is shown."),
                ),
            );
        } else {
            micro_steps = matched;
        }
    }

    let prerequisite_concepts: Vec<String> = step
        .rule_id
        .as_deref()
        .map(|rule_id| {
            knowledge
                .concepts_for_rule(rule_id)
                .into_iter()
                .map(|concept| concept.id.clone())
                .collect()
        })
        .unwrap_or_default();

    let detailed = if options.depth == Depth::Short {
        DetailedText::default()
    } else {
        DetailedText {
            what,
            why,
            formula,
            substitution,
            result,
            warnings,
        }
    };
    let deep = if options.depth == Depth::Deep {
        DeepText {
            intro: deep_intro,
            micro_steps,
        }
    } else {
        DeepText::default()
    };
    let mut angles_available: Vec<String> = Vec::new();
    if let Some(template) = template {
        for angle in template.angles.keys() {
            if EXPLANATION_ANGLES.contains(&angle.as_str()) {
                angles_available.push(angle.clone());
            }
        }
    }
    let mut angle_name = None;
    let mut angle_text = None;
    let mut angle_fallback = false;
    if !options.angle.is_standard() {
        let key = options.angle.as_str();
        angle_name = Some(key.to_string());
        let text = template
            .and_then(|template| template.angles.get(key))
            .map(|text| loc.pick(text, &fallback_key, "angles"))
            .unwrap_or_default();
        match non_empty(substitute(&text, &tokens)) {
            Some(rendered) => angle_text = Some(rendered),
            None => angle_fallback = true,
        }
    }
    dedup(&mut missing);

    let mut explanation = StepExplanation {
        step_id: step.step_id,
        rule_id: step.rule_id.clone(),
        operation: step.operation.clone(),
        title,
        short,
        detailed,
        deep,
        focus: focus_value,
        prerequisite_concepts,
        missing,
        angle: angle_name,
        angle_text,
        angle_fallback,
        angles_available,
    };
    let display_symbols = display_symbols_for_step(problem, step, rule);
    prettify_explanation(&mut explanation, &display_symbols, language);
    explanation
}

fn display_symbols_for_step(
    problem: Option<&ProblemModel>,
    step: &Step,
    rule: Option<&Rule>,
) -> BTreeSet<String> {
    let mut symbols: BTreeSet<String> = BTreeSet::new();
    if let Some(rule) = rule {
        for item in rule.inputs.iter().chain(rule.outputs.iter()) {
            if !item.symbol.trim().is_empty() {
                symbols.insert(item.symbol.clone());
            }
        }
    }
    for symbol in &step.inputs {
        let symbol = symbol.trim();
        if !symbol.is_empty() && !symbol.contains(char::is_whitespace) {
            symbols.insert(symbol.to_string());
        }
    }
    if let Some(result) = &step.result {
        if !result.symbol.trim().is_empty() {
            symbols.insert(result.symbol.trim().to_string());
        }
    }
    if let Some(problem) = problem {
        for item in &problem.knowns {
            symbols.insert(item.symbol.trim().to_string());
        }
        for item in &problem.unknowns {
            symbols.insert(item.symbol.trim().to_string());
        }
        for symbol in &problem.requested_outputs {
            symbols.insert(symbol.trim().to_string());
        }
    }
    symbols.retain(|symbol| !symbol.is_empty());
    symbols
}

fn prettify_explanation(
    explanation: &mut StepExplanation,
    display: &BTreeSet<String>,
    language: &str,
) {
    explanation.title = symbols::prettify_prose(&explanation.title, language, display);
    explanation.short = symbols::prettify_prose(&explanation.short, language, display);
    explanation.detailed.what =
        symbols::prettify_prose(&explanation.detailed.what, language, display);
    explanation.detailed.why =
        symbols::prettify_prose(&explanation.detailed.why, language, display);
    explanation.detailed.formula = symbols::prettify_formula(&explanation.detailed.formula, display);
    explanation.detailed.substitution =
        symbols::prettify_prose(&explanation.detailed.substitution, language, display);
    explanation.detailed.result =
        symbols::prettify_prose(&explanation.detailed.result, language, display);
    explanation.detailed.warnings =
        symbols::prettify_prose(&explanation.detailed.warnings, language, display);
    explanation.deep.intro =
        symbols::prettify_prose(&explanation.deep.intro, language, display);
    for micro_step in &mut explanation.deep.micro_steps {
        *micro_step = symbols::prettify_prose(micro_step, language, display);
    }
    if let Some(text) = &mut explanation.angle_text {
        *text = symbols::prettify_prose(text, language, display);
    }
    for notice in &mut explanation.missing {
        *notice = symbols::prettify_prose(notice, language, display);
    }
}

fn prettify_concept_ref(item: &mut ConceptRef) {
    item.title = symbols::prettify_concept(&item.title);
    item.definition = symbols::prettify_concept(&item.definition);
    for example in &mut item.examples {
        *example = symbols::prettify_concept(example);
    }
    for prerequisite in &mut item.prerequisites {
        *prerequisite = symbols::prettify_concept(prerequisite);
    }
}

fn expression_or_formula(tokens: &BTreeMap<String, String>, formula: &str) -> String {
    tokens
        .get("expression")
        .cloned()
        .filter(|text| !text.trim().is_empty())
        .unwrap_or_else(|| formula.to_string())
}

pub fn explain(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    report: &VerificationReport,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Explanation {
    let options = options.normalized();
    let language = options.language.as_str();
    let mut steps = Vec::new();
    let mut missing = Vec::new();
    for step in &candidate.steps {
        let step_explanation = build_step_explanation(
            Some(problem),
            Some(candidate),
            step,
            knowledge,
            &options,
            None,
        );
        for notice in &step_explanation.missing {
            push_unique(&mut missing, notice.clone());
        }
        steps.push(step_explanation);
    }
    if steps.is_empty() {
        push_unique(
            &mut missing,
            tr(
                language,
                "В решении нет шагов для объяснения.",
                "У розв'язку немає кроків для пояснення.",
                "The solution has no steps to explain.",
            ),
        );
    }
    let status = report.status.as_str().to_string();
    let summary = tr(
        language,
        &format!(
            "Задача {}: статус {}, шагов {}.",
            problem.problem_id,
            status,
            steps.len()
        ),
        &format!(
            "Задача {}: статус {}, кроків {}.",
            problem.problem_id,
            status,
            steps.len()
        ),
        &format!(
            "Problem {}: status {}, steps {}.",
            problem.problem_id,
            status,
            steps.len()
        ),
    );
    Explanation {
        problem_id: problem.problem_id.clone(),
        domain: problem.domain.clone(),
        language: language.to_string(),
        depth: options.depth.as_str().to_string(),
        angle: options.angle.as_str().to_string(),
        verification_status: status,
        summary,
        steps,
        missing,
    }
}

pub fn explain_step(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    step_id: u32,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Option<StepExplanation> {
    let options = options.normalized();
    let step = candidate.steps.iter().find(|item| item.step_id == step_id)?;
    Some(build_step_explanation(
        Some(problem),
        Some(candidate),
        step,
        knowledge,
        &options,
        None,
    ))
}

pub fn explain_detail(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    step_id: u32,
    focus: Option<&str>,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Option<StepExplanation> {
    let mut deep = options.normalized();
    deep.depth = Depth::Deep;
    let step = candidate.steps.iter().find(|item| item.step_id == step_id)?;
    Some(build_step_explanation(
        Some(problem),
        Some(candidate),
        step,
        knowledge,
        &deep,
        focus,
    ))
}

fn concept_ref(concept: &Concept, loc: &mut Localizer, with_examples: bool) -> ConceptRef {
    let title = loc
        .pick_opt(&concept.title, &concept.id, "title")
        .unwrap_or_else(|| concept.id.clone());
    let definition = loc.pick(&concept.definition, &concept.id, "definition");
    let examples = if with_examples {
        concept
            .examples
            .iter()
            .filter_map(|example| loc.pick_opt(example, &concept.id, "examples"))
            .collect()
    } else {
        Vec::new()
    };
    let mut item = ConceptRef {
        id: concept.id.clone(),
        title,
        definition,
        examples,
        prerequisites: concept.prerequisites.clone(),
    };
    prettify_concept_ref(&mut item);
    item
}

fn collect_prerequisites(
    knowledge: &KnowledgeSnapshot,
    concept_id: &str,
    visited: &mut BTreeSet<String>,
    out: &mut Vec<ConceptRef>,
    loc: &mut Localizer,
) {
    if !visited.insert(concept_id.to_string()) {
        return;
    }
    let Some(concept) = knowledge.concept(concept_id) else {
        return;
    };
    for prerequisite in &concept.prerequisites {
        collect_prerequisites(knowledge, prerequisite, visited, out, loc);
    }
    out.push(concept_ref(concept, loc, true));
}

pub fn explain_with_scaffold(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    step_id: u32,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Option<ScaffoldExplanation> {
    let options = options.normalized();
    let language = options.language.as_str();
    let step = candidate.steps.iter().find(|item| item.step_id == step_id)?;
    let step_explanation = build_step_explanation(
        Some(problem),
        Some(candidate),
        step,
        knowledge,
        &options,
        None,
    );
    let mut loc = Localizer::new(language);
    let mut missing = step_explanation.missing.clone();
    let concepts: Vec<&Concept> = step
        .rule_id
        .as_deref()
        .map(|rule_id| knowledge.concepts_for_rule(rule_id))
        .unwrap_or_default();
    if concepts.is_empty() {
        push_unique(
            &mut missing,
            tr(
                language,
                "Для этого шага пока не указаны понятия в базе знаний.",
                "Для цього кроку ще не вказано поняття в базі знань.",
                "No concepts are linked to this step in the knowledge base yet.",
            ),
        );
    }
    let own_ids: BTreeSet<String> = concepts.iter().map(|concept| concept.id.clone()).collect();
    let mut prerequisite_ids: BTreeSet<String> = BTreeSet::new();
    let mut prerequisites: Vec<ConceptRef> = Vec::new();
    for concept in &concepts {
        collect_prerequisites(
            knowledge,
            &concept.id,
            &mut prerequisite_ids,
            &mut prerequisites,
            &mut loc,
        );
    }
    let mut related: Vec<ConceptRef> = Vec::new();
    let mut related_ids: BTreeSet<String> = BTreeSet::new();
    for concept in &concepts {
        for related_id in &concept.related {
            if own_ids.contains(related_id)
                || prerequisite_ids.contains(related_id)
                || !related_ids.insert(related_id.clone())
            {
                continue;
            }
            if let Some(related_concept) = knowledge.concept(related_id) {
                related.push(concept_ref(related_concept, &mut loc, true));
            }
        }
    }
    for notice in &loc.missing {
        push_unique(&mut missing, notice.clone());
    }
    dedup(&mut missing);
    Some(ScaffoldExplanation {
        step: step_explanation,
        prerequisites,
        related,
        missing,
    })
}

pub fn explain_concept(
    concept_id: &str,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Option<ConceptExplanation> {
    let options = options.normalized();
    let language = options.language.as_str();
    let concept = knowledge.concept(concept_id)?;
    let mut loc = Localizer::new(language);
    let title = loc
        .pick_opt(&concept.title, &concept.id, "title")
        .unwrap_or_else(|| concept.id.clone());
    let definition = loc.pick(&concept.definition, &concept.id, "definition");
    let with_examples = options.depth != Depth::Short;
    let examples = if with_examples {
        concept
            .examples
            .iter()
            .filter_map(|example| loc.pick_opt(example, &concept.id, "examples"))
            .collect()
    } else {
        Vec::new()
    };
    let mut prerequisites: Vec<ConceptRef> = Vec::new();
    let mut prerequisite_ids: BTreeSet<String> = BTreeSet::new();
    if options.depth == Depth::Deep {
        for id in &concept.prerequisites {
            collect_prerequisites(knowledge, id, &mut prerequisite_ids, &mut prerequisites, &mut loc);
        }
    } else {
        for id in &concept.prerequisites {
            if let Some(prerequisite) = knowledge.concept(id) {
                prerequisite_ids.insert(id.clone());
                prerequisites.push(concept_ref(prerequisite, &mut loc, with_examples));
            }
        }
    }
    let mut related: Vec<ConceptRef> = Vec::new();
    let mut related_ids: BTreeSet<String> = BTreeSet::new();
    for id in &concept.related {
        if id == &concept.id
            || prerequisite_ids.contains(id)
            || !related_ids.insert(id.clone())
        {
            continue;
        }
        if let Some(related_concept) = knowledge.concept(id) {
            related.push(concept_ref(related_concept, &mut loc, with_examples));
        }
    }
    let mut angles_available: Vec<String> = Vec::new();
    for angle in concept.angles.keys() {
        if EXPLANATION_ANGLES.contains(&angle.as_str()) {
            angles_available.push(angle.clone());
        }
    }
    let mut angle_name = None;
    let mut angle_text = None;
    let mut angle_fallback = false;
    if !options.angle.is_standard() {
        let key = options.angle.as_str();
        angle_name = Some(key.to_string());
        let text = concept
            .angles
            .get(key)
            .map(|text| loc.pick(text, &concept.id, "angles"))
            .unwrap_or_default();
        match non_empty(text) {
            Some(rendered) => angle_text = Some(rendered),
            None => angle_fallback = true,
        }
    }
    let mut missing = loc.missing.clone();
    dedup(&mut missing);
    let mut explanation = ConceptExplanation {
        concept_id: concept.id.clone(),
        topic: concept.topic.clone(),
        title: symbols::prettify_concept(&title),
        definition: symbols::prettify_concept(&definition),
        examples: examples
            .iter()
            .map(|example| symbols::prettify_concept(example))
            .collect(),
        prerequisites,
        related,
        used_by_rules: concept.rule_ids.clone(),
        missing: missing
            .iter()
            .map(|notice| symbols::prettify_concept(notice))
            .collect(),
        angle: angle_name,
        angle_text: angle_text.as_deref().map(symbols::prettify_concept),
        angle_fallback,
        angles_available,
    };
    prettify_concept_refs(&mut explanation.related);
    Some(explanation)
}

fn prettify_concept_refs(items: &mut [ConceptRef]) {
    for item in items {
        prettify_concept_ref(item);
    }
}

fn normalize_answer_text(text: &str) -> String {
    text.trim()
        .to_lowercase()
        .chars()
        .filter(|ch| !ch.is_whitespace())
        .map(|ch| match ch {
            '−' | '–' | '—' => '-',
            ',' => '.',
            other => other,
        })
        .collect()
}

pub fn tutorial_hint(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    step_id: u32,
    level: u32,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Option<TutorialHint> {
    if !candidate.steps.iter().any(|item| item.step_id == step_id) {
        return None;
    }
    let language = normalize_language(&options.language).unwrap_or(DEFAULT_LANGUAGE).to_string();
    let level = level.clamp(1, TUTORIAL_HINT_LEVELS);
    let short_options = ExplainOptions::new(language.clone(), Depth::Short);
    let detailed_options = ExplainOptions::new(language.clone(), Depth::Detailed);
    let short = explain_step(problem, candidate, step_id, knowledge, &short_options)?;
    let detailed = explain_step(problem, candidate, step_id, knowledge, &detailed_options)?;
    let (text, formula, missing) = match level {
        1 => (short.short.clone(), String::new(), short.missing.clone()),
        2 => {
            let why = if detailed.detailed.why.trim().is_empty() {
                detailed.short.clone()
            } else {
                detailed.detailed.why.clone()
            };
            (why, detailed.detailed.formula.clone(), detailed.missing.clone())
        }
        _ => {
            let parts: Vec<&str> = [
                detailed.detailed.what.as_str(),
                detailed.detailed.substitution.as_str(),
                detailed.detailed.result.as_str(),
            ]
            .into_iter()
            .map(str::trim)
            .filter(|part| !part.is_empty())
            .collect();
            (parts.join(" "), detailed.detailed.formula.clone(), detailed.missing.clone())
        }
    };
    Some(TutorialHint {
        step_id,
        level,
        max_level: TUTORIAL_HINT_LEVELS,
        title: short.title.clone(),
        text,
        formula,
        missing,
    })
}

pub fn tutorial_check_step(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    step_id: u32,
    proposal: &TutorialProposal,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Option<TutorialFeedback> {
    let step = candidate.steps.iter().find(|item| item.step_id == step_id)?;
    let language = normalize_language(&options.language).unwrap_or(DEFAULT_LANGUAGE).to_string();
    let detailed_options = ExplainOptions::new(language.clone(), Depth::Detailed);
    let detailed = explain_step(problem, candidate, step_id, knowledge, &detailed_options)?;
    let scaffold = explain_with_scaffold(problem, candidate, step_id, knowledge, options);
    let rule = step.rule_id.as_deref().and_then(|id| knowledge.rule(id));
    let tokens = build_tokens(Some(problem), Some(candidate), step, rule);
    let expected_rule_id = step.rule_id.clone().unwrap_or_default();
    let expected_operation = step.operation.clone().unwrap_or_default();
    let expected_rule_name = tokens.get("rule_name").cloned().unwrap_or_default();
    let expected_expression = step
        .expression
        .clone()
        .unwrap_or_else(|| tokens.get("expression").cloned().unwrap_or_default());
    let expected_original = tokens.get("original").cloned().unwrap_or_default();
    let expected_result_value = tokens.get("result_value").cloned().unwrap_or_default();
    let expected_result_full = tokens.get("result").cloned().unwrap_or_default();
    let expected_result_rhs = expected_result_full
        .rsplit_once('=')
        .map(|(_, rhs)| rhs.trim().to_string())
        .unwrap_or_default();

    let prerequisite_refs: Vec<ConceptRef> = scaffold
        .as_ref()
        .map(|item| item.prerequisites.clone())
        .unwrap_or_default();
    let mut missing: Vec<String> = detailed.missing.clone();
    if let Some(scaffold) = &scaffold {
        for notice in &scaffold.missing {
            push_unique(&mut missing, notice.clone());
        }
    }

    if proposal.is_empty() {
        let message = tr(
            &language,
            &format!("Предложите следующий ход для шага {step_id}: правило, выражение или результат."),
            &format!("Запропонуйте наступний хід для кроку {step_id}: правило, вираз або результат."),
            &format!("Propose the next move for step {step_id}: a rule, an expression or a result."),
        );
        return Some(TutorialFeedback {
            step_id,
            accepted: false,
            message,
            matched: Vec::new(),
            mistake: "empty_proposal".to_string(),
            explanation: None,
            next_hint: tutorial_hint(problem, candidate, step_id, 1, knowledge, options),
            prerequisites: prerequisite_refs,
            missing,
        });
    }

    let mut matched: Vec<String> = Vec::new();
    let mut mismatches: Vec<String> = Vec::new();

    if let Some(proposed) = proposal
        .rule_id
        .as_deref()
        .map(str::trim)
        .filter(|text| !text.is_empty())
    {
        let normalized = proposed.to_lowercase();
        let matches_rule = [
            expected_rule_id.as_str(),
            expected_operation.as_str(),
            expected_rule_name.as_str(),
        ]
        .iter()
        .any(|expected| !expected.trim().is_empty() && expected.to_lowercase() == normalized);
        if matches_rule {
            matched.push("rule".to_string());
        } else {
            let expected = if !expected_rule_id.is_empty() {
                expected_rule_id.clone()
            } else {
                expected_operation.clone()
            };
            let expected_label = if expected_rule_name.is_empty() {
                expected
            } else {
                format!("{expected_rule_name} ({expected})")
            };
            mismatches.push(tr(
                &language,
                &format!("предложено правило «{proposed}», а шаг выполняется правилом «{expected_label}»"),
                &format!("запропоновано правило «{proposed}», а крок виконується правилом «{expected_label}»"),
                &format!("proposed rule '{proposed}', but the step uses '{expected_label}'"),
            ));
        }
    }

    if let Some(proposed) = proposal
        .expression
        .as_deref()
        .map(str::trim)
        .filter(|text| !text.is_empty())
    {
        let normalized = normalize_answer_text(proposed);
        let matches_expression = [expected_expression.as_str(), expected_original.as_str()]
            .iter()
            .any(|expected| {
                !expected.trim().is_empty() && normalize_answer_text(expected) == normalized
            });
        if matches_expression {
            matched.push("expression".to_string());
        } else {
            mismatches.push(tr(
                &language,
                &format!("предложено выражение «{proposed}», а на этом шаге получается «{expected_expression}»"),
                &format!("запропоновано вираз «{proposed}», а на цьому кроці виходить «{expected_expression}»"),
                &format!("proposed expression '{proposed}', but this step gives '{expected_expression}'"),
            ));
        }
    }

    if let Some(proposed) = proposal
        .result
        .as_deref()
        .map(str::trim)
        .filter(|text| !text.is_empty())
    {
        let normalized = normalize_answer_text(proposed);
        let matches_result = [
            expected_result_value.as_str(),
            expected_result_full.as_str(),
            expected_result_rhs.as_str(),
        ]
        .iter()
        .any(|expected| {
            !expected.trim().is_empty() && normalize_answer_text(expected) == normalized
        });
        if matches_result {
            matched.push("result".to_string());
        } else {
            mismatches.push(tr(
                &language,
                &format!("получено «{proposed}», а после этого шага должно быть «{expected_result_full}»"),
                &format!("отримано «{proposed}», а після цього кроку має бути «{expected_result_full}»"),
                &format!("got '{proposed}', but this step should give '{expected_result_full}'"),
            ));
        }
    }

    if mismatches.is_empty() {
        let next_step_id = candidate
            .steps
            .iter()
            .map(|item| item.step_id)
            .filter(|id| *id > step_id)
            .min();
        let next_hint = next_step_id
            .and_then(|id| tutorial_hint(problem, candidate, id, 1, knowledge, options));
        let mut message = tr(
            &language,
            &format!("Верно! Шаг {step_id} выполнен правильно."),
            &format!("Правильно! Крок {step_id} виконано правильно."),
            &format!("Correct! Step {step_id} is done right."),
        );
        if let Some(next) = &next_hint {
            message.push(' ');
            message.push_str(&tr(
                &language,
                &format!("Следующий шаг — {}.", next.step_id),
                &format!("Наступний крок — {}.", next.step_id),
                &format!("Next step is {}.", next.step_id),
            ));
        }
        return Some(TutorialFeedback {
            step_id,
            accepted: true,
            message,
            matched,
            mistake: String::new(),
            explanation: Some(detailed),
            next_hint,
            prerequisites: prerequisite_refs,
            missing,
        });
    }

    let details = mismatches.join("; ");
    let mut message = tr(
        &language,
        &format!("Пока не совпадает: {details}. {}", detailed.short),
        &format!("Поки не збігається: {details}. {}", detailed.short),
        &format!("Not quite yet: {details}. {}", detailed.short),
    );
    if !prerequisite_refs.is_empty() {
        let titles: Vec<String> = prerequisite_refs
            .iter()
            .map(|item| item.title.clone())
            .collect();
        message.push(' ');
        message.push_str(&tr(
            &language,
            &format!("Повторите теорию: {}.", titles.join(", ")),
            &format!("Повторіть теорію: {}.", titles.join(", ")),
            &format!("Review the theory: {}.", titles.join(", ")),
        ));
    }
    Some(TutorialFeedback {
        step_id,
        accepted: false,
        message,
        matched,
        mistake: details,
        explanation: Some(detailed),
        next_hint: tutorial_hint(problem, candidate, step_id, 2, knowledge, options),
        prerequisites: prerequisite_refs,
        missing,
    })
}

pub fn tutorial_solution(
    problem: &ProblemModel,
    candidate: &CandidateSolution,
    report: &VerificationReport,
    knowledge: &KnowledgeSnapshot,
    options: &ExplainOptions,
) -> Explanation {
    let mut full = options.normalized();
    full.depth = Depth::Detailed;
    explain(problem, candidate, report, knowledge, &full)
}
