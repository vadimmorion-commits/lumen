use std::path::PathBuf;
use std::process::ExitCode;

use lumen_cli::golden::run_golden;
use lumen_cli::{
    domain_for_problem, find_workspace_root, load_domain_knowledge, solve_and_verify,
    status_label, validate_knowledge,
};
use lumen_core::limits::Limits;
use lumen_core::model::ProblemModel;
use lumen_core::trace::VerificationStatus;

fn print_help() {
    println!(
        "lumen — LUMEN reasoning engine CLI\n\n\
Commands:\n  \
app [--root <dir>] [--port N] [--no-open]\n                                      \
Launch the LUMEN app (desktop UI served at http://127.0.0.1:4317/ and opened in the browser).\n                                      \
Running lumen without arguments does the same.\n  \
solve <model.json> [--root <dir>]   Solve a formal ProblemModel and verify the answer; prints JSON.\n  \
validate-knowledge [--root <dir>]   Validate the schema and every knowledge package.\n  \
golden [--root <dir>] [--filter <text>] [--json]\n                                      \
Run the golden corpus golden/<subject>/*.json (mathematics, physics, chemistry).\n  \
problems [--root <dir>] [--filter <text>] [--verify]\n                                      \
List the problem library problems/<subject>/*.json; --verify solves the base case, checks expected answers and probes parameter edges.\n  \
scenes [--root <dir>] [--filter <text>] [--verify]\n                                      \
List the geometry scene templates scenes/<subject>/*.json; --verify solves every findable target with the engine.\n  \
explain <model.json> [--root <dir>] [--depth short|detailed|deep] [--language ru|uk|en]\n          \
[--step N] [--focus <text>] [--concept <id>] [--json]\n                                      \
Explain the solution step by step; --step deepens a step and refreshes its prerequisite concepts; --concept explains a concept.\n  \
tutorial <model.json> [--root <dir>] [--language ru|uk|en] [--step N] [--hint 1|2|3]\n          \
[--answer <text>] [--rule <id|name>] [--expression <text>] [--reveal] [--json]\n                                      \
Training mode: progressive hints for a step, checking your own step and explaining a mistake; --reveal shows the full solution.\n  \
help                                Show this help.\n\n\
solve exit codes: 0 = verified or partially_verified, 2 = not_solved, 3 = failed or verification_incomplete, 1 = usage or IO error.\n\
golden exit code: 0 only when every case passes.\n\
explain exit codes: 0 = explanation built, 2 = no solution, unknown concept or step, 1 = usage or IO error.\n\
tutorial exit codes: 0 = hint or full solution shown or step accepted, 2 = no solution, unknown step or step not accepted, 1 = usage or IO error."
    );
}

fn take_option(args: &[String], name: &str) -> Option<String> {
    let mut index = 0;
    while index < args.len() {
        if args[index] == name {
            return args.get(index + 1).cloned();
        }
        index += 1;
    }
    None
}

fn positional(args: &[String]) -> Vec<String> {
    let mut values = Vec::new();
    let mut skip_next = false;
    for argument in args {
        if skip_next {
            skip_next = false;
            continue;
        }
        if argument == "--root" || argument == "--filter" {
            skip_next = true;
            continue;
        }
        if argument.starts_with("--") {
            continue;
        }
        values.push(argument.clone());
    }
    values
}

fn cmd_solve(args: &[String]) -> ExitCode {
    let positional = positional(args);
    let Some(model_path) = positional.first() else {
        eprintln!("usage: lumen solve <model.json> [--root <dir>]");
        return ExitCode::from(1);
    };
    let root = take_option(args, "--root")
        .map(PathBuf::from)
        .unwrap_or_else(find_workspace_root);
    let text = match std::fs::read_to_string(model_path) {
        Ok(text) => text,
        Err(error) => {
            eprintln!("cannot read {model_path}: {error}");
            return ExitCode::from(1);
        }
    };
    let model = match ProblemModel::from_json(&text) {
        Ok(model) => model,
        Err(error) => {
            eprintln!("invalid problem model: {error}");
            return ExitCode::from(1);
        }
    };
    let Some(domain) = domain_for_problem(&model) else {
        eprintln!("unsupported domain '{}'", model.domain);
        return ExitCode::from(1);
    };
    let knowledge = match load_domain_knowledge(&root, domain.as_ref()) {
        Ok(knowledge) => knowledge,
        Err(error) => {
            eprintln!("cannot load knowledge: {error}");
            return ExitCode::from(1);
        }
    };
    let limits = Limits::default();
    let outcome = match solve_and_verify(&model, &knowledge, domain, limits) {
        Ok(outcome) => outcome,
        Err(error) => {
            let output = serde_json::json!({
                "problem_id": model.problem_id,
                "domain": model.domain,
                "solver_error": error,
                "verification": { "status": "not_solved" },
            });
            println!(
                "{}",
                serde_json::to_string_pretty(&output).unwrap_or_else(|_| "{}".to_string())
            );
            return ExitCode::from(2);
        }
    };
    let output = serde_json::json!({
        "problem_id": model.problem_id,
        "domain": model.domain,
        "verification_status": status_label(outcome.report.status),
        "candidate": outcome.candidate,
        "verification": outcome.report,
    });
    println!(
        "{}",
        serde_json::to_string_pretty(&output).unwrap_or_else(|_| "{}".to_string())
    );
    match outcome.report.status {
        VerificationStatus::Verified | VerificationStatus::PartiallyVerified => ExitCode::SUCCESS,
        VerificationStatus::NotSolved => ExitCode::from(2),
        VerificationStatus::Failed | VerificationStatus::VerificationIncomplete => {
            ExitCode::from(3)
        }
    }
}

