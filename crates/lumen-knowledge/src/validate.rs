use std::collections::{BTreeMap, HashSet};

use num_traits::Signed;

use lumen_core::domain::OperationSpec;
use lumen_core::limits::Limits;
use lumen_core::value::Value;
use lumen_expr::{
    check_equation, check_expression, check_inequality, eval_equation_exact, eval_equation_float,
    eval_expression_exact, eval_expression_float, eval_inequality_exact, eval_inequality_float,
    parse_equation, parse_expression, parse_inequality, DimEnv, DimError, EvalEnv, EvalValue, Expr,
    Inequality,
};
use lumen_units::Dimension;

use crate::error::KnowledgeError;
use crate::package::{content_checksum, RulePackage};
use crate::rule::{declared_dimension, DimensionedSymbol, GoldenExample, Rule, ALLOWED_VALUE_TYPES};

enum ParsedCondition {
    Inequality(Inequality),
    Expression(Expr),
}

impl ParsedCondition {
    fn symbols(&self) -> Vec<String> {
        match self {
            ParsedCondition::Inequality(inequality) => inequality.symbols(),
            ParsedCondition::Expression(expression) => expression.symbols(),
        }
    }
}

fn parse_condition(text: &str) -> Result<ParsedCondition, String> {
    match parse_inequality(text) {
        Ok(inequality) => Ok(ParsedCondition::Inequality(inequality)),
        Err(_) => parse_expression(text)
            .map(ParsedCondition::Expression)
            .map_err(|error| error.to_string()),
    }
}

fn is_constant_symbol(symbol: &str) -> bool {
    symbol == "pi" || symbol == "e"
}

fn check_symbols_known(rule: &Rule, symbols: &[String]) -> Result<(), KnowledgeError> {
    let declared: HashSet<String> = rule.all_symbols().into_iter().collect();
    for symbol in symbols {
        if !is_constant_symbol(symbol) && !declared.contains(symbol) {
            return Err(KnowledgeError::UnknownSymbol(symbol.clone(), rule.id.clone()));
        }
    }
    Ok(())
}

fn map_dim_error(rule: &Rule, error: DimError) -> KnowledgeError {
    match error {
        DimError::UnknownSymbol(symbol) => KnowledgeError::UnknownSymbol(symbol, rule.id.clone()),
        other => KnowledgeError::DimensionMismatch {
            rule: rule.id.clone(),
            message: other.to_string(),
        },
    }
}

fn check_equation_mapped(
    rule: &Rule,
    equation: &lumen_expr::Equation,
    env: &DimEnv,
    context: &str,
) -> Result<(), KnowledgeError> {
    check_equation(equation, env).map_err(|error| {
        if let DimError::UnknownSymbol(symbol) = &error {
            return KnowledgeError::UnknownSymbol(symbol.clone(), rule.id.clone());
        }
        KnowledgeError::DimensionMismatch {
            rule: rule.id.clone(),
            message: format!("{context}: {error}"),
        }
    })
}

fn expr_has_division(expression: &Expr) -> bool {
    match expression {
        Expr::Div(_, _) => true,
        Expr::Pow(base, exponent) => {
            let negative_power = matches!(exponent.as_ref(), Expr::Number(value) if value.is_negative());
            negative_power || expr_has_division(base) || expr_has_division(exponent)
        }
        Expr::Add(terms) | Expr::Mul(terms) | Expr::Min(terms) | Expr::Max(terms) => {
            terms.iter().any(expr_has_division)
        }
        Expr::Sub(left, terms) => expr_has_division(left) || terms.iter().any(expr_has_division),
        Expr::Neg(inner) | Expr::Sqrt(inner) | Expr::Root(inner, _) | Expr::Abs(inner) => {
            expr_has_division(inner)
        }
        Expr::Func(_, args) => args.iter().any(expr_has_division),
        Expr::Number(_) | Expr::Symbol(_) => false,
    }
}

