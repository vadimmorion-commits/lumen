use std::collections::{BTreeMap, BTreeSet};

const GREEK_NAMES: &[&str] = &[
    "alpha", "beta", "gamma", "eta", "lambda", "mu", "nu", "pi", "rho", "Phi",
];

/// Technical rule symbols mapped to readable display forms.
/// `(symbol, text form, math/AST form)`; an empty math form means "same as text".
const SYMBOL_DISPLAY: &[(&str, &str, &str)] = &[
    // Greek names
    ("alpha", "α", ""),
    ("beta", "β", ""),
    ("gamma", "γ", ""),
    ("eta", "η", ""),
    ("lambda", "λ", ""),
    ("mu", "μ", ""),
    ("nu", "ν", ""),
    ("pi", "π", ""),
    ("rho", "ρ", ""),
    ("Phi", "Φ", ""),
    // mathematics / algebra
    ("sum", "S", ""),
    ("product", "P", ""),
    ("price", "p", ""),
    ("count", "n", ""),
    ("total", "C", ""),
    ("a_1", "a₁", "a_1"),
    ("a_n", "aₙ", "a_n"),
    ("S_n", "Sₙ", "S_n"),
    ("x_v", "xᵥ", "x_v"),
    // mathematics / arithmetic
    ("whole", "N", ""),
    ("fraction", "f", ""),
    ("part", "A", ""),
    ("percent", "P", ""),
    ("base", "B", ""),
    ("mean", "m", ""),
    ("value", "x", ""),
    ("square", "y", ""),
    ("radicand", "x", ""),
    ("root", "y", ""),
    ("cube", "x", ""),
    ("cube_root", "y", ""),
    // mathematics / fractions
    ("a_num", "a", ""),
    ("a_den", "b", ""),
    ("b_num", "c", ""),
    ("b_den", "d", ""),
    ("diff", "R", ""),
    ("quotient", "Q", ""),
    ("num", "m", ""),
    ("den", "d", ""),
    // mathematics / geometry_planimetry
    ("x_1", "x₁", "x_1"),
    ("x_2", "x₂", "x_2"),
    ("x_m", "xₘ", "x_m"),
    ("y_1", "y₁", "y_1"),
    ("y_2", "y₂", "y_2"),
    ("y_m", "yₘ", "y_m"),
    ("length", "L", ""),
    ("opposite", "a", ""),
    ("adjacent", "b", ""),
    ("hypotenuse", "c", ""),
    ("sin_a", "sin α", ""),
    ("cos_a", "cos α", ""),
    ("tan_a", "tan α", ""),
    // mathematics / geometry_stereometry
    ("S_side", "Sₛ", "S_s"),
    // mathematics / percent
    ("share", "s", ""),
    ("markup", "m", ""),
    ("increased", "B′", ""),
    ("discount", "d", ""),
    ("reduced", "p′", ""),
    ("initial", "x₀", "x_0"),
    ("final", "x₁", "x_1"),
    ("change", "Δx", ""),
    // mathematics / powers_roots
    ("sum_sq", "S", ""),
    ("diff_sq", "D", ""),
    ("root_prod", "R", ""),
    ("root_quot", "Q", ""),
    // mathematics / sequences
    ("b_next", "bₙ₊₁", ""),
    ("b_current", "bₙ", ""),
    ("next_term", "bₙ₊₁", ""),
    ("term", "bₙ", ""),
    ("ratio", "q", ""),
    ("first", "b₁", "b_1"),
    ("third", "b₃", "b_3"),
    ("mid", "b₂", "b_2"),
    ("b_1", "b₁", "b_1"),
    ("b_n", "bₙ", "b_n"),
    // mathematics / trigonometry
    ("sin_alpha", "sin α", ""),
    ("cos_alpha", "cos α", ""),
    // mathematics / word_problems
    ("speed", "v", ""),
    ("time", "t", ""),
    ("distance", "s", ""),
    ("gap", "s", ""),
    ("v_fast", "v₁", "v_fast"),
    ("v_slow", "v₂", "v_slow"),
    ("work", "A", ""),
    ("rate", "p", ""),
    ("rate1", "p₁", ""),
    ("rate2", "p₂", ""),
    ("v_avg", "v̄", ""),
    ("s_total", "S", ""),
    ("t_total", "T", ""),
    ("solute", "m₁", "m_1"),
    ("solution", "m₂", "m_2"),
    ("conc", "ω", ""),
    ("mass1", "m₁", "m_1"),
    ("mass2", "m₂", "m_2"),
    ("conc1", "ω₁", ""),
    ("conc2", "ω₂", ""),
    // physics / electricity, fluids
    ("R_par", "R", ""),
    ("F_A", "Fₐ", ""),
    // physics / particles, quantum, relativity, work_energy
    ("dm", "Δm", ""),
    ("q_e", "e", ""),
    ("T_half", "T½", ""),
    ("E_k", "Eₖ", "E_k"),
    ("E_p", "Eₚ", "E_p"),
    ("nu_min", "νₘᵢₙ", ""),
    ("Delta_t0", "Δt₀", ""),
    ("Delta_t", "Δt", ""),
    ("A_useful", "A₁", ""),
    ("A_total", "A₂", ""),
    // chemistry / classes, mole, organic, solutions, thermochemistry
    ("A_r", "Aᵣ", "A_r"),
    ("m_substance", "m", ""),
    ("m_elem", "mₑ", "m_e"),
    ("m_solute", "m₁", "m_1"),
    ("m_solution", "m₂", "m_2"),
    ("N_A", "Nₐ", "N_A"),
    ("V_m", "Vₘ", "V_m"),
    ("Q_m", "Qₘ", "Q_m"),
    ("n_fuel", "n", ""),
    ("n_O2", "n(O₂)", ""),
];