fn cmd_validate_knowledge(args: &[String]) -> ExitCode {
    let positional = positional(args);
    let root = positional
        .first()
        .map(PathBuf::from)
        .or_else(|| take_option(args, "--root").map(PathBuf::from))
        .unwrap_or_else(find_workspace_root);
    match validate_knowledge(&root) {
        Ok(summaries) => {
            println!(
                "schema {}: ok",
                lumen_cli::KNOWLEDGE_SCHEMA_PATH
            );
            println!(
                "schema {}: ok",
                lumen_cli::CONCEPT_SCHEMA_PATH
            );
            println!(
                "schema {}: ok",
                lumen_cli::EXPLANATION_SCHEMA_PATH
            );
            let mut total_packages = 0usize;
            let mut total_rules = 0usize;
            for summary in &summaries {
                for package in &summary.packages {
                    total_packages += 1;
                    total_rules += package.rule_count;
                    println!(
                        "package {}@{} [domain={}, topic={}]: {} rule(s), checksum {}",
                        package.package_id,
                        package.version,
                        package.domain,
                        package.topic,
                        package.rule_count,
                        package.checksum
                    );
                }
                println!(
                    "domain {}: snapshot {} with {} rule(s), {} concept(s), {} explanation template(s), checksum {}",
                    summary.domain,
                    summary.snapshot_version,
                    summary.rule_count,
                    summary.concept_count,
                    summary.explanation_count,
                    summary.snapshot_checksum
                );
            }
            println!(
                "knowledge validation passed: {total_packages} package(s), {total_rules} rule(s)"
            );
            ExitCode::SUCCESS
        }
        Err(error) => {
            eprintln!("knowledge validation failed: {error}");
            ExitCode::from(1)
        }
    }
}

fn cmd_golden(args: &[String]) -> ExitCode {
    let root = take_option(args, "--root")
        .map(PathBuf::from)
        .unwrap_or_else(find_workspace_root);
    let filter = take_option(args, "--filter");
    let as_json = args.iter().any(|argument| argument == "--json");
    let results = match run_golden(&root, filter.as_deref()) {
        Ok(results) => results,
        Err(error) => {
            eprintln!("golden run failed: {error}");
            return ExitCode::from(1);
        }
    };
    if results.is_empty() {
        eprintln!("golden run found no matching cases");
        return ExitCode::from(1);
    }
    let mut passed = 0usize;
    let mut failed = 0usize;
    if as_json {
        let items: Vec<serde_json::Value> = results
            .iter()
            .map(|result| {
                serde_json::json!({
                    "file": result.file,
                    "id": result.case_id,
                    "passed": result.passed,
                    "status": result.status,
                    "steps": result.steps,
                    "failures": result.failures,
                })
            })
            .collect();
        println!(
            "{}",
            serde_json::to_string_pretty(&serde_json::json!({
                "passed": results.iter().filter(|r| r.passed).count(),
                "failed": results.iter().filter(|r| !r.passed).count(),
                "cases": items,
            }))
            .unwrap_or_else(|_| "{}".to_string())
        );
    } else {
        for result in &results {
            if result.passed {
                passed += 1;
                println!(
                    "PASS {}::{} [status={}, steps={}]",
                    result.file, result.case_id, result.status, result.steps
                );
            } else {
                failed += 1;
                println!(
                    "FAIL {}::{} [status={}, steps={}]",
                    result.file, result.case_id, result.status, result.steps
                );
                for failure in &result.failures {
                    println!("     - {failure}");
                }
            }
        }
        println!(
            "golden: {passed} passed, {failed} failed, {} total",
            results.len()
        );
    }
    if failed == 0 && passed == results.len() {
        ExitCode::SUCCESS
    } else {
        ExitCode::from(1)
    }
}