fn target_side(lhs: &Expr, rhs: &Expr, outputs: &[DimensionedSymbol]) -> Option<(String, Expr)> {
    let is_output = |name: &str| outputs.iter().any(|spec| spec.symbol == name);
    if let Expr::Symbol(name) = lhs {
        if is_output(name) {
            return Some((name.clone(), rhs.clone()));
        }
    }
    if let Expr::Symbol(name) = rhs {
        if is_output(name) {
            return Some((name.clone(), lhs.clone()));
        }
    }
    None
}

fn validate_symbol_spec(rule: &Rule, spec: &DimensionedSymbol) -> Result<(), KnowledgeError> {
    if spec.symbol.trim().is_empty() {
        return Err(KnowledgeError::rule(&rule.id, "symbol name is required"));
    }
    if !ALLOWED_VALUE_TYPES.contains(&spec.value_type.as_str()) {
        return Err(KnowledgeError::rule(
            &rule.id,
            format!("unsupported value type '{}' for symbol '{}'", spec.value_type, spec.symbol),
        ));
    }
    declared_dimension(spec)
        .map(|_| ())
        .map_err(|message| KnowledgeError::rule(&rule.id, message))
}

pub fn validate_rule(rule: &Rule, allowed_operations: &[OperationSpec]) -> Result<(), KnowledgeError> {
    let rule_err = |message: String| KnowledgeError::rule(rule.id.clone(), message);
    let required = [
        ("id", rule.id.as_str()),
        ("domain", rule.domain.as_str()),
        ("topic", rule.topic.as_str()),
        ("name", rule.name.as_str()),
        ("expression", rule.expression.as_str()),
        ("explanation_key", rule.explanation_key.as_str()),
        ("status", rule.status.as_str()),
        ("source", rule.source.as_str()),
        ("license", rule.license.as_str()),
    ];
    for (field, value) in required {
        if value.trim().is_empty() {
            return Err(rule_err(format!("required field '{field}' is empty")));
        }
    }
    if rule.version == 0 {
        return Err(rule_err("version must be at least 1".into()));
    }
    if rule.level.is_empty() {
        return Err(rule_err("at least one level is required".into()));
    }
    if rule.inputs.is_empty() {
        return Err(rule_err("at least one input symbol is required".into()));
    }
    if rule.outputs.is_empty() {
        return Err(rule_err("at least one output symbol is required".into()));
    }
    if rule.verification.is_empty() {
        return Err(rule_err("at least one verification check is required".into()));
    }
    if rule.golden_examples.is_empty() {
        return Err(rule_err("at least one golden example is required".into()));
    }
    if !rule.id.starts_with(&format!("{}.", rule.domain)) {
        return Err(rule_err(format!(
            "rule id '{}' must start with domain prefix '{}.'",
            rule.id, rule.domain
        )));
    }
    if !allowed_operations.iter().any(|operation| operation.id == rule.kind) {
        return Err(KnowledgeError::UnknownOperation(rule.kind.clone()));
    }

    let mut seen: HashSet<String> = HashSet::new();
    for spec in rule.inputs.iter().chain(rule.outputs.iter()) {
        validate_symbol_spec(rule, spec)?;
        if !seen.insert(spec.symbol.clone()) {
            return Err(rule_err(format!("duplicate symbol '{}'", spec.symbol)));
        }
    }

    let dim_env = rule.dim_env()?;
    let equation = parse_equation(&rule.expression)
        .map_err(|error| rule_err(format!("expression '{}': {error}", rule.expression)))?;
    check_symbols_known(rule, &equation.symbols())?;
    check_equation_mapped(rule, &equation, &dim_env, "expression")?;

    if rule.outputs.len() != 1 {
        return Err(rule_err("exactly one output symbol per rule is supported".into()));
    }
    let Some((target, target_expression)) = target_side(&equation.lhs, &equation.rhs, &rule.outputs) else {
        return Err(rule_err(
            "expression must place the output symbol alone on one side".into(),
        ));
    };
    if target_expression.symbols().iter().any(|symbol| symbol == &target) {
        return Err(rule_err(format!(
            "expression references output symbol '{target}' on the opposite side"
        )));
    }

    let input_symbols: HashSet<String> = rule.inputs.iter().map(|spec| spec.symbol.clone()).collect();
    let output_symbols: HashSet<String> = rule.outputs.iter().map(|spec| spec.symbol.clone()).collect();
    let mut inverse_targets: HashSet<String> = HashSet::new();
    for text in &rule.inverse_forms {
        let inverse = parse_equation(text)
            .map_err(|error| rule_err(format!("inverse form '{text}': {error}")))?;
        let inverse_target = match &inverse.lhs {
            Expr::Symbol(name) => name.clone(),
            _ => {
                return Err(rule_err(format!(
                    "inverse form '{text}' must have a single symbol on the left"
                )))
            }
        };
        if !input_symbols.contains(&inverse_target) {
            return Err(rule_err(format!(
                "inverse form target '{inverse_target}' is not an input symbol"
            )));
        }
        if output_symbols.contains(&inverse_target) {
            return Err(rule_err(format!(
                "inverse form target '{inverse_target}' must not be an output symbol"
            )));
        }
        check_symbols_known(rule, &inverse.symbols())?;
        check_equation_mapped(rule, &inverse, &dim_env, &format!("inverse form '{text}'"))?;
        if expr_has_division(&inverse.rhs) && rule.constraints.is_empty() {
            return Err(rule_err(format!(
                "inverse form '{text}' divides by a symbol and the rule declares no constraints"
            )));
        }
        if !inverse_targets.insert(inverse_target.clone()) {
            return Err(rule_err(format!(
                "duplicate inverse form for target '{inverse_target}'"
            )));
        }
    }
    for input in &rule.inputs {
        if input.invertible && !inverse_targets.contains(&input.symbol) {
            return Err(rule_err(format!(
                "missing inverse form for input symbol '{}'",
                input.symbol
            )));
        }
    }

    for text in rule.preconditions.iter().chain(rule.constraints.iter()) {
        let condition = parse_condition(text)
            .map_err(|error| rule_err(format!("condition '{text}': {error}")))?;
        check_symbols_known(rule, &condition.symbols())?;
        match &condition {
            ParsedCondition::Inequality(inequality) => {
                check_inequality(inequality, &dim_env).map_err(|error| map_dim_error(rule, error))?;
            }
            ParsedCondition::Expression(expression) => {
                check_expression(expression, &dim_env).map_err(|error| map_dim_error(rule, error))?;
            }
        }
    }

    let limits = Limits::default();
    for example in &rule.golden_examples {
        run_golden_example(rule, example, &limits)?;
    }
    Ok(())
}

