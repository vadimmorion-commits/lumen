pub mod app;
pub mod golden;
pub mod problems;
pub mod scenes;

use std::path::{Path, PathBuf};
use std::sync::Arc;

use lumen_core::domain::{DomainModule, OperationSpec};
use lumen_core::limits::Limits;
use lumen_core::model::ProblemModel;
use lumen_core::trace::{CandidateSolution, VerificationReport, VerificationStatus};
use lumen_knowledge::validate::check_depends_on_graph;
use lumen_knowledge::{
    load_concepts_dir, load_explanations_dir, load_package, ConceptPackage, ExplanationPackage,
    KnowledgeError, KnowledgeSnapshot,
};
use lumen_chemistry::ChemistryDomain;
use lumen_math::MathDomain;
use lumen_physics::PhysicsDomain;
use lumen_solver::{normalize_domain, solve, SolverContext};
use serde::Serialize;

pub const KNOWLEDGE_SCHEMA_PATH: &str = "knowledge/schemas/rule.v1.json";
pub const CONCEPT_SCHEMA_PATH: &str = "knowledge/schemas/concept.v1.json";
pub const EXPLANATION_SCHEMA_PATH: &str = "knowledge/schemas/explanation.v1.json";

pub fn find_workspace_root() -> PathBuf {
    if let Ok(root) = std::env::var("LUMEN_ROOT") {
        let path = PathBuf::from(root);
        if path.exists() {
            return path;
        }
    }
    let cwd = std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
    let mut starts = vec![cwd.clone()];
    if let Ok(executable) = std::env::current_exe() {
        starts.push(executable);
    }
    for start in starts {
        let mut current: Option<&Path> = Some(start.as_path());
        while let Some(directory) = current {
            if directory.join("knowledge").is_dir() {
                return directory.to_path_buf();
            }
            current = directory.parent();
        }
    }
    cwd
}

pub const DOMAIN_IDS: &[&str] = &["mathematics", "physics", "chemistry"];

pub fn domain_for(name: &str) -> Option<Arc<dyn DomainModule>> {
    match normalize_domain(name).as_str() {
        "mathematics" => Some(Arc::new(MathDomain::new())),
        "physics" => Some(Arc::new(PhysicsDomain::new())),
        "chemistry" => Some(Arc::new(ChemistryDomain::new())),
        _ => None,
    }
}

pub fn domain_for_id(name: &str) -> &'static str {
    match normalize_domain(name).as_str() {
        "mathematics" => "mathematics",
        "physics" => "physics",
        "chemistry" => "chemistry",
        _ => "mathematics",
    }
}

pub fn has_knowledge(root: &Path, domain: &dyn DomainModule) -> bool {
    domain.knowledge_paths().iter().any(|relative| {
        let directory = root.join(relative);
        std::fs::read_dir(&directory)
            .map(|entries| {
                entries.flatten().any(|entry| {
                    entry.path().extension().and_then(|extension| extension.to_str()) == Some("json")
                })
            })
            .unwrap_or(false)
    })
}

pub fn domain_for_problem(problem: &ProblemModel) -> Option<Arc<dyn DomainModule>> {
    domain_for(&problem.domain)
}

pub fn load_domain_knowledge(
    root: &Path,
    domain: &dyn DomainModule,
) -> Result<KnowledgeSnapshot, KnowledgeError> {
    load_domains_knowledge(root, &[domain])
}

pub fn load_all_domains() -> Vec<Arc<dyn DomainModule>> {
    DOMAIN_IDS
        .iter()
        .filter_map(|id| domain_for(id))
        .collect()
}

pub fn load_all_knowledge(root: &Path) -> Result<KnowledgeSnapshot, KnowledgeError> {
    let domains = load_all_domains();
    let present: Vec<&dyn DomainModule> = domains
        .iter()
        .filter(|domain| has_knowledge(root, domain.as_ref()))
        .map(|domain| domain.as_ref())
        .collect();
    if present.is_empty() {
        return Ok(KnowledgeSnapshot::empty());
    }
    load_domains_knowledge(root, &present)
}

fn union_operations(domains: &[&dyn DomainModule]) -> Vec<OperationSpec> {
    let mut operations: Vec<OperationSpec> = Vec::new();
    for domain in domains {
        for operation in domain.operations() {
            let exists = operations
                .iter()
                .any(|known| known.id == operation.id && known.version == operation.version);
            if !exists {
                operations.push(operation);
            }
        }
    }
    operations
}

fn load_domains_knowledge(
    root: &Path,
    domains: &[&dyn DomainModule],
) -> Result<KnowledgeSnapshot, KnowledgeError> {
    let mut packages = Vec::new();
    for domain in domains {
        let allowed = domain.operations();
        for relative in domain.knowledge_paths() {
            let directory = root.join(&relative);
            let read_dir = std::fs::read_dir(&directory)
                .map_err(|error| KnowledgeError::Io(format!("{}: {error}", directory.display())))?;
            let mut files: Vec<PathBuf> = Vec::new();
            for entry in read_dir {
                let entry = entry?;
                let path = entry.path();
                if path.extension().and_then(|extension| extension.to_str()) == Some("json") {
                    files.push(path);
                }
            }
            files.sort();
            for path in files {
                packages.push(load_package(&path, &allowed)?);
            }
        }
    }
    if packages.is_empty() {
        let names = domains
            .iter()
            .map(|domain| domain.id())
            .collect::<Vec<_>>()
            .join(", ");
        return Err(KnowledgeError::Io(format!(
            "no knowledge packages found for domain '{names}'"
        )));
    }
    let mut snapshot = KnowledgeSnapshot::from_packages(packages)?;
    check_depends_on_graph(&snapshot.rules)?;
    let mut concept_packages: Vec<ConceptPackage> = Vec::new();
    for domain in domains {
        for relative in domain.concept_paths() {
            let directory = root.join(&relative);
            if !directory.is_dir() {
                continue;
            }
            concept_packages.extend(load_concepts_dir(&directory)?);
        }
    }
    if !concept_packages.is_empty() {
        snapshot = snapshot.with_concepts(&concept_packages)?;
    }
    let mut explanation_packages: Vec<ExplanationPackage> = Vec::new();
    for domain in domains {
        for relative in domain.explanation_paths() {
            let directory = root.join(&relative);
            if !directory.is_dir() {
                continue;
            }
            explanation_packages.extend(load_explanations_dir(&directory)?);
        }
    }
    if !explanation_packages.is_empty() {
        let allowed = union_operations(domains);
        snapshot = snapshot.with_explanations(&explanation_packages, &allowed)?;
    }
    Ok(snapshot)
}