fn print_step_text(step: &lumen_explain::StepExplanation, indent: usize) {
    let pad = " ".repeat(indent);
    println!("{pad}Шаг {} — {}", step.step_id, step.title);
    if !step.short.is_empty() {
        println!("{pad}  Кратко: {}", step.short);
    }
    if !step.detailed.what.is_empty() {
        println!("{pad}  Что делаем: {}", step.detailed.what);
    }
    if !step.detailed.why.is_empty() {
        println!("{pad}  Почему так: {}", step.detailed.why);
    }
    if !step.detailed.formula.is_empty() {
        println!("{pad}  Формула: {}", step.detailed.formula);
    }
    if !step.detailed.substitution.is_empty() {
        println!("{pad}  Подстановка: {}", step.detailed.substitution);
    }
    if !step.detailed.result.is_empty() {
        println!("{pad}  Результат: {}", step.detailed.result);
    }
    if !step.detailed.warnings.is_empty() {
        println!("{pad}  Важно: {}", step.detailed.warnings);
    }
    if !step.deep.intro.is_empty() || !step.deep.micro_steps.is_empty() {
        println!("{pad}  Углублённо:");
        if !step.deep.intro.is_empty() {
            println!("{pad}    {}", step.deep.intro);
        }
        for item in &step.deep.micro_steps {
            println!("{pad}    - {item}");
        }
    }
    if !step.prerequisite_concepts.is_empty() {
        println!(
            "{pad}  Понятия шага: {}",
            step.prerequisite_concepts.join(", ")
        );
    }
    for notice in &step.missing {
        println!("{pad}  ! {notice}");
    }
}

fn print_concept_refs(title: &str, refs: &[lumen_explain::ConceptRef]) {
    if refs.is_empty() {
        return;
    }
    println!("{title}:");
    for item in refs {
        println!("  {} — {}", item.title, item.definition);
        for example in &item.examples {
            println!("    пример: {example}");
        }
    }
}

fn print_concept_text(item: &lumen_explain::ConceptExplanation) {
    println!("{} ({})", item.title, item.concept_id);
    if !item.definition.is_empty() {
        println!("{}", item.definition);
    }
    for example in &item.examples {
        println!("  пример: {example}");
    }
    print_concept_refs("Нужно повторить (предпосылки)", &item.prerequisites);
    print_concept_refs("Смежные темы", &item.related);
    if !item.used_by_rules.is_empty() {
        println!("Используется в правилах: {}", item.used_by_rules.join(", "));
    }
    for notice in &item.missing {
        println!("! {notice}");
    }
}

fn print_explanation_text(explanation: &lumen_explain::Explanation) {
    println!("{}", explanation.summary);
    for step in &explanation.steps {
        print_step_text(step, 0);
    }
    for notice in &explanation.missing {
        println!("! {notice}");
    }
}

fn print_scaffold_text(scaffold: &lumen_explain::ScaffoldExplanation) {
    print_step_text(&scaffold.step, 0);
    print_concept_refs("Если забыли теорию — повторите по порядку", &scaffold.prerequisites);
    print_concept_refs("Смежные темы", &scaffold.related);
    for notice in &scaffold.missing {
        println!("! {notice}");
    }
}

fn print_tutorial_hint_text(hint: &lumen_explain::TutorialHint) {
    println!(
        "Шаг {} · подсказка {}/{} — {}",
        hint.step_id, hint.level, hint.max_level, hint.title
    );
    if !hint.text.trim().is_empty() {
        println!("  {}", hint.text);
    }
    if !hint.formula.trim().is_empty() {
        println!("  Формула: {}", hint.formula);
    }
    for notice in &hint.missing {
        println!("  ! {notice}");
    }
}

fn print_tutorial_feedback_text(feedback: &lumen_explain::TutorialFeedback) {
    println!("{}", feedback.message);
    if let Some(step) = &feedback.explanation {
        if feedback.accepted {
            print_step_text(step, 0);
        } else {
            println!("Шаг {} — {}", step.step_id, step.title);
            if !step.detailed.what.trim().is_empty() {
                println!("  Что делать: {}", step.detailed.what);
            }
            if !step.detailed.formula.trim().is_empty() {
                println!("  Формула: {}", step.detailed.formula);
            }
        }
    }
    print_concept_refs("Повторите теорию", &feedback.prerequisites);
    if let Some(hint) = &feedback.next_hint {
        println!();
        print_tutorial_hint_text(hint);
    }
    for notice in &feedback.missing {
        println!("! {notice}");
    }
}