fn eval_condition_text(text: &str, env: &EvalEnv, limits: &Limits) -> Result<bool, String> {
    match parse_inequality(text) {
        Ok(inequality) => {
            if let Ok(result) = eval_inequality_exact(&inequality, env, limits) {
                return Ok(result);
            }
            eval_inequality_float(&inequality, env, limits).map_err(|error| error.to_string())
        }
        Err(_) => {
            let expression = parse_expression(text).map_err(|error| error.to_string())?;
            let evaluated = match eval_expression_exact(&expression, env, limits) {
                Ok(result) => result,
                Err(_) => eval_expression_float(&expression, env, limits)
                    .map_err(|error| error.to_string())?,
            };
            Ok(!evaluated
                .value
                .is_zero(limits.float_abs_tol, limits.float_rel_tol, 1.0))
        }
    }
}

pub fn run_golden_example(
    rule: &Rule,
    example: &GoldenExample,
    limits: &Limits,
) -> Result<(), KnowledgeError> {
    let label = if example.name.trim().is_empty() {
        format!("{} example", rule.id)
    } else {
        example.name.clone()
    };
    let fail = |message: String| KnowledgeError::GoldenFailure {
        example: label.clone(),
        message,
    };

    let dim_env = rule.dim_env().map_err(|error| fail(error.to_string()))?;
    let equation = parse_equation(&rule.expression).map_err(|error| fail(format!("expression: {error}")))?;
    let Some((target, target_expression)) = target_side(&equation.lhs, &equation.rhs, &rule.outputs) else {
        return Err(fail("expression has no output symbol on one side".into()));
    };

    let mut env = EvalEnv::new();
    let mut values: BTreeMap<String, Value> = BTreeMap::new();
    for spec in &rule.inputs {
        let raw = example
            .inputs
            .get(&spec.symbol)
            .ok_or_else(|| fail(format!("missing input '{}'", spec.symbol)))?;
        let value = Value::from_json(raw).map_err(|message| fail(message))?;
        let dimension = dim_env
            .get(&spec.symbol)
            .cloned()
            .unwrap_or_else(Dimension::dimensionless);
        env.insert(
            spec.symbol.clone(),
            EvalValue::new(value.clone(), dimension, None),
        );
        values.insert(spec.symbol.clone(), value);
    }

    let evaluated = match eval_expression_exact(&target_expression, &env, limits) {
        Ok(result) => result,
        Err(_) => eval_expression_float(&target_expression, &env, limits)
            .map_err(|error| fail(format!("evaluation of '{target}': {error}")))?,
    };
    let declared = dim_env
        .get(&target)
        .cloned()
        .unwrap_or_else(Dimension::dimensionless);
    if evaluated.dimension != declared {
        return Err(fail(format!(
            "computed dimension '{}' does not match declared '{}'",
            evaluated.dimension, declared
        )));
    }
    let target_value = evaluated.value;
    values.insert(target.clone(), target_value.clone());
    env.insert(target.clone(), EvalValue::new(target_value, declared, None));

    for spec in &rule.outputs {
        if let Some(value) = values.get(&spec.symbol) {
            let dimension = dim_env
                .get(&spec.symbol)
                .cloned()
                .unwrap_or_else(Dimension::dimensionless);
            env.insert(
                spec.symbol.clone(),
                EvalValue::new(value.clone(), dimension, None),
            );
        }
    }

    for (symbol, expected_raw) in &example.expected {
        let Some(actual) = values.get(symbol) else {
            return Err(fail(format!("expected symbol '{symbol}' is not defined by the rule")));
        };
        let expected = Value::from_json(expected_raw).map_err(|message| fail(message))?;
        if !actual.approx_eq(&expected, limits.float_abs_tol, limits.float_rel_tol) {
            return Err(fail(format!(
                "expected {symbol} = {}, got {}",
                expected.to_display_string(),
                actual.to_display_string()
            )));
        }
    }

    for text in &rule.inverse_forms {
        let inverse = parse_equation(text).map_err(|error| fail(format!("inverse form '{text}': {error}")))?;
        let holds = match eval_equation_exact(&inverse, &env, limits) {
            Ok(result) => result,
            Err(_) => eval_equation_float(&inverse, &env, limits)
                .map_err(|error| fail(format!("inverse form '{text}': {error}")))?,
        };
        if !holds {
            return Err(fail(format!("inverse form '{text}' does not hold for the golden inputs")));
        }
    }

    for text in rule.preconditions.iter().chain(rule.constraints.iter()) {
        let holds = eval_condition_text(text, &env, limits)
            .map_err(|error| fail(format!("condition '{text}': {error}")))?;
        if !holds {
            return Err(fail(format!(
                "golden example violates condition '{text}'"
            )));
        }
    }

    Ok(())
}

