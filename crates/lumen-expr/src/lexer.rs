use num_rational::BigRational;

use lumen_core::parse_rational;

use crate::error::ExprError;

#[derive(Clone, Debug, PartialEq)]
pub enum Token {
    Number(BigRational),
    Ident(String),
    Plus,
    Minus,
    Star,
    Slash,
    Caret,
    LParen,
    RParen,
    Comma,
    Eq,
    EqEq,
    Ne,
    Lt,
    Le,
    Gt,
    Ge,
    End,
}

pub fn tokenize(input: &str) -> Result<Vec<Token>, ExprError> {
    let chars: Vec<char> = input.chars().collect();
    let mut tokens = Vec::new();
    let mut index = 0;
    while index < chars.len() {
        let ch = chars[index];
        if ch.is_whitespace() {
            index += 1;
            continue;
        }
        match ch {
            '+' => {
                tokens.push(Token::Plus);
                index += 1;
            }
            '-' => {
                tokens.push(Token::Minus);
                index += 1;
            }
            '*' => {
                if index + 1 < chars.len() && chars[index + 1] == '*' {
                    tokens.push(Token::Caret);
                    index += 2;
                } else {
                    tokens.push(Token::Star);
                    index += 1;
                }
            }
            '/' => {
                tokens.push(Token::Slash);
                index += 1;
            }
            '^' => {
                tokens.push(Token::Caret);
                index += 1;
            }
            '(' => {
                tokens.push(Token::LParen);
                index += 1;
            }
            ')' => {
                tokens.push(Token::RParen);
                index += 1;
            }
            ',' => {
                tokens.push(Token::Comma);
                index += 1;
            }
            '=' => {
                if index + 1 < chars.len() && chars[index + 1] == '=' {
                    tokens.push(Token::EqEq);
                    index += 2;
                } else {
                    tokens.push(Token::Eq);
                    index += 1;
                }
            }
            '!' => {
                if index + 1 < chars.len() && chars[index + 1] == '=' {
                    tokens.push(Token::Ne);
                    index += 2;
                } else {
                    return Err(ExprError::parse(format!(
                        "unexpected '!' at position {index}"
                    )));
                }
            }
            '<' => {
                if index + 1 < chars.len() && chars[index + 1] == '=' {
                    tokens.push(Token::Le);
                    index += 2;
                } else {
                    tokens.push(Token::Lt);
                    index += 1;
                }
            }
            '>' => {
                if index + 1 < chars.len() && chars[index + 1] == '=' {
                    tokens.push(Token::Ge);
                    index += 2;
                } else {
                    tokens.push(Token::Gt);
                    index += 1;
                }
            }
            '0'..='9' | '.' => {
                let start = index;
                if ch == '.' && !(index + 1 < chars.len() && chars[index + 1].is_ascii_digit()) {
                    return Err(ExprError::parse(format!(
                        "unexpected '.' at position {index}"
                    )));
                }
                while index < chars.len() && chars[index].is_ascii_digit() {
                    index += 1;
                }
                if index < chars.len() && chars[index] == '.' {
                    index += 1;
                    while index < chars.len() && chars[index].is_ascii_digit() {
                        index += 1;
                    }
                }
                if index < chars.len() && (chars[index] == 'e' || chars[index] == 'E') {
                    let mut probe = index + 1;
                    if probe < chars.len() && (chars[probe] == '+' || chars[probe] == '-') {
                        probe += 1;
                    }
                    let digits_start = probe;
                    while probe < chars.len() && chars[probe].is_ascii_digit() {
                        probe += 1;
                    }
                    if probe > digits_start {
                        index = probe;
                    }
                }
                let text: String = chars[start..index].iter().collect();
                let number = parse_rational(&text)
                    .ok_or_else(|| ExprError::parse(format!("invalid number '{text}'")))?;
                tokens.push(Token::Number(number));
            }
            _ if ch.is_alphabetic() || ch == '_' => {
                let start = index;
                while index < chars.len()
                    && (chars[index].is_alphanumeric() || chars[index] == '_')
                {
                    index += 1;
                }
                let text: String = chars[start..index].iter().collect();
                tokens.push(Token::Ident(text));
            }
            _ => {
                return Err(ExprError::parse(format!(
                    "unexpected character '{ch}' at position {index}"
                )))
            }
        }
    }
    tokens.push(Token::End);
    Ok(tokens)
}