fn cmd_tutorial(args: &[String]) -> ExitCode {
    use lumen_explain::{
        explain, normalize_language, tutorial_check_step, tutorial_hint, tutorial_solution,
        ExplainOptions, TutorialProposal,
    };

    let mut model_path: Option<String> = None;
    let mut root: Option<PathBuf> = None;
    let mut language_text: Option<String> = None;
    let mut step_id: Option<u32> = None;
    let mut hint_level: Option<u32> = None;
    let mut answer: Option<String> = None;
    let mut rule: Option<String> = None;
    let mut expression: Option<String> = None;
    let mut reveal = false;
    let mut as_json = false;
    let mut index = 0;
    while index < args.len() {
        match args[index].as_str() {
            "--root" => {
                index += 1;
                root = args.get(index).map(PathBuf::from);
            }
            "--language" | "--lang" => {
                index += 1;
                language_text = args.get(index).cloned();
            }
            "--step" => {
                index += 1;
                match args.get(index).and_then(|value| value.parse::<u32>().ok()) {
                    Some(value) => step_id = Some(value),
                    None => {
                        eprintln!("--step expects a step number");
                        return ExitCode::from(1);
                    }
                }
            }
            "--hint" => {
                index += 1;
                match args.get(index).and_then(|value| value.parse::<u32>().ok()) {
                    Some(value) if (1..=lumen_explain::TUTORIAL_HINT_LEVELS).contains(&value) => {
                        hint_level = Some(value);
                    }
                    _ => {
                        eprintln!("--hint expects 1, 2 or 3");
                        return ExitCode::from(1);
                    }
                }
            }
            "--answer" => {
                index += 1;
                answer = args.get(index).cloned();
            }
            "--rule" => {
                index += 1;
                rule = args.get(index).cloned();
            }
            "--expression" => {
                index += 1;
                expression = args.get(index).cloned();
            }
            "--reveal" => reveal = true,
            "--json" => as_json = true,
            other if other.starts_with("--") => {
                eprintln!("unknown option '{other}'");
                return ExitCode::from(1);
            }
            other => {
                if model_path.is_none() {
                    model_path = Some(other.to_string());
                } else {
                    eprintln!("unexpected argument '{other}'");
                    return ExitCode::from(1);
                }
            }
        }
        index += 1;
    }
    let Some(model_path) = model_path else {
        eprintln!(
            "usage: lumen tutorial <model.json> [--root <dir>] [--language ru|uk|en] [--step N] [--hint 1|2|3] [--answer <text>] [--rule <id|name>] [--expression <text>] [--reveal] [--json]"
        );
        return ExitCode::from(1);
    };
    let language = match language_text.as_deref() {
        Some(raw) => match normalize_language(raw) {
            Some(value) => value.to_string(),
            None => {
                eprintln!("unsupported language '{raw}' (expected ru, uk or en)");
                return ExitCode::from(1);
            }
        },
        None => "ru".to_string(),
    };
    let root = root.unwrap_or_else(find_workspace_root);
    let text = match std::fs::read_to_string(&model_path) {
        Ok(text) => text,
        Err(error) => {
            eprintln!("cannot read {model_path}: {error}");
            return ExitCode::from(1);
        }
    };
    let model = match ProblemModel::from_json(&text) {
        Ok(model) => model,
        Err(error) => {
            eprintln!("invalid problem model: {error}");
            return ExitCode::from(1);
        }
    };
    let Some(domain) = domain_for_problem(&model) else {
        eprintln!("unsupported domain '{}'", model.domain);
        return ExitCode::from(1);
    };
    let knowledge = match load_domain_knowledge(&root, domain.as_ref()) {
        Ok(knowledge) => knowledge,
        Err(error) => {
            eprintln!("cannot load knowledge: {error}");
            return ExitCode::from(1);
        }
    };
    let limits = Limits::default();
    let outcome = match solve_and_verify(&model, &knowledge, domain, limits) {
        Ok(outcome) => outcome,
        Err(error) => {
            eprintln!("no solution to walk through: {error}");
            return ExitCode::from(2);
        }
    };
    let options = ExplainOptions::new(language.clone(), lumen_explain::Depth::Detailed);
    if outcome.report.status == VerificationStatus::NotSolved {
        if as_json {
            let output = serde_json::json!({
                "problem_id": model.problem_id,
                "domain": model.domain,
                "verification_status": "not_solved",
                "message": explanation_not_solved_line(&language),
            });
            println!(
                "{}",
                serde_json::to_string_pretty(&output).unwrap_or_else(|_| "{}".to_string())
            );
        } else {
            let explanation = explain(
                &model,
                &outcome.candidate,
                &outcome.report,
                &knowledge,
                &options,
            );
            println!("{}", explanation.summary);
        }
        return ExitCode::from(2);
    }
    if reveal {
        let full = tutorial_solution(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &options,
        );
        if as_json {
            println!(
                "{}",
                serde_json::to_string_pretty(&full).unwrap_or_else(|_| "{}".to_string())
            );
        } else {
            print_explanation_text(&full);
        }
        return ExitCode::SUCCESS;
    }
    let step_id = match step_id.or_else(|| outcome.candidate.steps.first().map(|step| step.step_id)) {
        Some(id) => id,
        None => {
            eprintln!("the solution has no steps to walk through");
            return ExitCode::from(2);
        }
    };
    let has_proposal = answer.is_some() || rule.is_some() || expression.is_some();
    if has_proposal {
        let proposal = TutorialProposal {
            rule_id: rule,
            expression,
            result: answer,
        };
        match tutorial_check_step(
            &model,
            &outcome.candidate,
            step_id,
            &proposal,
            &knowledge,
            &options,
        ) {
            Some(feedback) => {
                if as_json {
                    println!(
                        "{}",
                        serde_json::to_string_pretty(&feedback)
                            .unwrap_or_else(|_| "{}".to_string())
                    );
                } else {
                    print_tutorial_feedback_text(&feedback);
                }
                if feedback.accepted {
                    ExitCode::SUCCESS
                } else {
                    ExitCode::from(2)
                }
            }
            None => {
                eprintln!("step {step_id} not found");
                ExitCode::from(2)
            }
        }
    } else {
        match tutorial_hint(
            &model,
            &outcome.candidate,
            step_id,
            hint_level.unwrap_or(1),
            &knowledge,
            &options,
        ) {
            Some(hint) => {
                if as_json {
                    println!(
                        "{}",
                        serde_json::to_string_pretty(&hint)
                            .unwrap_or_else(|_| "{}".to_string())
                    );
                } else {
                    print_tutorial_hint_text(&hint);
                }
                ExitCode::SUCCESS
            }
            None => {
                eprintln!("step {step_id} not found");
                ExitCode::from(2)
            }
        }
    }
}