pub fn validate_package(
    package: &RulePackage,
    allowed_operations: &[OperationSpec],
) -> Result<(), KnowledgeError> {
    let package_err = |message: String| KnowledgeError::package(package.package_id.clone(), message);
    if package.package_id.trim().is_empty() {
        return Err(package_err("package_id is required".into()));
    }
    if package.domain.trim().is_empty() {
        return Err(package_err("domain is required".into()));
    }
    if package.topic.trim().is_empty() {
        return Err(package_err("topic is required".into()));
    }
    if !package.schema_version.starts_with("1.") {
        return Err(package_err(format!(
            "unsupported schema_version '{}'",
            package.schema_version
        )));
    }
    if package.rules.is_empty() {
        return Err(package_err("package has no rules".into()));
    }
    for rule in &package.rules {
        if rule.domain != package.domain {
            return Err(KnowledgeError::rule(
                &rule.id,
                format!(
                    "rule domain '{}' does not match package domain '{}'",
                    rule.domain, package.domain
                ),
            ));
        }
        validate_rule(rule, allowed_operations)?;
    }
    if let Some(declared) = &package.checksum {
        if !declared.trim().is_empty() && declared != &content_checksum(&package.rules) {
            return Err(KnowledgeError::ChecksumMismatch(package.package_id.clone()));
        }
    }
    check_depends_on_graph(&package.rules)?;
    Ok(())
}