fn lookup(symbol: &str) -> Option<(&'static str, &'static str)> {
    SYMBOL_DISPLAY
        .iter()
        .find(|(name, _, _)| *name == symbol)
        .map(|(_, text, math)| (*text, *math))
}

fn subscript_digits(digits: &str) -> String {
    digits
        .chars()
        .map(|ch| match ch {
            '0' => '₀',
            '1' => '₁',
            '2' => '₂',
            '3' => '₃',
            '4' => '₄',
            '5' => '₅',
            '6' => '₆',
            '7' => '₇',
            '8' => '₈',
            '9' => '₉',
            other => other,
        })
        .collect()
}

/// Splits `R1` / `N0` into base letters and trailing digits.
fn indexed_name(symbol: &str) -> Option<(&str, &str)> {
    let split = symbol.find(|ch: char| ch.is_ascii_digit())?;
    if split == 0 || !symbol[..split].chars().all(|ch| ch.is_ascii_alphabetic()) {
        return None;
    }
    let (name, digits) = symbol.split_at(split);
    if digits.chars().all(|ch| ch.is_ascii_digit()) {
        Some((name, digits))
    } else {
        None
    }
}

pub fn is_technical(symbol: &str) -> bool {
    symbol.contains('_')
        || symbol.chars().any(|ch| ch.is_ascii_digit() || ch.is_ascii_uppercase())
        || GREEK_NAMES.contains(&symbol)
        || symbol == "dm"
}

pub fn display_text(symbol: &str) -> String {
    if let Some((text, _)) = lookup(symbol) {
        return text.to_string();
    }
    if let Some((name, digits)) = indexed_name(symbol) {
        return format!("{name}{}", subscript_digits(digits));
    }
    symbol.to_string()
}

pub fn display_math(symbol: &str) -> String {
    if let Some((text, math)) = lookup(symbol) {
        return if math.is_empty() {
            text.to_string()
        } else {
            math.to_string()
        };
    }
    symbol.to_string()
}

fn is_word_byte(byte: u8) -> bool {
    byte.is_ascii_alphanumeric() || byte == b'_'
}