fn explanation_not_solved_line(language: &str) -> String {
    match language {
        "uk" => "Розв'язок не знайдено — підказки для кроків недоступні.".to_string(),
        "en" => "No solution was found — step hints are not available.".to_string(),
        _ => "Решение не найдено — подсказки по шагам недоступны.".to_string(),
    }
}

fn cmd_explain(args: &[String]) -> ExitCode {
    use lumen_explain::{
        explain, explain_concept, explain_detail, explain_with_scaffold, normalize_language, Depth,
        ExplainOptions,
    };

    let mut model_path: Option<String> = None;
    let mut root: Option<PathBuf> = None;
    let mut depth_text: Option<String> = None;
    let mut language_text: Option<String> = None;
    let mut step_id: Option<u32> = None;
    let mut concept_id: Option<String> = None;
    let mut focus: Option<String> = None;
    let mut as_json = false;
    let mut index = 0;
    while index < args.len() {
        match args[index].as_str() {
            "--root" => {
                index += 1;
                root = args.get(index).map(PathBuf::from);
            }
            "--depth" => {
                index += 1;
                depth_text = args.get(index).cloned();
            }
            "--language" | "--lang" => {
                index += 1;
                language_text = args.get(index).cloned();
            }
            "--step" => {
                index += 1;
                match args.get(index).and_then(|value| value.parse::<u32>().ok()) {
                    Some(value) => step_id = Some(value),
                    None => {
                        eprintln!("--step expects a step number");
                        return ExitCode::from(1);
                    }
                }
            }
            "--concept" => {
                index += 1;
                concept_id = args.get(index).cloned();
            }
            "--focus" => {
                index += 1;
                focus = args.get(index).cloned();
            }
            "--json" => as_json = true,
            other if other.starts_with("--") => {
                eprintln!("unknown option '{other}'");
                return ExitCode::from(1);
            }
            other => {
                if model_path.is_none() {
                    model_path = Some(other.to_string());
                } else {
                    eprintln!("unexpected argument '{other}'");
                    return ExitCode::from(1);
                }
            }
        }
        index += 1;
    }
    let Some(model_path) = model_path else {
        eprintln!(
            "usage: lumen explain <model.json> [--root <dir>] [--depth short|detailed|deep] [--language ru|uk|en] [--step N] [--focus <text>] [--concept <id>] [--json]"
        );
        return ExitCode::from(1);
    };
    let language = match language_text.as_deref() {
        Some(raw) => match normalize_language(raw) {
            Some(value) => value.to_string(),
            None => {
                eprintln!("unsupported language '{raw}' (expected ru, uk or en)");
                return ExitCode::from(1);
            }
        },
        None => "ru".to_string(),
    };
    let depth = match depth_text.as_deref() {
        Some(raw) => match Depth::parse(raw) {
            Some(value) => value,
            None => {
                eprintln!("unsupported depth '{raw}' (expected short, detailed or deep)");
                return ExitCode::from(1);
            }
        },
        None => {
            if step_id.is_some() {
                Depth::Deep
            } else {
                Depth::Detailed
            }
        }
    };
    let root = root.unwrap_or_else(find_workspace_root);
    let text = match std::fs::read_to_string(&model_path) {
        Ok(text) => text,
        Err(error) => {
            eprintln!("cannot read {model_path}: {error}");
            return ExitCode::from(1);
        }
    };
    let model = match ProblemModel::from_json(&text) {
        Ok(model) => model,
        Err(error) => {
            eprintln!("invalid problem model: {error}");
            return ExitCode::from(1);
        }
    };
    let Some(domain) = domain_for_problem(&model) else {
        eprintln!("unsupported domain '{}'", model.domain);
        return ExitCode::from(1);
    };
    let knowledge = match load_domain_knowledge(&root, domain.as_ref()) {
        Ok(knowledge) => knowledge,
        Err(error) => {
            eprintln!("cannot load knowledge: {error}");
            return ExitCode::from(1);
        }
    };
    let options = ExplainOptions::new(language, depth);
    if let Some(concept) = concept_id.as_deref() {
        match explain_concept(concept, &knowledge, &options) {
            Some(explanation) => {
                if as_json {
                    println!(
                        "{}",
                        serde_json::to_string_pretty(&explanation)
                            .unwrap_or_else(|_| "{}".to_string())
                    );
                } else {
                    print_concept_text(&explanation);
                }
                return ExitCode::SUCCESS;
            }
            None => {
                eprintln!("unknown concept '{concept}'");
                return ExitCode::from(2);
            }
        }
    }
    let limits = Limits::default();
    let outcome = match solve_and_verify(&model, &knowledge, domain, limits) {
        Ok(outcome) => outcome,
        Err(error) => {
            if as_json {
                let output = serde_json::json!({
                    "problem_id": model.problem_id,
                    "domain": model.domain,
                    "solver_error": error,
                    "verification_status": "not_solved",
                });
                println!(
                    "{}",
                    serde_json::to_string_pretty(&output).unwrap_or_else(|_| "{}".to_string())
                );
            } else {
                eprintln!("no solution to explain: {error}");
            }
            return ExitCode::from(2);
        }
    };
    if outcome.report.status == VerificationStatus::NotSolved {
        let explanation = explain(
            &model,
            &outcome.candidate,
            &outcome.report,
            &knowledge,
            &options,
        );
        if as_json {
            println!(
                "{}",
                serde_json::to_string_pretty(&explanation)
                    .unwrap_or_else(|_| "{}".to_string())
            );
        } else {
            print_explanation_text(&explanation);
        }
        return ExitCode::from(2);
    }
    if let Some(id) = step_id {
        if let Some(focus_text) = focus.as_deref() {
            match explain_detail(
                &model,
                &outcome.candidate,
                id,
                Some(focus_text),
                &knowledge,
                &options,
            ) {
                Some(step) => {
                    if as_json {
                        println!(
                            "{}",
                            serde_json::to_string_pretty(&step)
                                .unwrap_or_else(|_| "{}".to_string())
                        );
                    } else {
                        print_step_text(&step, 0);
                    }
                    return ExitCode::SUCCESS;
                }
                None => {
                    eprintln!("step {id} not found");
                    return ExitCode::from(2);
                }
            }
        }
        match explain_with_scaffold(&model, &outcome.candidate, id, &knowledge, &options) {
            Some(scaffold) => {
                if as_json {
                    println!(
                        "{}",
                        serde_json::to_string_pretty(&scaffold)
                            .unwrap_or_else(|_| "{}".to_string())
                    );
                } else {
                    print_scaffold_text(&scaffold);
                }
                return ExitCode::SUCCESS;
            }
            None => {
                eprintln!("step {id} not found");
                return ExitCode::from(2);
            }
        }
    }
    let explanation = explain(
        &model,
        &outcome.candidate,
        &outcome.report,
        &knowledge,
        &options,
    );
    if as_json {
        println!(
            "{}",
            serde_json::to_string_pretty(&explanation).unwrap_or_else(|_| "{}".to_string())
        );
    } else {
        print_explanation_text(&explanation);
    }
    ExitCode::SUCCESS
}

