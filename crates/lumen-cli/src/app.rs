use std::collections::BTreeMap;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::Path;
use std::process::Command;
use std::sync::Arc;
use std::time::Duration;

use lumen_core::limits::Limits;
use lumen_core::trace::VerificationStatus;
use lumen_explain::{
    explain, explain_concept, explain_detail, explain_with_scaffold, normalize_language,
    tutorial_check_step, tutorial_hint, tutorial_solution, Depth, ExplainOptions,
    TutorialProposal,
};
use lumen_knowledge::KnowledgeSnapshot;
use serde_json::{json, Value as JsonValue};

use crate::golden::{golden_files, GoldenCase, GoldenFile};
use crate::{
    domain_for, domain_for_problem, load_domain_knowledge, solve_and_verify, status_label,
    SolveOutcome,
};

pub const DEFAULT_PORT: u16 = 4317;
const PORT_ATTEMPTS: u16 = 20;
const MAX_HEADER_BYTES: usize = 64 * 1024;
const MAX_BODY_BYTES: usize = 256 * 1024;

const INDEX_HTML: &str = include_str!("../../../ui/index.html");
const STYLES_CSS: &str = include_str!("../../../ui/styles.css");
const APP_JS: &str = include_str!("../../../ui/app.js");
const FAVICON_SVG: &str = include_str!("../../../ui/favicon.svg");

const TOPIC_ORDER: [&str; 4] = [
    "arithmetic",
    "algebra",
    "geometry_planimetry",
    "geometry_stereometry",
];

pub struct AppState {
    knowledge: KnowledgeSnapshot,
    examples: Vec<GoldenCase>,
    bootstrap: JsonValue,
}

impl AppState {
    pub fn load(root: &Path) -> Result<Self, String> {
        let domain = domain_for("mathematics")
            .ok_or_else(|| "mathematics domain is not available".to_string())?;
        let knowledge = load_domain_knowledge(root, domain.as_ref())
            .map_err(|error| format!("cannot load mathematics knowledge: {error}"))?;
        let mut examples = Vec::new();
        for path in golden_files(root)? {
            let text = std::fs::read_to_string(&path)
                .map_err(|error| format!("cannot read {}: {error}", path.display()))?;
            let golden: GoldenFile = serde_json::from_str(&text)
                .map_err(|error| format!("cannot parse {}: {error}", path.display()))?;
            examples.extend(golden.cases);
        }
        let bootstrap = build_bootstrap(&knowledge, &examples);
        Ok(Self {
            knowledge,
            examples,
            bootstrap,
        })
    }

    fn example(&self, id: &str) -> Option<&GoldenCase> {
        self.examples.iter().find(|case| case.id == id)
    }
}

fn topic_root(topic: &str) -> &str {
    topic.split('.').next().unwrap_or(topic)
}

fn topic_label(topic: &str) -> JsonValue {
    match topic {
        "arithmetic" => json!({"ru": "Арифметика", "uk": "Арифметика", "en": "Arithmetic"}),
        "algebra" => json!({"ru": "Алгебра", "uk": "Алгебра", "en": "Algebra"}),
        "geometry_planimetry" => {
            json!({"ru": "Планиметрия", "uk": "Планіметрія", "en": "Plane geometry"})
        }
        "geometry_stereometry" => {
            json!({"ru": "Стереометрия", "uk": "Стереометрія", "en": "Solid geometry"})
        }
        other => json!({"ru": other, "uk": other, "en": other}),
    }
}

fn build_bootstrap(knowledge: &KnowledgeSnapshot, examples: &[GoldenCase]) -> JsonValue {
    let mut topic_counts: BTreeMap<String, usize> = BTreeMap::new();
    for case in examples {
        *topic_counts
            .entry(topic_root(&case.model.topic).to_string())
            .or_insert(0) += 1;
    }
    let mut topics: Vec<JsonValue> = TOPIC_ORDER
        .iter()
        .filter_map(|id| {
            topic_counts.get(*id).map(|count| {
                json!({"id": id, "label": topic_label(id), "count": count})
            })
        })
        .collect();
    for (id, count) in &topic_counts {
        if !TOPIC_ORDER.contains(&id.as_str()) {
            topics.push(json!({"id": id, "label": topic_label(id), "count": count}));
        }
    }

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
        },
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
    })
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

fn solve_case(state: &AppState, case: &GoldenCase) -> Result<SolveOutcome, String> {
    let domain = domain_for_problem(&case.model)
        .ok_or_else(|| format!("unsupported domain '{}'", case.model.domain))?;
    solve_and_verify(&case.model, &state.knowledge, domain, Limits::default())
}