pub struct SolveOutcome {
    pub candidate: CandidateSolution,
    pub report: VerificationReport,
}

pub fn solve_and_verify(
    problem: &ProblemModel,
    knowledge: &KnowledgeSnapshot,
    domain: Arc<dyn DomainModule>,
    limits: Limits,
) -> Result<SolveOutcome, String> {
    let context = SolverContext::new(domain.clone(), knowledge.clone(), limits.clone());
    let candidate = solve(problem, &context).map_err(|error| error.to_string())?;
    let report = lumen_verify::verify(problem, &candidate, knowledge, domain.as_ref(), &limits);
    Ok(SolveOutcome { candidate, report })
}

pub fn status_label(status: VerificationStatus) -> &'static str {
    match status {
        VerificationStatus::Verified => "verified",
        VerificationStatus::PartiallyVerified => "partially_verified",
        VerificationStatus::VerificationIncomplete => "verification_incomplete",
        VerificationStatus::Failed => "failed",
        VerificationStatus::NotSolved => "not_solved",
    }
}

pub fn status_from_label(label: &str) -> Option<VerificationStatus> {
    match label {
        "verified" => Some(VerificationStatus::Verified),
        "partially_verified" => Some(VerificationStatus::PartiallyVerified),
        "verification_incomplete" => Some(VerificationStatus::VerificationIncomplete),
        "failed" => Some(VerificationStatus::Failed),
        "not_solved" => Some(VerificationStatus::NotSolved),
        _ => None,
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct PackageSummary {
    pub package_id: String,
    pub version: String,
    pub domain: String,
    pub topic: String,
    pub rule_count: usize,
    pub checksum: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct KnowledgeSummary {
    pub domain: String,
    pub snapshot_version: String,
    pub snapshot_checksum: String,
    pub rule_count: usize,
    pub concept_count: usize,
    pub explanation_count: usize,
    pub packages: Vec<PackageSummary>,
}

pub fn validate_knowledge(root: &Path) -> Result<Vec<KnowledgeSummary>, String> {
    for relative in [
        KNOWLEDGE_SCHEMA_PATH,
        CONCEPT_SCHEMA_PATH,
        EXPLANATION_SCHEMA_PATH,
    ] {
        let schema_path = root.join(relative);
        let schema_text = std::fs::read_to_string(&schema_path)
            .map_err(|error| format!("cannot read {}: {error}", schema_path.display()))?;
        serde_json::from_str::<serde_json::Value>(&schema_text)
            .map_err(|error| format!("invalid schema {}: {error}", schema_path.display()))?;
    }

    let mut summaries = Vec::new();
    for domain in load_all_domains() {
        if domain.id() != "mathematics" && !has_knowledge(root, domain.as_ref()) {
            continue;
        }
        let snapshot = load_domain_knowledge(root, domain.as_ref())
            .map_err(|error| format!("{} knowledge: {error}", domain.id()))?;
        summaries.push(KnowledgeSummary {
            domain: domain.id().to_string(),
            snapshot_version: snapshot.version.clone(),
            snapshot_checksum: snapshot.checksum.clone(),
            rule_count: snapshot.rule_count(),
            concept_count: snapshot.concept_count(),
            explanation_count: snapshot.explanation_count(),
            packages: snapshot
                .packages
                .iter()
                .map(|package| PackageSummary {
                    package_id: package.package_id.clone(),
                    version: package.version.clone(),
                    domain: package.domain.clone(),
                    topic: package.topic.clone(),
                    rule_count: package.rule_count,
                    checksum: package.checksum.clone(),
                })
                .collect(),
        });
    }
    Ok(summaries)
}

#[cfg(test)]
mod explain_tests {
    use super::*;
    use lumen_explain::{
        explain, explain_concept, explain_detail, explain_step, explain_with_scaffold,
        tutorial_check_step, tutorial_hint, tutorial_solution, Angle, Depth, ExplainOptions,
        TutorialProposal,
    };
    use serde_json::json;

    fn workspace_root() -> PathBuf {
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("..")
            .join("..")
    }

    fn math_knowledge() -> (Arc<dyn DomainModule>, KnowledgeSnapshot) {
        let domain = domain_for("mathematics").expect("mathematics domain");
        let knowledge = load_domain_knowledge(&workspace_root(), domain.as_ref())
            .expect("mathematics knowledge");
        (domain, knowledge)
    }

    fn solve_model(
        domain: &Arc<dyn DomainModule>,
        knowledge: &KnowledgeSnapshot,
        model: serde_json::Value,
    ) -> (ProblemModel, SolveOutcome) {
        let model = ProblemModel::from_json(&model.to_string()).expect("valid model");
        let outcome = solve_and_verify(&model, knowledge, domain.clone(), Limits::default())
            .expect("model solved");
        (model, outcome)
    }

    fn linear_model() -> serde_json::Value {
        json!({
            "problem_id": "test-linear",
            "domain": "mathematics",
            "topic": "algebra",
            "level": "school",
            "language": "ru",
            "knowns": [],
            "unknowns": [{ "symbol": "x" }],
            "equations": ["3*x - 7 = 2*x + 5"],
            "requested_outputs": ["x"]
        })
    }

    fn rectangle_model() -> serde_json::Value {
        json!({
            "problem_id": "test-rectangle",
            "domain": "mathematics",
            "topic": "geometry_planimetry",
            "level": "school",
            "language": "ru",
            "knowns": [{ "symbol": "a", "value": 4 }, { "symbol": "b", "value": 6 }],
            "unknowns": [{ "symbol": "S" }],
            "equations": [],
            "requested_outputs": ["S"]
        })
    }

    fn pythagoras_model() -> serde_json::Value {
        json!({
            "problem_id": "test-pythagoras",
            "domain": "mathematics",
            "topic": "geometry_planimetry",
            "level": "school",
            "language": "ru",
            "knowns": [{ "symbol": "a", "value": 3 }, { "symbol": "b", "value": 4 }],
            "unknowns": [{ "symbol": "c" }],
            "equations": [],
            "requested_outputs": ["c"]
        })
    }

    fn unsolved_model() -> serde_json::Value {
        json!({
            "problem_id": "test-unsolved",
            "domain": "mathematics",
            "topic": "arithmetic",
            "level": "school",
            "language": "ru",
            "knowns": [{ "symbol": "a", "value": 2 }],
            "unknowns": [{ "symbol": "z" }],
            "equations": [],
            "requested_outputs": ["z"]
        })
    }

    fn assert_clean(text: &str, place: &str) {
        assert!(
            !text.contains('{'),
            "unresolved placeholder in {place}: {text}"
        );
        assert!(!text.trim().is_empty(), "empty text in {place}");
    }

    #[test]
    fn explain_linear_equation_substitutes_placeholders() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, linear_model());
        assert_eq!(outcome.report.status, VerificationStatus::Verified);
        let options = ExplainOptions::new("ru", Depth::Detailed);
        let explanation = explain(&model, &outcome.candidate, &outcome.report, &knowledge, &options);
        assert_eq!(explanation.steps.len(), 3);
        assert!(
            explanation.missing.is_empty(),
            "unexpected notices: {:?}",
            explanation.missing
        );
        for step in &explanation.steps {
            assert_clean(&step.title, "title");
            assert_clean(&step.short, "short");
            assert_clean(&step.detailed.what, "detailed.what");
            assert_clean(&step.detailed.why, "detailed.why");
            assert_clean(&step.detailed.formula, "detailed.formula");
            assert_clean(&step.detailed.substitution, "detailed.substitution");
            assert_clean(&step.detailed.result, "detailed.result");
            assert!(
                step.deep.micro_steps.is_empty(),
                "detailed depth must not include deep micro-steps"
            );
        }
        assert!(explanation.steps[0]
            .detailed
            .what
            .contains("3*x - 7 = 2*x + 5"));
        assert_eq!(
            explanation.steps[2].operation.as_deref(),
            Some("solve_linear")
        );
    }

    #[test]
    fn explain_detail_forces_deep_and_filters_by_focus() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, linear_model());
        let options = ExplainOptions::new("ru", Depth::Short);
        let step = explain_detail(
            &model,
            &outcome.candidate,
            3,
            Some("корень"),
            &knowledge,
            &options,
        )
        .expect("step 3 exists");
        assert_eq!(step.focus.as_deref(), Some("корень"));
        assert!(!step.deep.micro_steps.is_empty());
        assert!(step
            .deep
            .micro_steps
            .iter()
            .all(|line| line.to_lowercase().contains("корень")));
        let absent = explain_detail(
            &model,
            &outcome.candidate,
            3,
            Some("дискриминант"),
            &knowledge,
            &options,
        )
        .expect("step 3 exists");
        assert!(!absent.deep.micro_steps.is_empty());
        assert!(absent
            .missing
            .iter()
            .any(|notice| notice.contains("дискриминант")));
        assert!(explain_step(&model, &outcome.candidate, 99, &knowledge, &options).is_none());
    }

    #[test]
    fn explain_scaffold_orders_prerequisites_base_first() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, pythagoras_model());
        let options = ExplainOptions::new("ru", Depth::Detailed);
        let scaffold = explain_with_scaffold(&model, &outcome.candidate, 1, &knowledge, &options)
            .expect("step 1 exists");
        assert_eq!(
            scaffold.step.rule_id.as_deref(),
            Some("mathematics.geometry.planimetry.pythagoras_hypotenuse")
        );
        assert!(scaffold
            .step
            .prerequisite_concepts
            .iter()
            .any(|id| id == "mathematics.concept.pythagoras"));
        let position = |id: &str| {
            scaffold
                .prerequisites
                .iter()
                .position(|concept| concept.id == id)
                .unwrap_or_else(|| panic!("concept {id} missing from prerequisites"))
        };
        assert!(position("mathematics.concept.triangle") < position("mathematics.concept.pythagoras"));
        assert!(position("mathematics.concept.roots") < position("mathematics.concept.pythagoras"));
        assert!(scaffold
            .related
            .iter()
            .any(|concept| concept.id == "mathematics.concept.rectangle"));
        assert!(!scaffold.step.detailed.what.contains('{'));
        assert!(!scaffold.step.detailed.result.contains('{'));
    }

    #[test]
    fn explain_concept_deepens_and_is_localized() {
        let (_, knowledge) = math_knowledge();
        let deep = explain_concept(
            "mathematics.concept.pythagoras",
            &knowledge,
            &ExplainOptions::new("uk", Depth::Deep),
        )
        .expect("concept exists");
        let detailed = explain_concept(
            "mathematics.concept.pythagoras",
            &knowledge,
            &ExplainOptions::new("ru", Depth::Detailed),
        )
        .expect("concept exists");
        let short = explain_concept(
            "mathematics.concept.pythagoras",
            &knowledge,
            &ExplainOptions::new("ru", Depth::Short),
        )
        .expect("concept exists");
        assert!(!deep.title.is_empty());
        assert!(!deep.definition.is_empty());
        assert!(deep.title != detailed.title, "uk title must be localized");
        assert!(deep.prerequisites.len() > detailed.prerequisites.len());
        assert!(!detailed.examples.is_empty());
        assert!(short.examples.is_empty());
        assert!(deep
            .prerequisites
            .iter()
            .any(|concept| concept.id == "mathematics.concept.addition"));
        assert!(!detailed
            .prerequisites
            .iter()
            .any(|concept| concept.id == "mathematics.concept.addition"));
        assert!(!deep
            .prerequisites
            .iter()
            .any(|concept| concept.id == "mathematics.concept.pythagoras"));
        assert!(explain_concept(
            "mathematics.concept.unknown",
            &knowledge,
            &ExplainOptions::default()
        )
        .is_none());
    }

    #[test]
    fn explain_step_and_concept_support_alternative_angles() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, pythagoras_model());
        let options = ExplainOptions::new("ru", Depth::Detailed).with_angle(Angle::Plain);
        let step = explain_step(&model, &outcome.candidate, 1, &knowledge, &options)
            .expect("step 1 exists");
        assert_eq!(step.angle.as_deref(), Some("plain"));
        let text = step.angle_text.expect("plain angle text");
        assert!(
            text.contains('3') && text.contains('4'),
            "tokens must be substituted: {text}"
        );
        assert!(!text.contains('{'));
        assert!(step.angles_available.iter().any(|a| a == "visual"));
        assert!(!step.angle_fallback);

        let fallback_options = ExplainOptions::new("ru", Depth::Detailed).with_angle(Angle::Dimension);
        let fallback = explain_step(&model, &outcome.candidate, 1, &knowledge, &fallback_options)
            .expect("step 1 exists");
        assert!(fallback.angle_text.is_none());
        assert!(fallback.angle_fallback);

        let concept = explain_concept(
            "mathematics.concept.pythagoras",
            &knowledge,
            &ExplainOptions::new("uk", Depth::Detailed).with_angle(Angle::Plain),
        )
        .expect("concept exists");
        assert_eq!(concept.angle.as_deref(), Some("plain"));
        assert!(concept
            .angle_text
            .as_deref()
            .map(|t| !t.is_empty())
            .unwrap_or(false));
        assert!(concept.angles_available.iter().any(|a| a == "visual"));
        assert!(Angle::parse("на пальцах") == Some(Angle::Plain));
        assert!(Angle::parse("unknown").is_none());
    }

    #[test]
    fn explain_reports_missing_template_and_unsolved_problem() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, linear_model());
        let mut candidate = outcome.candidate.clone();
        let step_id = {
            let step = candidate.steps.last_mut().expect("steps exist");
            step.rule_id = Some("mathematics.unknown.rule".to_string());
            step.rule_version = None;
            step.operation = None;
            step.explanation_key = None;
            step.step_id
        };
        let options = ExplainOptions::new("ru", Depth::Deep);
        let explained = explain_step(&model, &candidate, step_id, &knowledge, &options)
            .expect("step exists");
        assert!(explained
            .missing
            .iter()
            .any(|notice| notice.contains("mathematics.unknown.rule")));
        assert!(!explained.title.is_empty());
        assert!(!explained.detailed.what.is_empty());

        let (unsolved, unsolved_outcome) = solve_model(&domain, &knowledge, unsolved_model());
        assert_eq!(
            unsolved_outcome.report.status,
            VerificationStatus::NotSolved
        );
        let explanation = explain(
            &unsolved,
            &unsolved_outcome.candidate,
            &unsolved_outcome.report,
            &knowledge,
            &options,
        );
        assert!(explanation.steps.is_empty());
        assert!(explanation
            .missing
            .iter()
            .any(|notice| notice.contains("нет шагов")));
    }

    #[test]
    fn explain_switches_language_for_geometry() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, rectangle_model());
        let english = explain(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &ExplainOptions::new("en", Depth::Detailed),
        );
        assert_eq!(english.language, "en");
        assert!(english.summary.starts_with("Problem "));
        assert_clean(&english.steps[0].short, "english short");
        assert_clean(&english.steps[0].title, "english title");
        assert!(english.steps[0].title.to_lowercase().contains("area"));
        let ukrainian = explain(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &ExplainOptions::new("uk", Depth::Short),
        );
        assert!(ukrainian.summary.starts_with("Задача "));
        assert_clean(&ukrainian.steps[0].title, "ukrainian title");
    }

    #[test]
    fn tutorial_hints_deepen_progressively() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, linear_model());
        let options = ExplainOptions::new("ru", Depth::Short);
        let first = tutorial_hint(&model, &outcome.candidate, 3, 1, &knowledge, &options)
            .expect("step 3 exists");
        let second = tutorial_hint(&model, &outcome.candidate, 3, 2, &knowledge, &options)
            .expect("step 3 exists");
        let third = tutorial_hint(&model, &outcome.candidate, 3, 9, &knowledge, &options)
            .expect("step 3 exists");
        assert_eq!(first.level, 1);
        assert_eq!(first.max_level, lumen_explain::TUTORIAL_HINT_LEVELS);
        assert_eq!(first.step_id, 3);
        assert_clean(&first.text, "hint 1");
        assert!(first.formula.is_empty(), "hint 1 gives direction only");
        assert_clean(&second.text, "hint 2");
        assert!(!second.formula.trim().is_empty(), "hint 2 names the formula");
        assert_eq!(third.level, lumen_explain::TUTORIAL_HINT_LEVELS);
        assert_eq!(third.formula, second.formula);
        assert_clean(&third.text, "hint 3");
        assert!(
            third.text.len() > first.text.len(),
            "the full hint must carry more than the direction hint"
        );
        assert!(tutorial_hint(&model, &outcome.candidate, 99, 1, &knowledge, &options).is_none());
    }

    #[test]
    fn tutorial_checks_user_step_and_explains_mistake() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, linear_model());
        let options = ExplainOptions::new("ru", Depth::Detailed);

        let by_rule = TutorialProposal {
            rule_id: Some("solve_linear".to_string()),
            expression: None,
            result: Some("x = 12".to_string()),
        };
        let accepted = tutorial_check_step(
            &model,
            &outcome.candidate,
            3,
            &by_rule,
            &knowledge,
            &options,
        )
        .expect("step 3 exists");
        assert!(accepted.accepted, "correct rule and result must be accepted");
        assert_eq!(accepted.matched, vec!["rule".to_string(), "result".to_string()]);
        assert!(accepted.mistake.is_empty());
        assert!(accepted.explanation.is_some());
        assert!(accepted.next_hint.is_none(), "step 3 is the last step");
        assert_clean(&accepted.message, "accepted message");

        let by_answer = TutorialProposal::from_answer("12");
        let accepted_answer = tutorial_check_step(
            &model,
            &outcome.candidate,
            3,
            &by_answer,
            &knowledge,
            &options,
        )
        .expect("step 3 exists");
        assert!(accepted_answer.accepted);
        assert_eq!(accepted_answer.matched, vec!["result".to_string()]);

        let first_step = TutorialProposal {
            rule_id: Some("move_terms_to_one_side".to_string()),
            expression: Some("3*x - 7 - (2*x + 5) = 0".to_string()),
            result: None,
        };
        let accepted_first = tutorial_check_step(
            &model,
            &outcome.candidate,
            1,
            &first_step,
            &knowledge,
            &options,
        )
        .expect("step 1 exists");
        assert!(accepted_first.accepted, "step 1 moves all terms to one side");
        assert_eq!(
            accepted_first.matched,
            vec!["rule".to_string(), "expression".to_string()]
        );
        let next = accepted_first.next_hint.expect("next step hint");
        assert_eq!(next.step_id, 2);
        assert_eq!(next.level, 1);

        let wrong = TutorialProposal {
            rule_id: Some("mathematics.unknown.rule".to_string()),
            expression: None,
            result: Some("x = 5".to_string()),
        };
        let rejected = tutorial_check_step(
            &model,
            &outcome.candidate,
            3,
            &wrong,
            &knowledge,
            &options,
        )
        .expect("step 3 exists");
        assert!(!rejected.accepted);
        assert!(!rejected.mistake.is_empty());
        assert!(rejected.message.contains("x = 5"));
        assert!(rejected.explanation.is_some(), "a mistake comes with the step explanation");
        let retry = rejected.next_hint.expect("retry hint");
        assert_eq!(retry.level, 2);
        assert_clean(&rejected.message, "rejected message");

        let (rule_model, rule_outcome) = solve_model(&domain, &knowledge, pythagoras_model());
        let wrong_rule = TutorialProposal {
            rule_id: Some("mathematics.concept.unknown".to_string()),
            expression: None,
            result: None,
        };
        let rejected_rule = tutorial_check_step(
            &rule_model,
            &rule_outcome.candidate,
            1,
            &wrong_rule,
            &knowledge,
            &options,
        )
        .expect("step 1 exists");
        assert!(!rejected_rule.accepted);
        assert!(
            !rejected_rule.prerequisites.is_empty(),
            "concepts to review are listed for a rule step"
        );
        assert!(rejected_rule.message.contains("Повторите теорию"));
        assert!(rejected_rule.next_hint.is_some());
        assert_clean(&rejected_rule.message, "rejected rule message");

        let empty = TutorialProposal::default();
        let empty_feedback = tutorial_check_step(
            &model,
            &outcome.candidate,
            3,
            &empty,
            &knowledge,
            &options,
        )
        .expect("step 3 exists");
        assert!(!empty_feedback.accepted);
        assert_eq!(empty_feedback.mistake, "empty_proposal");
        assert!(empty_feedback.next_hint.is_some());
    }

    #[test]
    fn tutorial_solution_reveals_full_detailed_solution() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, linear_model());
        let full = tutorial_solution(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &ExplainOptions::new("en", Depth::Short),
        );
        assert_eq!(full.language, "en");
        assert_eq!(full.steps.len(), 3);
        for step in &full.steps {
            assert_clean(&step.detailed.what, "revealed what");
            assert!(step.deep.micro_steps.is_empty(), "solution is detailed, not deep");
        }
    }

    struct KinematicsDomain {
        math: MathDomain,
    }

    impl DomainModule for KinematicsDomain {
        fn id(&self) -> &str {
            "kinematics"
        }

        fn operations(&self) -> Vec<lumen_core::domain::OperationSpec> {
            self.math.operations()
        }

        fn knowledge_paths(&self) -> Vec<String> {
            Vec::new()
        }

        fn solve_equation(
            &self,
            equation: &str,
            unknown: &str,
            limits: &Limits,
        ) -> lumen_core::LumenResult<lumen_core::trace::EquationSolution> {
            self.math.solve_equation(equation, unknown, limits)
        }

        fn solve_system(
            &self,
            equations: &[String],
            unknowns: &[String],
            limits: &Limits,
        ) -> lumen_core::LumenResult<lumen_core::trace::EquationSolution> {
            self.math.solve_system(equations, unknowns, limits)
        }

        fn solve_inequality(
            &self,
            inequality: &str,
            unknown: &str,
            limits: &Limits,
        ) -> lumen_core::LumenResult<lumen_core::trace::InequalitySolution> {
            self.math.solve_inequality(inequality, unknown, limits)
        }

        fn validate_solution(
            &self,
            problem: &ProblemModel,
            candidate: &CandidateSolution,
            limits: &Limits,
        ) -> Vec<lumen_core::domain::DomainCheck> {
            self.math.validate_solution(problem, candidate, limits)
        }
    }

    fn kinematics_knowledge(domain: &dyn DomainModule) -> KnowledgeSnapshot {
        let allowed = domain.operations();
        let rule_package: lumen_knowledge::RulePackage = serde_json::from_value(json!({
            "package_id": "kinematics.mechanics",
            "version": "1.0.0",
            "schema_version": "1.0",
            "domain": "kinematics",
            "topic": "kinematics",
            "source": "LUMEN domain extension test",
            "license": "CC0-1.0",
            "status": "verified",
            "rules": [{
                "id": "kinematics.kinematics.uniform_motion_distance",
                "version": 1,
                "domain": "kinematics",
                "topic": "kinematics",
                "level": ["basic", "school"],
                "kind": "derive",
                "name": "Путь при равномерном движении",
                "description": "Путь при равномерном движении равен произведению скорости на время.",
                "inputs": [
                    { "symbol": "v", "type": "number", "dimension": "length/time", "description": "Скорость" },
                    { "symbol": "t", "type": "number", "dimension": "time", "description": "Время" }
                ],
                "outputs": [
                    { "symbol": "s", "type": "number", "dimension": "length", "description": "Путь" }
                ],
                "expression": "s = v * t",
                "preconditions": [],
                "constraints": ["v != 0", "t != 0"],
                "inverse_forms": ["v = s / t", "t = s / v"],
                "verification": ["dimension_check", "inverse_forms", "golden_examples"],
                "explanation_key": "kinematics.uniform_motion_distance",
                "explanation_data": { "rule": "s = v * t" },
                "golden_examples": [
                    { "name": "Скорость 10 м/с, время 4 с", "inputs": { "v": 10, "t": 4 }, "expected": { "s": 40 } }
                ],
                "status": "verified",
                "source": "LUMEN domain extension test",
                "license": "CC0-1.0"
            }]
        }))
        .expect("kinematics rule package");
        lumen_knowledge::validate_rule(&rule_package.rules[0], &allowed)
            .expect("kinematics rule validates");
        let snapshot = KnowledgeSnapshot::from_packages(vec![rule_package]).expect("snapshot");
        let concept_package: ConceptPackage = serde_json::from_value(json!({
            "package_id": "kinematics.concepts",
            "version": "1.0.0",
            "schema_version": "1.0",
            "domain": "kinematics",
            "topic": "kinematics",
            "source": "LUMEN domain extension test",
            "concepts": [
                {
                    "id": "kinematics.concept.speed",
                    "domain": "kinematics",
                    "topic": "kinematics",
                    "title": { "ru": "Скорость", "uk": "Швидкість", "en": "Speed" },
                    "definition": {
                        "ru": "Скорость — путь, пройденный телом за единицу времени.",
                        "uk": "Швидкість — шлях, пройдений тілом за одиницю часу.",
                        "en": "Speed is the distance covered by a body per unit of time."
                    },
                    "examples": [],
                    "prerequisites": [],
                    "related": [],
                    "rule_ids": [],
                    "source": "LUMEN domain extension test"
                },
                {
                    "id": "kinematics.concept.uniform_motion",
                    "domain": "kinematics",
                    "topic": "kinematics",
                    "title": {
                        "ru": "Равномерное прямолинейное движение",
                        "uk": "Рівномірний прямолінійний рух",
                        "en": "Uniform rectilinear motion"
                    },
                    "definition": {
                        "ru": "Движение с постоянной скоростью.",
                        "uk": "Рух зі сталою швидкістю.",
                        "en": "Motion at a constant speed."
                    },
                    "examples": [],
                    "prerequisites": ["kinematics.concept.speed"],
                    "related": ["kinematics.concept.speed"],
                    "rule_ids": ["kinematics.kinematics.uniform_motion_distance"],
                    "source": "LUMEN domain extension test"
                }
            ]
        }))
        .expect("kinematics concept package");
        let snapshot = snapshot
            .with_concepts(&[concept_package])
            .expect("concepts attach");
        let explanation_package: ExplanationPackage = serde_json::from_value(json!({
            "package_id": "kinematics.explanations",
            "version": "1.0.0",
            "schema_version": "1.0",
            "domain": "kinematics",
            "topic": "kinematics",
            "source": "LUMEN domain extension test",
            "templates": [{
                "key": "kinematics.uniform_motion_distance",
                "domain": "kinematics",
                "topic": "kinematics",
                "title": {
                    "ru": "Путь при равномерном движении",
                    "uk": "Шлях при рівномірному русі",
                    "en": "Distance in uniform motion"
                },
                "short": {
                    "ru": "Путь равен произведению скорости на время: s = v·t.",
                    "uk": "Шлях дорівнює добутку швидкості на час: s = v·t.",
                    "en": "Distance equals speed times time: s = v·t."
                },
                "detailed": {
                    "what": {
                        "ru": "Находим путь при v = {v} и t = {t}: {result_symbol} = v · t.",
                        "uk": "Знаходимо шлях при v = {v} і t = {t}: {result_symbol} = v · t.",
                        "en": "Find the distance with v = {v} and t = {t}: {result_symbol} = v · t."
                    },
                    "why": {
                        "ru": "При равномерном движении путь пропорционален времени: s = v·t.",
                        "uk": "При рівномірному русі шлях пропорційний часу: s = v·t.",
                        "en": "In uniform motion distance is proportional to time: s = v·t."
                    },
                    "formula": "s = v · t",
                    "substitution": "s = {v} · {t} = {result_value}",
                    "result": {
                        "ru": "Путь равен {result_value} м.",
                        "uk": "Шлях дорівнює {result_value} м.",
                        "en": "The distance is {result_value} m."
                    }
                },
                "deep": {
                    "intro": {
                        "ru": "Правило s = v·t опирается на смысл скорости.",
                        "uk": "Правило s = v·t спирається на зміст швидкості.",
                        "en": "The rule s = v·t rests on the meaning of speed."
                    },
                    "micro_steps": [
                        { "ru": "Скорость v = {v} — путь за единицу времени.", "uk": "Швидкість v = {v} — шлях за одиницю часу.", "en": "Speed v = {v} is distance per unit of time." },
                        { "ru": "Подставляем: {substitution}.", "uk": "Підставляємо: {substitution}.", "en": "Substitute: {substitution}." }
                    ]
                }
            }]
        }))
        .expect("kinematics explanation package");
        snapshot
            .with_explanations(&[explanation_package], &allowed)
            .expect("explanations attach")
    }

    #[test]
    fn domain_extension_kinematics_rule_uses_the_same_engine() {
        let domain: Arc<dyn DomainModule> = Arc::new(KinematicsDomain {
            math: MathDomain,
        });
        let knowledge = kinematics_knowledge(domain.as_ref());
        let model_json = json!({
            "problem_id": "kinematics-uniform-motion",
            "domain": "kinematics",
            "topic": "kinematics",
            "level": "school",
            "language": "ru",
            "knowns": [
                { "symbol": "v", "value": 10, "unit": "m/s" },
                { "symbol": "t", "value": 4, "unit": "s" }
            ],
            "unknowns": [{ "symbol": "s" }],
            "equations": [],
            "requested_outputs": ["s"]
        });
        let (model, outcome) = solve_model(&domain, &knowledge, model_json);
        assert_eq!(
            outcome.report.status,
            VerificationStatus::Verified,
            "{:?}",
            outcome.report.failed_check_ids
        );
        assert!(
            outcome.candidate.steps.iter().any(|step| {
                step.rule_id.as_deref() == Some("kinematics.kinematics.uniform_motion_distance")
            }),
            "the rule step is recorded in the trace"
        );
        let answer = outcome.candidate.solutions[0]
            .values
            .get("s")
            .expect("s is solved");
        assert_eq!(answer.to_display_string(), "40");

        let russian = explain(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &ExplainOptions::new("ru", Depth::Detailed),
        );
        assert_eq!(russian.steps.len(), 1);
        assert_eq!(russian.steps[0].title, "Путь при равномерном движении");
        assert_clean(&russian.steps[0].detailed.what, "kinematics what");
        assert_clean(&russian.steps[0].detailed.substitution, "kinematics substitution");
        assert!(
            russian.steps[0].detailed.result.contains("40"),
            "{}",
            russian.steps[0].detailed.result
        );
        let english = explain(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &ExplainOptions::new("en", Depth::Detailed),
        );
        assert_eq!(english.steps[0].title, "Distance in uniform motion");
        let ukrainian = explain(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &ExplainOptions::new("uk", Depth::Detailed),
        );
        assert_eq!(ukrainian.steps[0].title, "Шлях при рівномірному русі");

        let scaffold = explain_with_scaffold(
            &model,
            &outcome.candidate,
            russian.steps[0].step_id,
            &knowledge,
            &ExplainOptions::new("ru", Depth::Short),
        )
        .expect("scaffold");
        let ids: Vec<&str> = scaffold
            .prerequisites
            .iter()
            .map(|concept| concept.id.as_str())
            .collect();
        assert!(ids.contains(&"kinematics.concept.uniform_motion"), "{ids:?}");
        assert!(ids.contains(&"kinematics.concept.speed"), "{ids:?}");
    }

    fn algebra_model(problem_id: &str, equation: &str) -> serde_json::Value {
        json!({
            "problem_id": problem_id,
            "domain": "mathematics",
            "topic": "algebra",
            "level": "school",
            "language": "ru",
            "knowns": [],
            "unknowns": [{ "symbol": "x" }],
            "equations": [equation],
            "requested_outputs": ["x"]
        })
    }

    fn display_answers(outcome: &SolveOutcome) -> Vec<String> {
        let mut answers: Vec<String> = outcome
            .candidate
            .solutions
            .iter()
            .filter_map(|solution| solution.values.get("x"))
            .map(|value| value.to_display_string())
            .collect();
        answers.sort();
        answers
    }

    #[test]
    fn tampered_answers_fail_verification() {
        let (domain, knowledge) = math_knowledge();
        let (model, outcome) = solve_model(&domain, &knowledge, pythagoras_model());
        assert_ne!(outcome.report.status, VerificationStatus::Failed);
        let mut tampered = outcome.candidate.clone();
        for solution in &mut tampered.solutions {
            for value in solution.values.values_mut() {
                *value = lumen_core::value::Value::integer(999);
            }
        }
        let report = lumen_verify::verify(
            &model,
            &tampered,
            &knowledge,
            domain.as_ref(),
            &Limits::default(),
        );
        assert_eq!(report.status, VerificationStatus::Failed);
        assert!(!report.failed_check_ids.is_empty());
        assert!(report.checks.iter().any(|check| !check.passed));
    }

    #[test]
    fn corrupted_equation_answers_fail_verification() {
        let (domain, knowledge) = math_knowledge();

        let (linear_model, linear) = solve_model(
            &domain,
            &knowledge,
            algebra_model("neg-sign", "3*x - 7 = 2*x + 5"),
        );
        let mut wrong_sign = linear.candidate.clone();
        wrong_sign.solutions[0]
            .values
            .insert("x".to_string(), lumen_core::value::Value::integer(-12));
        let report = lumen_verify::verify(
            &linear_model,
            &wrong_sign,
            &knowledge,
            domain.as_ref(),
            &Limits::default(),
        );
        assert_eq!(report.status, VerificationStatus::Failed, "wrong sign must fail");

        let (quad_model, quad) = solve_model(
            &domain,
            &knowledge,
            algebra_model("missing-root", "x^2 - 5*x + 6 = 0"),
        );
        assert_eq!(quad.candidate.solutions.len(), 2);
        let mut missing_root = quad.candidate.clone();
        missing_root.solutions.retain(|solution| {
            solution
                .values
                .get("x")
                .map(|value| value.to_display_string())
                == Some("2".to_string())
        });
        assert_eq!(missing_root.solutions.len(), 1);
        let report = lumen_verify::verify(
            &quad_model,
            &missing_root,
            &knowledge,
            domain.as_ref(),
            &Limits::default(),
        );
        assert_eq!(report.status, VerificationStatus::Failed, "missing root must fail");
        assert!(
            report
                .failed_check_ids
                .iter()
                .any(|id| id.contains("completeness")),
            "{:?}",
            report.failed_check_ids
        );

        let mut extra_root = quad.candidate.clone();
        let mut assignment = extra_root.solutions[0].clone();
        assignment
            .values
            .insert("x".to_string(), lumen_core::value::Value::integer(5));
        extra_root.solutions.push(assignment);
        let report = lumen_verify::verify(
            &quad_model,
            &extra_root,
            &knowledge,
            domain.as_ref(),
            &Limits::default(),
        );
        assert_eq!(report.status, VerificationStatus::Failed, "extraneous root must fail");

        let (fraction_model, fraction) = solve_model(
            &domain,
            &knowledge,
            algebra_model("division-by-zero", "(x + 1)/(x - 2) = 3"),
        );
        let mut forbidden = fraction.candidate.clone();
        forbidden.solutions[0]
            .values
            .insert("x".to_string(), lumen_core::value::Value::integer(2));
        let report = lumen_verify::verify(
            &fraction_model,
            &forbidden,
            &knowledge,
            domain.as_ref(),
            &Limits::default(),
        );
        assert_eq!(
            report.status,
            VerificationStatus::Failed,
            "a root that makes the denominator zero must fail"
        );
    }

    #[test]
    fn constraint_violation_fails_verification() {
        let (domain, knowledge) = math_knowledge();
        let constrained = json!({
            "problem_id": "test-constrained",
            "domain": "mathematics",
            "topic": "algebra",
            "level": "school",
            "language": "ru",
            "knowns": [],
            "unknowns": [{ "symbol": "x" }],
            "equations": ["x^2 = 4"],
            "constraints": [{ "kind": "greater_than", "symbol": "x", "value": 0 }],
            "requested_outputs": ["x"]
        });
        let (_, outcome) = solve_model(&domain, &knowledge, constrained);
        assert_eq!(
            outcome.report.status,
            VerificationStatus::Failed,
            "the negative root violates x > 0 and must not pass verification"
        );
        assert!(
            outcome
                .report
                .failed_check_ids
                .iter()
                .any(|id| id.starts_with("C.constraints")),
            "{:?}",
            outcome.report.failed_check_ids
        );
    }

    #[test]
    fn regression_exact_answers_and_contradictions() {
        let (domain, knowledge) = math_knowledge();

        let (_, linear) = solve_model(
            &domain,
            &knowledge,
            algebra_model("reg-linear", "3*x - 7 = 2*x + 5"),
        );
        assert_eq!(linear.report.status, VerificationStatus::Verified);
        assert_eq!(display_answers(&linear), vec!["12".to_string()]);

        let (_, fractional) = solve_model(
            &domain,
            &knowledge,
            algebra_model("reg-fractional", "(x + 1)/(x - 2) = 3"),
        );
        assert_eq!(fractional.report.status, VerificationStatus::Verified);
        assert_eq!(display_answers(&fractional), vec!["7/2".to_string()]);

        let (_, quadratic) = solve_model(
            &domain,
            &knowledge,
            algebra_model("reg-quadratic", "x^2 - 5*x + 6 = 0"),
        );
        assert_eq!(quadratic.report.status, VerificationStatus::Verified);
        assert_eq!(
            display_answers(&quadratic),
            vec!["2".to_string(), "3".to_string()]
        );

        let (_, contradiction) = solve_model(
            &domain,
            &knowledge,
            algebra_model("reg-contradiction", "x + 1 = x + 2"),
        );
        assert_eq!(
            contradiction.report.status,
            VerificationStatus::Verified,
            "a contradictory equation is verified as having no roots: {:?}",
            contradiction.report.failed_check_ids
        );
        assert!(contradiction.candidate.solutions.is_empty());
        assert!(
            contradiction
                .candidate
                .steps
                .iter()
                .any(|step| step.operation.as_deref() == Some("contradiction")),
            "the contradiction operation is traced"
        );

        let (_, no_real) = solve_model(
            &domain,
            &knowledge,
            algebra_model("reg-no-real-roots", "x^2 + 1 = 0"),
        );
        assert_eq!(no_real.report.status, VerificationStatus::Verified);
        assert!(no_real.candidate.solutions.is_empty());

        let first = solve_model(
            &domain,
            &knowledge,
            algebra_model("reg-determinism", "x^2 - 5*x + 6 = 0"),
        )
        .1;
        let second = solve_model(
            &domain,
            &knowledge,
            algebra_model("reg-determinism", "x^2 - 5*x + 6 = 0"),
        )
        .1;
        fn without_timing(value: &mut serde_json::Value) {
            match value {
                serde_json::Value::Object(map) => {
                    map.remove("elapsed_ms");
                    for child in map.values_mut() {
                        without_timing(child);
                    }
                }
                serde_json::Value::Array(items) => {
                    for item in items {
                        without_timing(item);
                    }
                }
                _ => {}
            }
        }
        let mut first_candidate = serde_json::to_value(&first.candidate).unwrap();
        let mut second_candidate = serde_json::to_value(&second.candidate).unwrap();
        without_timing(&mut first_candidate);
        without_timing(&mut second_candidate);
        assert_eq!(first_candidate, second_candidate);
        let mut first_report = serde_json::to_value(&first.report).unwrap();
        let mut second_report = serde_json::to_value(&second.report).unwrap();
        without_timing(&mut first_report);
        without_timing(&mut second_report);
        assert_eq!(first_report, second_report);
    }

    #[test]
    fn golden_corpus_passes_in_full() {
        let results = golden::run_golden(&workspace_root(), None).expect("golden run");
        assert!(!results.is_empty());
        let failed: Vec<String> = results
            .iter()
            .filter(|result| !result.passed)
            .map(|result| format!("{}: {}", result.case_id, result.failures.join("; ")))
            .collect();
        assert!(failed.is_empty(), "golden failures: {failed:?}");
    }
}