fn verify_problem_model(
    model: &ProblemModel,
    knowledge: &lumen_knowledge::KnowledgeSnapshot,
    limits: &Limits,
    expected: Option<&std::collections::BTreeMap<String, String>>,
) -> Result<(), String> {
    let domain = domain_for_problem(model)
        .ok_or_else(|| format!("unsupported domain '{}'", model.domain))?;
    let outcome = solve_and_verify(model, knowledge, domain, limits.clone())
        .map_err(|error| format!("solver error: {error}"))?;
    let status = status_label(outcome.report.status);
    if status != "verified" {
        return Err(format!("expected verified, got {status}"));
    }
    if let Some(expected) = expected {
        let expected_list = [expected.clone()];
        lumen_cli::golden::match_answers(&expected_list, &outcome.candidate, limits)?;
    }
    Ok(())
}

fn cmd_problems(args: &[String]) -> ExitCode {
    let root = take_option(args, "--root")
        .map(PathBuf::from)
        .unwrap_or_else(find_workspace_root);
    let filter = take_option(args, "--filter");
    let verify = args.iter().any(|argument| argument == "--verify");
    let library = match lumen_cli::problems::load_problem_library(&root) {
        Ok(library) => library,
        Err(error) => {
            eprintln!("cannot load problems: {error}");
            return ExitCode::from(1);
        }
    };
    let matches_filter = |text: &str| match &filter {
        Some(filter) => text.contains(filter.as_str()),
        None => true,
    };
    if !verify {
        if library.packages.is_empty() {
            eprintln!(
                "no problem packages found under {}",
                root.join("problems").display()
            );
            return ExitCode::from(1);
        }
        let mut total = 0usize;
        for package in &library.packages {
            if !matches_filter(&package.domain)
                && !matches_filter(&package.topic)
                && !matches_filter(&package.package_id)
            {
                continue;
            }
            for problem in &package.problems {
                total += 1;
                println!(
                    "{} [{}:{}] {}",
                    problem.id,
                    package.domain,
                    package.topic,
                    problem.statement.get("ru").unwrap_or("")
                );
            }
            println!(
                "package {}@{}: {} problem(s)",
                package.package_id,
                package.version,
                package.problems.len()
            );
        }
        println!("problems: {total} total");
        return ExitCode::SUCCESS;
    }
    let knowledge = match lumen_cli::load_all_knowledge(&root) {
        Ok(knowledge) => knowledge,
        Err(error) => {
            eprintln!("cannot load knowledge: {error}");
            return ExitCode::from(1);
        }
    };
    let limits = Limits::default();
    let mut passed = 0usize;
    let mut failed = 0usize;
    for problem in library.problems() {
        if !matches_filter(&problem.id) {
            continue;
        }
        let mut failures: Vec<String> = Vec::new();
        if let Err(error) = verify_problem_model(
            &problem.model,
            &knowledge,
            &limits,
            problem.expected_answer.as_ref(),
        ) {
            failures.push(format!("base: {error}"));
        }
        for probe in lumen_cli::problems::parameter_probes(problem) {
            if let Err(error) = verify_problem_model(&probe.model, &knowledge, &limits, None) {
                failures.push(format!(
                    "{}={} ({}): {}",
                    probe.parameter, probe.value, probe.label, error
                ));
            }
        }
        if failures.is_empty() {
            passed += 1;
            println!("PASS {}", problem.id);
        } else {
            failed += 1;
            println!("FAIL {}", problem.id);
            for failure in &failures {
                println!("  {failure}");
            }
        }
    }
    println!("problems verification: {passed} passed, {failed} failed");
    if failed > 0 || passed == 0 {
        ExitCode::from(1)
    } else {
        ExitCode::SUCCESS
    }
}