fn api_solve(state: &AppState, request: &JsonValue) -> Result<JsonValue, ApiError> {
    let case = resolve_example(state, request)?;
    match solve_case(state, case) {
        Ok(outcome) => Ok(json!({
            "example_id": case.id,
            "problem_id": case.model.problem_id,
            "domain": case.model.domain,
            "verification_status": status_label(outcome.report.status),
            "candidate": outcome.candidate,
            "verification": outcome.report,
        })),
        Err(error) => Ok(json!({
            "example_id": case.id,
            "problem_id": case.model.problem_id,
            "domain": case.model.domain,
            "verification_status": "not_solved",
            "solver_error": error,
        })),
    }
}

fn api_explain(state: &AppState, request: &JsonValue) -> Result<JsonValue, ApiError> {
    let options = ExplainOptions::new(request_language(request), request_depth(request));
    if let Some(concept_id) = request.get("concept").and_then(JsonValue::as_str) {
        return match explain_concept(concept_id, &state.knowledge, &options) {
            Some(explanation) => Ok(json!({"kind": "concept", "payload": explanation})),
            None => Err(ApiError::not_found(format!("unknown concept '{concept_id}'"))),
        };
    }
    let case = resolve_example(state, request)?;
    let outcome = match solve_case(state, case) {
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
            &case.model,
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
                &case.model,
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
            &case.model,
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
        &case.model,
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
    let case = resolve_example(state, request)?;
    let language = request_language(request);
    let action = request
        .get("action")
        .and_then(JsonValue::as_str)
        .unwrap_or("hint");
    let options = ExplainOptions::new(language, Depth::Detailed);
    let outcome = match solve_case(state, case) {
        Ok(outcome) => outcome,
        Err(error) => return Ok(json!({"kind": "not_solved", "message": error})),
    };
    if outcome.report.status == VerificationStatus::NotSolved {
        let explanation = explain(
            &case.model,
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
                &case.model,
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
                &case.model,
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
                &case.model,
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
        ("GET", "/favicon.svg") => ApiResponse::ok(
            "image/svg+xml; charset=utf-8",
            FAVICON_SVG.as_bytes().to_vec(),
        ),
        ("GET", "/api/bootstrap") => ApiResponse::json(&state.bootstrap),
        ("POST", "/api/solve") | ("POST", "/api/explain") | ("POST", "/api/tutorial") => {
            let request = match parse_body(body) {
                Ok(request) => request,
                Err(error) => return ApiResponse::error(error.status, &error.message),
            };
            let result = match path {
                "/api/solve" => api_solve(state, &request),
                "/api/explain" => api_explain(state, &request),
                _ => api_tutorial(state, &request),
            };
            match result {
                Ok(value) => ApiResponse::json(&value),
                Err(error) => ApiResponse::error(error.status, &error.message),
            }
        }
        (_, "/api/bootstrap" | "/api/solve" | "/api/explain" | "/api/tutorial") => {
            ApiResponse::error(405, "method not allowed")
        }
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

fn bind_listener(port: Option<u16>) -> Result<TcpListener, String> {
    match port {
        Some(port) => TcpListener::bind(("127.0.0.1", port))
            .map_err(|error| format!("cannot listen on 127.0.0.1:{port}: {error}")),
        None => {
            for offset in 0..PORT_ATTEMPTS {
                let candidate = DEFAULT_PORT.saturating_add(offset);
                if let Ok(listener) = TcpListener::bind(("127.0.0.1", candidate)) {
                    return Ok(listener);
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

fn open_in_browser(url: &str) -> Result<(), String> {
    let result = if cfg!(target_os = "windows") {
        Command::new("cmd").args(["/C", "start", "", url]).spawn()
    } else if cfg!(target_os = "macos") {
        Command::new("open").arg(url).spawn()
    } else {
        Command::new("xdg-open").arg(url).spawn()
    };
    result
        .map(|_| ())
        .map_err(|error| format!("cannot open a browser automatically: {error}"))
}

pub fn run(root: &Path, port: Option<u16>, open_browser: bool) -> Result<(), String> {
    let state = Arc::new(AppState::load(root)?);
    let listener = bind_listener(port)?;
    let address = listener
        .local_addr()
        .map_err(|error| format!("cannot read the listening address: {error}"))?;
    let url = format!("http://127.0.0.1:{}/", address.port());
    println!("LUMEN app: {url}");
    println!("Press Ctrl+C to stop.");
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
}
