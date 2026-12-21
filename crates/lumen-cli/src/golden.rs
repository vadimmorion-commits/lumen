use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

use lumen_core::limits::Limits;
use lumen_core::model::ProblemModel;
use lumen_core::trace::CandidateSolution;
use lumen_core::value::{rational_to_f64, Value};
use lumen_expr::{eval_expression_float, parse_expression, EvalEnv};
use lumen_knowledge::KnowledgeSnapshot;
use num_rational::BigRational;
use serde::Deserialize;

use crate::{solve_and_verify, status_from_label, status_label};

#[derive(Debug, Clone, Deserialize)]
pub struct GoldenFile {
    #[serde(default)]
    pub cases: Vec<GoldenCase>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct GoldenInterval {
    #[serde(default)]
    pub lower: Option<String>,
    #[serde(default)]
    pub lower_inclusive: bool,
    #[serde(default)]
    pub upper: Option<String>,
    #[serde(default)]
    pub upper_inclusive: bool,
}

#[derive(Debug, Clone, Deserialize)]
pub struct GoldenCase {
    pub id: String,
    #[serde(default)]
    pub description: String,
    pub model: ProblemModel,
    #[serde(default)]
    pub expected_status: Option<String>,
    #[serde(default)]
    pub expected_answers: Option<Vec<BTreeMap<String, String>>>,
    #[serde(default)]
    pub expected_intervals: Option<Vec<GoldenInterval>>,
    #[serde(default)]
    pub required_rule_ids: Vec<String>,
    #[serde(default)]
    pub forbidden_rule_ids: Vec<String>,
    #[serde(default)]
    pub required_step_operations: Vec<String>,
    #[serde(default)]
    pub expected_min_steps: usize,
    #[serde(default)]
    pub expected_max_steps: Option<usize>,
    #[serde(default)]
    pub required_levels: Vec<String>,
    #[serde(default)]
    pub expected_failure_reason: Option<String>,
}

#[derive(Debug, Clone)]
pub struct CaseResult {
    pub file: String,
    pub case_id: String,
    pub passed: bool,
    pub failures: Vec<String>,
    pub status: String,
    pub steps: usize,
}

fn numeric_value(value: &Value, limits: &Limits) -> Option<f64> {
    if let Some(number) = value.as_f64() {
        if number.is_finite() {
            return Some(number);
        }
    }
    if let Value::Symbolic(text) = value {
        let expression = parse_expression(text).ok()?;
        let evaluated = eval_expression_float(&expression, &EvalEnv::new(), limits).ok()?;
        let number = evaluated.value.as_f64()?;
        if number.is_finite() {
            return Some(number);
        }
    }
    None
}

fn expected_number(expected: &str, limits: &Limits) -> Option<f64> {
    let trimmed = expected.trim();
    if let Ok(rational) = trimmed.parse::<BigRational>() {
        return rational_to_f64(&rational).ok();
    }
    if let Ok(number) = trimmed.parse::<f64>() {
        if number.is_finite() {
            return Some(number);
        }
    }
    let expression = parse_expression(trimmed).ok()?;
    let evaluated = eval_expression_float(&expression, &EvalEnv::new(), limits).ok()?;
    evaluated.value.as_f64()
}

fn value_close(value: &Value, expected: &str, limits: &Limits) -> bool {
    if let Ok(expected_rational) = expected.trim().parse::<BigRational>() {
        if let Some(actual_rational) = value.as_rational() {
            if actual_rational == &expected_rational {
                return true;
            }
        }
    }
    let Some(actual) = numeric_value(value, limits) else {
        return false;
    };
    let Some(expected_number) = expected_number(expected, limits) else {
        return false;
    };
    let scale = actual.abs().max(expected_number.abs()).max(1.0);
    (actual - expected_number).abs() <= limits.float_abs_tol.max(limits.float_rel_tol * scale)
}

pub fn match_answers(
    expected: &[BTreeMap<String, String>],
    candidate: &CandidateSolution,
    limits: &Limits,
) -> Result<(), String> {
    let mut used = vec![false; candidate.solutions.len()];
    for (index, expected_assignment) in expected.iter().enumerate() {
        let found = candidate
            .solutions
            .iter()
            .enumerate()
            .position(|(position, assignment)| {
                !used[position]
                    && expected_assignment.iter().all(|(symbol, expected_value)| {
                        assignment
                            .values
                            .get(symbol)
                            .map(|value| value_close(value, expected_value, limits))
                            .unwrap_or(false)
                    })
            });
        match found {
            Some(position) => used[position] = true,
            None => {
                return Err(format!(
                    "expected answer #{} {:?} not found in candidate solutions",
                    index + 1,
                    expected_assignment
                ))
            }
        }
    }
    let unmatched: Vec<String> = candidate
        .solutions
        .iter()
        .enumerate()
        .filter(|(position, _)| !used[*position])
        .map(|(position, assignment)| format!("solution {} = {:?}", position + 1, assignment.values))
        .collect();
    if !unmatched.is_empty() {
        return Err(format!(
            "candidate has unexpected extra solutions: {}",
            unmatched.join("; ")
        ));
    }
    Ok(())
}

fn match_intervals(
    expected: &[GoldenInterval],
    candidate: &CandidateSolution,
    limits: &Limits,
) -> Result<(), String> {
    let Some(solution) = &candidate.intervals else {
        return Err("candidate has no interval solution to compare against".to_string());
    };
    if solution.intervals.len() != expected.len() {
        return Err(format!(
            "expected {} interval(s), got {}",
            expected.len(),
            solution.intervals.len()
        ));
    }
    let mut used = vec![false; solution.intervals.len()];
    for (index, expected_interval) in expected.iter().enumerate() {
        let found = solution.intervals.iter().enumerate().position(|(position, actual)| {
            !used[position]
                && actual.lower_inclusive == expected_interval.lower_inclusive
                && actual.upper_inclusive == expected_interval.upper_inclusive
                && match (&actual.lower, &expected_interval.lower) {
                    (None, None) => true,
                    (Some(value), Some(text)) => value_close(value, text, limits),
                    _ => false,
                }
                && match (&actual.upper, &expected_interval.upper) {
                    (None, None) => true,
                    (Some(value), Some(text)) => value_close(value, text, limits),
                    _ => false,
                }
        });
        match found {
            Some(position) => used[position] = true,
            None => {
                return Err(format!(
                    "expected interval #{} (lower {:?} inclusive={}, upper {:?} inclusive={}) not found",
                    index + 1,
                    expected_interval.lower,
                    expected_interval.lower_inclusive,
                    expected_interval.upper,
                    expected_interval.upper_inclusive
                ))
            }
        }
    }
    Ok(())
}

fn run_case(
    case: &GoldenCase,
    knowledge: &KnowledgeSnapshot,
    limits: &Limits,
) -> CaseResult {
    let mut failures: Vec<String> = Vec::new();
    if let Err(error) = case.model.validate() {
        failures.push(format!("invalid model: {error}"));
        return CaseResult {
            file: String::new(),
            case_id: case.id.clone(),
            passed: false,
            failures,
            status: "invalid".to_string(),
            steps: 0,
        };
    }
    let Some(domain) = crate::domain_for_problem(&case.model) else {
        failures.push(format!("unsupported domain '{}'", case.model.domain));
        return CaseResult {
            file: String::new(),
            case_id: case.id.clone(),
            passed: false,
            failures,
            status: "unsupported".to_string(),
            steps: 0,
        };
    };
    let expected_status = match &case.expected_status {
        Some(label) => match status_from_label(label) {
            Some(status) => Some(status),
            None => {
                failures.push(format!("unknown expected_status '{label}'"));
                None
            }
        },
        None => None,
    };

    let outcome = solve_and_verify(&case.model, knowledge, domain, limits.clone());
    let (status_text, steps, candidate, report) = match outcome {
        Ok(outcome) => (
            status_label(outcome.report.status).to_string(),
            outcome.candidate.steps.len(),
            Some(outcome.candidate),
            Some(outcome.report),
        ),
        Err(error) => {
            if let Some(expected_reason) = &case.expected_failure_reason {
                if !error.contains(expected_reason.as_str()) {
                    failures.push(format!(
                        "solver error '{error}' does not mention expected failure '{expected_reason}'"
                    ));
                }
            }
            if let Some(expected) = expected_status {
                if expected != lumen_core::trace::VerificationStatus::NotSolved {
                    failures.push(format!(
                        "solver failed with '{error}' but expected status {}",
                        status_label(expected)
                    ));
                }
            }
            ("not_solved".to_string(), 0, None, None)
        }
    };

    if let Some(expected) = expected_status {
        if status_text != status_label(expected) {
            failures.push(format!(
                "expected status {}, got {}",
                status_label(expected),
                status_text
            ));
        }
    }
    if let Some(expected_answers) = &case.expected_answers {
        match &candidate {
            Some(candidate) => {
                if let Err(error) = match_answers(expected_answers, candidate, limits) {
                    failures.push(error);
                }
            }
            None => failures.push("no candidate to compare expected answers against".to_string()),
        }
    }
    if let Some(expected_intervals) = &case.expected_intervals {
        match &candidate {
            Some(candidate) => {
                if let Err(error) = match_intervals(expected_intervals, candidate, limits) {
                    failures.push(error);
                }
            }
            None => failures.push("no candidate to compare expected intervals against".to_string()),
        }
    }
    if let Some(candidate) = &candidate {
        let rule_ids: Vec<&str> = candidate
            .steps
            .iter()
            .filter_map(|step| step.rule_id.as_deref())
            .collect();
        for required in &case.required_rule_ids {
            if !rule_ids.contains(&required.as_str()) {
                failures.push(format!("required rule '{required}' was not applied"));
            }
        }
        for forbidden in &case.forbidden_rule_ids {
            if rule_ids.contains(&forbidden.as_str()) {
                failures.push(format!("forbidden rule '{forbidden}' was applied"));
            }
        }
        let operations: Vec<&str> = candidate
            .steps
            .iter()
            .filter_map(|step| step.operation.as_deref())
            .collect();
        for required in &case.required_step_operations {
            if !operations.contains(&required.as_str()) {
                failures.push(format!(
                    "required step operation '{required}' is missing from the trace"
                ));
            }
        }
        if candidate.steps.len() < case.expected_min_steps {
            failures.push(format!(
                "trace has {} step(s), expected at least {}",
                candidate.steps.len(),
                case.expected_min_steps
            ));
        }
        if let Some(maximum) = case.expected_max_steps {
            if candidate.steps.len() > maximum {
                failures.push(format!(
                    "trace has {} step(s), expected at most {maximum}",
                    candidate.steps.len()
                ));
            }
        }
        if !case.required_levels.is_empty() {
            match &report {
                Some(report) => {
                    for level in &case.required_levels {
                        let performed_passed = report.levels.iter().any(|level_result| {
                            format!("{:?}", level_result.level).eq_ignore_ascii_case(level)
                                && level_result.performed
                                && level_result.passed
                        });
                        if !performed_passed {
                            failures.push(format!(
                                "required verification level '{level}' was not performed and passed"
                            ));
                        }
                    }
                }
                None => failures.push("no verification report for required levels".to_string()),
            }
        }
    }
    if let Some(expected_reason) = &case.expected_failure_reason {
        if let Some(candidate) = &candidate {
            match &candidate.failure_reason {
                None => failures.push(format!(
                    "expected failure reason containing '{expected_reason}', but candidate was solved"
                )),
                Some(reason) => {
                    if !reason.kind().contains(expected_reason.as_str())
                        && !reason.to_string().contains(expected_reason.as_str())
                    {
                        failures.push(format!(
                            "candidate failure reason '{}' does not contain expected '{expected_reason}'",
                            reason.kind()
                        ));
                    }
                }
            }
        }
    }
    CaseResult {
        file: String::new(),
        case_id: case.id.clone(),
        passed: failures.is_empty(),
        failures,
        status: status_text,
        steps,
    }
}

pub fn golden_files(root: &Path) -> Result<Vec<PathBuf>, String> {
    let mut files: Vec<PathBuf> = Vec::new();
    for domain in crate::DOMAIN_IDS {
        let candidates = [
            root.join("tests").join("golden").join(domain),
            root.join("golden").join(domain),
        ];
        let Some(directory) = candidates.into_iter().find(|path| path.is_dir()) else {
            continue;
        };
        let read_dir = std::fs::read_dir(&directory)
            .map_err(|error| format!("cannot read {}: {error}", directory.display()))?;
        for entry in read_dir {
            let entry = entry.map_err(|error| error.to_string())?;
            let path = entry.path();
            if path.extension().and_then(|extension| extension.to_str()) == Some("json") {
                files.push(path);
            }
        }
    }
    if files.is_empty() {
        return Err(format!(
            "cannot read {}: golden directory not found (also checked tests/golden/mathematics)",
            root.join("tests").join("golden").join("mathematics").display()
        ));
    }
    files.sort();
    Ok(files)
}

pub fn run_golden(root: &Path, filter: Option<&str>) -> Result<Vec<CaseResult>, String> {
    let knowledge = crate::load_all_knowledge(root)
        .map_err(|error| format!("cannot load domain knowledge: {error}"))?;
    let limits = Limits::default();
    let files = golden_files(root)?;
    if files.is_empty() {
        return Err("no golden files found under golden/".to_string());
    }
    let mut results = Vec::new();
    for file in files {
        let file_name = file
            .strip_prefix(root)
            .unwrap_or(&file)
            .to_string_lossy()
            .replace('\\', "/");
        let text = std::fs::read_to_string(&file)
            .map_err(|error| format!("cannot read {}: {error}", file.display()))?;
        let golden: GoldenFile = match serde_json::from_str(&text) {
            Ok(golden) => golden,
            Err(error) => {
                results.push(CaseResult {
                    file: file_name,
                    case_id: "<parse>".to_string(),
                    passed: false,
                    failures: vec![format!("invalid golden file: {error}")],
                    status: "invalid".to_string(),
                    steps: 0,
                });
                continue;
            }
        };
        for case in &golden.cases {
            if let Some(filter) = filter {
                if !case.id.contains(filter) && !file_name.contains(filter) {
                    continue;
                }
            }
            let mut result = run_case(case, &knowledge, &limits);
            result.file = file_name.clone();
            results.push(result);
        }
    }
    Ok(results)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn knowledge() -> KnowledgeSnapshot {
        let root = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("..")
            .join("..");
        let domain = crate::domain_for("mathematics").expect("mathematics domain");
        crate::load_domain_knowledge(&root, domain.as_ref()).expect("mathematics knowledge")
    }

    fn interval_case(lower: &str) -> GoldenCase {
        serde_json::from_value(json!({
            "id": "test.linear_inequality",
            "model": {
                "problem_id": "golden-test-inequality",
                "domain": "mathematics",
                "topic": "algebra",
                "level": "school",
                "language": "ru",
                "knowns": [],
                "unknowns": [{ "symbol": "x" }],
                "equations": [],
                "inequalities": ["2*x - 4 > 0"],
                "requested_outputs": ["x"]
            },
            "expected_status": "verified",
            "expected_answers": [],
            "expected_intervals": [
                { "lower": lower, "lower_inclusive": false, "upper": null, "upper_inclusive": false }
            ]
        }))
        .expect("valid golden case")
    }

    fn unsolved_case(expected_reason: &str) -> GoldenCase {
        serde_json::from_value(json!({
            "id": "test.unsolved",
            "model": {
                "problem_id": "golden-test-unsolved",
                "domain": "mathematics",
                "topic": "arithmetic",
                "level": "school",
                "language": "ru",
                "knowns": [{ "symbol": "a", "value": 2 }],
                "unknowns": [{ "symbol": "z" }],
                "equations": [],
                "requested_outputs": ["z"]
            },
            "expected_status": "not_solved",
            "expected_failure_reason": expected_reason
        }))
        .expect("valid golden case")
    }

    #[test]
    fn expected_intervals_match_and_reject_wrong_bounds() {
        let knowledge = knowledge();
        let limits = Limits::default();
        let passing = run_case(&interval_case("2"), &knowledge, &limits);
        assert!(
            passing.passed,
            "expected interval case to pass: {:?}",
            passing.failures
        );
        assert_eq!(passing.status, "verified");
        let failing = run_case(&interval_case("3"), &knowledge, &limits);
        assert!(!failing.passed);
        assert!(
            failing.failures.iter().any(|failure| failure.contains("interval")),
            "unexpected failures: {:?}",
            failing.failures
        );
    }

    #[test]
    fn expected_failure_reason_is_compared_with_candidate_reason() {
        let knowledge = knowledge();
        let limits = Limits::default();
        let passing = run_case(&unsolved_case("no_applicable_rule"), &knowledge, &limits);
        assert!(
            passing.passed,
            "expected unsolved case to pass: {:?}",
            passing.failures
        );
        assert_eq!(passing.status, "not_solved");
        let failing = run_case(&unsolved_case("insufficient_data"), &knowledge, &limits);
        assert!(!failing.passed);
        assert!(failing
            .failures
            .iter()
            .any(|failure| failure.contains("does not contain expected")));
    }
}