fn cmd_scenes(args: &[String]) -> ExitCode {
    let root = take_option(args, "--root")
        .map(PathBuf::from)
        .unwrap_or_else(find_workspace_root);
    let filter = take_option(args, "--filter");
    let verify = args.iter().any(|argument| argument == "--verify");
    let library = match lumen_cli::scenes::load_scene_library(&root) {
        Ok(library) => library,
        Err(error) => {
            eprintln!("cannot load scenes: {error}");
            return ExitCode::from(1);
        }
    };
    if library.packages.is_empty() {
        eprintln!(
            "no scene packages found under {}",
            root.join("scenes").display()
        );
        return ExitCode::from(1);
    }
    let matches_filter = |text: &str| match &filter {
        Some(filter) => text.contains(filter.as_str()),
        None => true,
    };
    if !verify {
        let mut total = 0usize;
        for package in &library.packages {
            for scene in &package.scenes {
                if !matches_filter(&scene.scene_id) && !matches_filter(&package.topic) {
                    continue;
                }
                total += 1;
                let targets: Vec<&str> = scene
                    .findable
                    .iter()
                    .map(|findable| findable.symbol.as_str())
                    .collect();
                println!(
                    "{} [{}:{}] {} (найти: {})",
                    scene.scene_id,
                    package.domain,
                    package.topic,
                    scene.title.get("ru").unwrap_or(""),
                    targets.join(", ")
                );
            }
            println!(
                "package {}@{}: {} scene(s)",
                package.package_id,
                package.version,
                package.scenes.len()
            );
        }
        println!("scenes: {total} total");
        return ExitCode::SUCCESS;
    }
    let knowledge = match lumen_cli::load_all_knowledge(&root) {
        Ok(knowledge) => knowledge,
        Err(error) => {
            eprintln!("cannot load knowledge: {error}");
            return ExitCode::from(1);
        }
    };
    let limits = Limits::default();
    let mut passed = 0usize;
    let mut failed = 0usize;
    for package in &library.packages {
        for scene in &package.scenes {
            if !matches_filter(&scene.scene_id) && !matches_filter(&package.topic) {
                continue;
            }
            let mut failures: Vec<String> = Vec::new();
            for findable in &scene.findable {
                match library.scene_model(&scene.scene_id, &findable.id, None, None) {
                    Ok(model) => {
                        if let Err(error) = verify_problem_model(&model, &knowledge, &limits, None) {
                            failures.push(format!("{} ({}): {error}", findable.id, findable.symbol));
                        }
                    }
                    Err(error) => failures.push(format!("{}: {}", findable.id, error.message())),
                }
            }
            if failures.is_empty() {
                passed += 1;
                println!(
                    "PASS {} ({} findable target(s))",
                    scene.scene_id,
                    scene.findable.len()
                );
            } else {
                failed += 1;
                println!("FAIL {}", scene.scene_id);
                for failure in &failures {
                    println!("  {failure}");
                }
            }
        }
    }
    println!("scenes verification: {passed} passed, {failed} failed");
    if failed > 0 || passed == 0 {
        ExitCode::from(1)
    } else {
        ExitCode::SUCCESS
    }
}