pub fn check_depends_on_graph(rules: &[Rule]) -> Result<(), KnowledgeError> {
    let mut index_of: BTreeMap<String, usize> = BTreeMap::new();
    for (index, rule) in rules.iter().enumerate() {
        index_of.insert(rule.id.clone(), index);
    }
    for rule in rules {
        for dependency in &rule.depends_on {
            if !index_of.contains_key(dependency) {
                return Err(KnowledgeError::rule(
                    &rule.id,
                    format!("depends on unknown rule '{dependency}'"),
                ));
            }
        }
    }
    let mut state: BTreeMap<usize, u8> = BTreeMap::new();
    let mut trail: Vec<String> = Vec::new();
    for index in 0..rules.len() {
        if state.get(&index).copied().unwrap_or(0) == 2 {
            continue;
        }
        visit_rule(index, rules, &index_of, &mut state, &mut trail)?;
    }
    Ok(())
}

fn visit_rule(
    index: usize,
    rules: &[Rule],
    index_of: &BTreeMap<String, usize>,
    state: &mut BTreeMap<usize, u8>,
    trail: &mut Vec<String>,
) -> Result<(), KnowledgeError> {
    let current = state.get(&index).copied().unwrap_or(0);
    if current == 1 {
        let mut cycle = trail.clone();
        cycle.push(rules[index].id.clone());
        return Err(KnowledgeError::Cycle(cycle.join(" -> ")));
    }
    if current == 2 {
        return Ok(());
    }
    state.insert(index, 1);
    trail.push(rules[index].id.clone());
    for dependency in &rules[index].depends_on {
        if let Some(target) = index_of.get(dependency) {
            visit_rule(*target, rules, index_of, state, trail)?;
        }
    }
    trail.pop();
    state.insert(index, 2);
    Ok(())
}