/// Replaces rule symbols in free text: `(symbol -> replacement)` pairs,
/// longest symbols first, matching on identifier boundaries.
fn replace_symbols(text: &str, keys: &[(&str, String)]) -> String {
    if keys.is_empty() || text.is_empty() {
        return text.to_string();
    }
    let bytes = text.as_bytes();
    let mut out = String::with_capacity(text.len());
    let mut i = 0usize;
    while i < bytes.len() {
        if is_word_byte(bytes[i])
            && (i == 0 || !is_word_byte(bytes[i - 1]) || bytes[i - 1].is_ascii_digit())
        {
            let mut matched = false;
            for (symbol, display) in keys {
                if bytes[i..].starts_with(symbol.as_bytes()) {
                    let end = i + symbol.len();
                    if end >= bytes.len() || !is_word_byte(bytes[end]) {
                        out.push_str(display);
                        i = end;
                        matched = true;
                        break;
                    }
                }
            }
            if matched {
                continue;
            }
        }
        let ch = text[i..].chars().next().unwrap_or('\0');
        out.push(ch);
        i += ch.len_utf8();
    }
    out
}

fn build_keys<F: Fn(&str) -> String>(
    symbols: &BTreeSet<String>,
    filter: &dyn Fn(&str) -> bool,
    display: F,
) -> Vec<(String, String)> {
    let mut map: BTreeMap<String, String> = BTreeMap::new();
    for (symbol, _, _) in SYMBOL_DISPLAY {
        if filter(symbol) {
            let shown = display(symbol);
            if shown != *symbol {
                map.insert(symbol.to_string(), shown);
            }
        }
    }
    for symbol in symbols {
        if filter(symbol) {
            let shown = display(symbol);
            if shown != symbol.as_str() {
                map.insert(symbol.clone(), shown);
            }
        }
    }
    let mut keys: Vec<(String, String)> = map.into_iter().collect();
    keys.sort_by(|left, right| {
        right
            .0
            .len()
            .cmp(&left.0.len())
            .then_with(|| left.0.cmp(&right.0))
    });
    keys
}

fn polish_relations(text: &str) -> String {
    text.replace(" != ", " ≠ ")
        .replace(" <= ", " ≤ ")
        .replace(" >= ", " ≥ ")
}

fn polish_operators(text: &str) -> String {
    polish_relations(text)
        .replace(" * ", " · ")
        .replace(" - ", " − ")
}

/// Display strings for prose fields (title, short, what, why, micro steps, angles).
/// English prose is only rewritten for unambiguous technical symbols, because
/// word-like symbols (`sum`, `part`, `time`, ...) collide with ordinary English words;
/// inside formula fragments of English prose they are still rewritten.
pub fn prettify_prose(text: &str, language: &str, symbols: &BTreeSet<String>) -> String {
    if text.is_empty() || symbols.is_empty() {
        return text.to_string();
    }
    if language == "en" {
        let technical = build_keys(symbols, &is_technical, display_text);
        let technical_borrowed: Vec<(&str, String)> = technical
            .iter()
            .map(|(symbol, shown)| (symbol.as_str(), shown.clone()))
            .collect();
        let words = build_keys(symbols, &|symbol| !is_technical(symbol), display_text);
        let word_borrowed: Vec<(&str, String)> = words
            .iter()
            .map(|(symbol, shown)| (symbol.as_str(), shown.clone()))
            .collect();
        let with_technical = replace_symbols(text, &technical_borrowed);
        return polish_relations(&replace_symbols_in_formula_context(
            &with_technical,
            &word_borrowed,
        ));
    }
    let keys = build_keys(symbols, &|_| true, display_text);
    let borrowed: Vec<(&str, String)> = keys
        .iter()
        .map(|(symbol, shown)| (symbol.as_str(), shown.clone()))
        .collect();
    polish_relations(&replace_symbols(text, &borrowed))
}