fn cmd_app(args: &[String]) -> ExitCode {
    let root = take_option(args, "--root")
        .map(PathBuf::from)
        .unwrap_or_else(find_workspace_root);
    let port = match take_option(args, "--port") {
        Some(value) => match value.parse::<u16>() {
            Ok(port) if port > 0 => Some(port),
            _ => {
                eprintln!("invalid --port '{value}': expected a number from 1 to 65535");
                return ExitCode::from(1);
            }
        },
        None => None,
    };
    let open_browser = !args.iter().any(|argument| argument == "--no-open");
    match lumen_cli::app::run(&root, port, open_browser) {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("cannot start LUMEN app: {error}");
            ExitCode::from(1)
        }
    }
}

#[cfg(windows)]
fn hide_own_console_window() {
    #[link(name = "kernel32")]
    extern "system" {
        fn GetConsoleProcessList(process_list: *mut u32, process_count: u32) -> u32;
        fn FreeConsole() -> i32;
        fn SetStdHandle(std_handle: u32, handle: *mut core::ffi::c_void) -> i32;
        fn CreateFileW(
            name: *const u16,
            access: u32,
            share: u32,
            security: *mut core::ffi::c_void,
            disposition: u32,
            flags: u32,
            template: *mut core::ffi::c_void,
        ) -> *mut core::ffi::c_void;
    }
    const STD_OUTPUT_HANDLE: u32 = -11i32 as u32;
    const STD_ERROR_HANDLE: u32 = -12i32 as u32;
    const GENERIC_WRITE: u32 = 0x4000_0000;
    const FILE_SHARE_READ_WRITE: u32 = 0x1 | 0x2;
    const OPEN_EXISTING: u32 = 3;
    const INVALID_HANDLE_VALUE: *mut core::ffi::c_void = -1isize as *mut core::ffi::c_void;
    let mut processes = [0u32; 8];
    let count = unsafe { GetConsoleProcessList(processes.as_mut_ptr(), processes.len() as u32) };
    // Only detach when this process owns its console (launched by double-click, not from a terminal).
    if count != 1 {
        return;
    }
    let nul: [u16; 4] = [b'N' as u16, b'U' as u16, b'L' as u16, 0];
    let nul_handle = unsafe {
        CreateFileW(
            nul.as_ptr(),
            GENERIC_WRITE,
            FILE_SHARE_READ_WRITE,
            std::ptr::null_mut(),
            OPEN_EXISTING,
            0,
            std::ptr::null_mut(),
        )
    };
    if !nul_handle.is_null() && nul_handle != INVALID_HANDLE_VALUE {
        unsafe {
            SetStdHandle(STD_OUTPUT_HANDLE, nul_handle);
            SetStdHandle(STD_ERROR_HANDLE, nul_handle);
        }
    }
    unsafe {
        FreeConsole();
    }
}

#[cfg(not(windows))]
fn hide_own_console_window() {}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() || args.first().map(String::as_str) == Some("app") {
        hide_own_console_window();
    }
    match args.first().map(String::as_str) {
        None => cmd_app(&[]),
        Some("app") => cmd_app(&args[1..]),
        Some("help") | Some("--help") | Some("-h") => {
            print_help();
            ExitCode::SUCCESS
        }
        Some("solve") => cmd_solve(&args[1..]),
        Some("validate-knowledge") => cmd_validate_knowledge(&args[1..]),
        Some("golden") => cmd_golden(&args[1..]),
        Some("problems") => cmd_problems(&args[1..]),
        Some("scenes") => cmd_scenes(&args[1..]),
        Some("explain") => cmd_explain(&args[1..]),
        Some("tutorial") => cmd_tutorial(&args[1..]),
        Some(other) => {
            eprintln!("unknown command '{other}'");
            print_help();
            ExitCode::from(2)
        }
    }
}