pub fn validate_concept_package(
    package: &crate::concept::ConceptPackage,
) -> Result<(), KnowledgeError> {
    let package_err = |message: String| KnowledgeError::package(package.package_id.clone(), message);
    if package.package_id.trim().is_empty() {
        return Err(KnowledgeError::package("", "package_id is required"));
    }
    let schema = package.schema_version.trim();
    if schema.is_empty() || !schema.starts_with("1.") {
        return Err(package_err(format!(
            "unsupported schema version '{}'",
            package.schema_version
        )));
    }
    if package.domain.trim().is_empty() {
        return Err(package_err("domain is required".into()));
    }
    if package.concepts.is_empty() {
        return Err(package_err("package has no concepts".into()));
    }
    let mut seen = std::collections::BTreeSet::new();
    for concept in &package.concepts {
        if concept.id.trim().is_empty() {
            return Err(KnowledgeError::concept("", "concept id is required"));
        }
        if !seen.insert(concept.id.clone()) {
            return Err(KnowledgeError::DuplicateConcept(concept.id.clone()));
        }
        if concept.domain.trim().is_empty() || concept.domain != package.domain {
            return Err(KnowledgeError::concept(
                &concept.id,
                format!(
                    "concept domain '{}' does not match package domain '{}'",
                    concept.domain, package.domain
                ),
            ));
        }
        if concept.title.is_empty() {
            return Err(KnowledgeError::concept(
                &concept.id,
                "title is required (ru, uk or en)",
            ));
        }
        if concept.definition.is_empty() {
            return Err(KnowledgeError::concept(
                &concept.id,
                "definition is required (ru, uk or en)",
            ));
        }
        for (angle, text) in &concept.angles {
            if !crate::explanation::EXPLANATION_ANGLES.contains(&angle.as_str()) {
                return Err(KnowledgeError::concept(
                    &concept.id,
                    format!("unknown explanation angle '{angle}'"),
                ));
            }
            if text.is_empty() {
                return Err(KnowledgeError::concept(
                    &concept.id,
                    format!("angle '{angle}' must have text in at least one language"),
                ));
            }
        }
        if concept.prerequisites.iter().any(|item| item == &concept.id) {
            return Err(KnowledgeError::concept(
                &concept.id,
                "concept lists itself as a prerequisite",
            ));
        }
        if concept.related.iter().any(|item| item == &concept.id) {
            return Err(KnowledgeError::concept(
                &concept.id,
                "concept lists itself as related",
            ));
        }
        for example in &concept.examples {
            if example.is_empty() {
                return Err(KnowledgeError::concept(
                    &concept.id,
                    "example must have text in at least one language",
                ));
            }
        }
    }
    Ok(())
}

pub fn check_concept_graph(
    concepts: &[crate::concept::Concept],
    rules: &[crate::rule::Rule],
) -> Result<(), KnowledgeError> {
    use std::collections::{BTreeMap, BTreeSet};
    let mut ids: BTreeSet<&str> = BTreeSet::new();
    for concept in concepts {
        if !ids.insert(concept.id.as_str()) {
            return Err(KnowledgeError::DuplicateConcept(concept.id.clone()));
        }
    }
    let rule_ids: BTreeSet<&str> = rules.iter().map(|rule| rule.id.as_str()).collect();
    for concept in concepts {
        for prerequisite in &concept.prerequisites {
            if !ids.contains(prerequisite.as_str()) {
                return Err(KnowledgeError::UnknownConcept(
                    prerequisite.clone(),
                    concept.id.clone(),
                ));
            }
        }
        for related in &concept.related {
            if !ids.contains(related.as_str()) {
                return Err(KnowledgeError::UnknownConcept(
                    related.clone(),
                    concept.id.clone(),
                ));
            }
        }
        for rule_id in &concept.rule_ids {
            if !rule_ids.contains(rule_id.as_str()) {
                return Err(KnowledgeError::concept(
                    &concept.id,
                    format!("references unknown rule '{rule_id}'"),
                ));
            }
        }
    }
    let by_id: BTreeMap<&str, &crate::concept::Concept> = concepts
        .iter()
        .map(|concept| (concept.id.as_str(), concept))
        .collect();
    #[derive(Clone, Copy, PartialEq)]
    enum Mark {
        Visiting,
        Done,
    }
    fn visit<'a>(
        id: &'a str,
        by_id: &BTreeMap<&'a str, &'a crate::concept::Concept>,
        marks: &mut BTreeMap<&'a str, Mark>,
        stack: &mut Vec<&'a str>,
    ) -> Result<(), KnowledgeError> {
        match marks.get(id) {
            Some(Mark::Done) => return Ok(()),
            Some(Mark::Visiting) => {
                let start = stack.iter().position(|item| *item == id).unwrap_or(0);
                let mut chain: Vec<&str> = stack[start..].to_vec();
                chain.push(id);
                return Err(KnowledgeError::ConceptCycle(chain.join(" -> ")));
            }
            None => {}
        }
        marks.insert(id, Mark::Visiting);
        stack.push(id);
        if let Some(concept) = by_id.get(id) {
            for prerequisite in &concept.prerequisites {
                if let Some(prereq) = by_id.get(prerequisite.as_str()) {
                    visit(prereq.id.as_str(), by_id, marks, stack)?;
                }
            }
        }
        stack.pop();
        marks.insert(id, Mark::Done);
        Ok(())
    }
    let mut marks: BTreeMap<&str, Mark> = BTreeMap::new();
    let mut stack: Vec<&str> = Vec::new();
    for concept in concepts {
        visit(concept.id.as_str(), &by_id, &mut marks, &mut stack)?;
    }
    Ok(())
}