fn formula_operator(ch: char) -> bool {
    matches!(
        ch,
        '=' | '+' | '-' | '−' | '*' | '·' | '/' | '^' | '(' | ')' | '<' | '>' | '≤' | '≥'
    )
}

/// English prose keeps word-like symbols that read as ordinary words (`sum`, `time`, ...);
/// inside formula fragments (`sum = a / b`, `price · count`) they are still rewritten.
fn replace_symbols_in_formula_context(text: &str, keys: &[(&str, String)]) -> String {
    if keys.is_empty() || text.is_empty() {
        return text.to_string();
    }
    let bytes = text.as_bytes();
    let mut out = String::with_capacity(text.len());
    let mut i = 0;
    while i < bytes.len() {
        let left_ok = i == 0 || !is_word_byte(bytes[i - 1]) || bytes[i - 1].is_ascii_digit();
        if is_word_byte(bytes[i]) && left_ok {
            let mut matched = false;
            for (symbol, shown) in keys {
                let symbol_bytes = symbol.as_bytes();
                let end = i + symbol_bytes.len();
                if end <= bytes.len()
                    && &bytes[i..end] == symbol_bytes
                    && (end == bytes.len() || !is_word_byte(bytes[end]))
                {
                    let left = text[..i].chars().rev().find(|ch| !ch.is_whitespace());
                    let right = text[end..].chars().find(|ch| !ch.is_whitespace());
                    let in_formula = left.map(formula_operator).unwrap_or(false)
                        || right.map(formula_operator).unwrap_or(false);
                    if in_formula {
                        out.push_str(shown);
                        i = end;
                        matched = true;
                        break;
                    }
                }
            }
            if matched {
                continue;
            }
        }
        let ch = text[i..].chars().next().unwrap_or('\u{FFFD}');
        out.push(ch);
        i += ch.len_utf8();
    }
    out
}

/// Display string for the "formula" field, which the UI renders with a math layout.
/// Pure-ASCII results keep subscript notation (`a_1`) that the math renderer typesets;
/// anything with Greek letters or other non-ASCII characters is shown as plain text.
pub fn prettify_formula(text: &str, symbols: &BTreeSet<String>) -> String {
    if text.is_empty() || symbols.is_empty() {
        return text.to_string();
    }
    let math_keys = build_keys(symbols, &|_| true, display_math);
    let borrowed: Vec<(&str, String)> = math_keys
        .iter()
        .map(|(symbol, shown)| (symbol.as_str(), shown.clone()))
        .collect();
    let math_version = replace_symbols(text, &borrowed);
    if math_version.is_ascii() {
        return math_version;
    }
    let text_keys = build_keys(symbols, &|_| true, display_text);
    let borrowed: Vec<(&str, String)> = text_keys
        .iter()
        .map(|(symbol, shown)| (symbol.as_str(), shown.clone()))
        .collect();
    polish_operators(&replace_symbols(text, &borrowed))
}

/// Prettify concept texts: only technical symbols and Greek names from the whole table,
/// so ordinary English words are never touched.
pub fn prettify_concept(text: &str) -> String {
    if text.is_empty() {
        return text.to_string();
    }
    let keys: Vec<(&str, String)> = SYMBOL_DISPLAY
        .iter()
        .filter(|(symbol, _, _)| is_technical(symbol))
        .map(|(symbol, text_form, _)| (*symbol, text_form.to_string()))
        .collect();
    let mut sorted = keys;
    sorted.sort_by(|left, right| {
        right
            .0
            .len()
            .cmp(&left.0.len())
            .then_with(|| left.0.cmp(right.0))
    });
    polish_operators(&replace_symbols(text, &sorted))
}

/// Text display pairs for the UI (`/api/bootstrap` → `symbol_display`).
pub fn symbol_display_pairs() -> Vec<(String, String)> {
    SYMBOL_DISPLAY
        .iter()
        .map(|(symbol, text, _)| (symbol.to_string(), text.to_string()))
        .collect()
}