pub fn validate_explanation_package(
    package: &crate::explanation::ExplanationPackage,
) -> Result<(), KnowledgeError> {
    let package_err = |message: String| KnowledgeError::package(package.package_id.clone(), message);
    if package.package_id.trim().is_empty() {
        return Err(KnowledgeError::package("", "package_id is required"));
    }
    let schema = package.schema_version.trim();
    if schema.is_empty() || !schema.starts_with("1.") {
        return Err(package_err(format!(
            "unsupported schema version '{}'",
            package.schema_version
        )));
    }
    if package.domain.trim().is_empty() {
        return Err(package_err("domain is required".into()));
    }
    if package.templates.is_empty() {
        return Err(package_err("package has no explanation templates".into()));
    }
    for template in &package.templates {
        validate_explanation_template(template)?;
    }
    Ok(())
}

pub fn validate_explanation_template(
    template: &crate::explanation::ExplanationTemplate,
) -> Result<(), KnowledgeError> {
    let key = template.key.clone();
    if key.trim().is_empty() {
        return Err(KnowledgeError::explanation("", "template key is required"));
    }
    if template.title.is_empty() {
        return Err(KnowledgeError::explanation(&key, "title is required"));
    }
    if template.short.is_empty() {
        return Err(KnowledgeError::explanation(
            &key,
            "short explanation is required",
        ));
    }
    if template.detailed.what.is_empty() && template.detailed.why.is_empty() {
        return Err(KnowledgeError::explanation(
            &key,
            "detailed explanation needs 'what' or 'why' text",
        ));
    }
    if template.deep.intro.is_empty() && template.deep.micro_steps.is_empty() {
        return Err(KnowledgeError::explanation(
            &key,
            "deep explanation needs an intro or micro-steps",
        ));
    }
    for step in &template.deep.micro_steps {
        if step.is_empty() {
            return Err(KnowledgeError::explanation(
                &key,
                "deep micro-step must have text in at least one language",
            ));
        }
    }
    for (angle, text) in &template.angles {
        if !crate::explanation::EXPLANATION_ANGLES.contains(&angle.as_str()) {
            return Err(KnowledgeError::explanation(
                &key,
                format!("unknown explanation angle '{angle}'"),
            ));
        }
        if text.is_empty() {
            return Err(KnowledgeError::explanation(
                &key,
                format!("angle '{angle}' must have text in at least one language"),
            ));
        }
    }
    Ok(())
}

pub fn validate_explanation_keys(
    templates: &[crate::explanation::ExplanationTemplate],
    rules: &[crate::rule::Rule],
    operations: &[OperationSpec],
) -> Result<(), KnowledgeError> {
    use std::collections::BTreeSet;
    let mut allowed: BTreeSet<String> = BTreeSet::new();
    for rule in rules {
        allowed.insert(rule.id.clone());
        allowed.insert(format!("rule.{}", rule.id));
        if !rule.explanation_key.trim().is_empty() {
            allowed.insert(rule.explanation_key.clone());
        }
    }
    for operation in operations {
        allowed.insert(operation.id.clone());
        allowed.insert(format!("math.symbolic.{}", operation.id));
    }
    for template in templates {
        if allowed.contains(&template.key) {
            continue;
        }
        let symbolic = template
            .key
            .rsplit_once(".symbolic.")
            .map(|(_, operation)| {
                operations
                    .iter()
                    .any(|spec| spec.id == operation)
            })
            .unwrap_or(false);
        if !symbolic {
            return Err(KnowledgeError::UnknownExplanation(template.key.clone()));
        }
    }
    Ok(())
}
