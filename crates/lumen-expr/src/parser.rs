use std::str::FromStr;

use crate::ast::{
    is_builtin_function, Equation, Expr, IneqOp, Inequality, BUILTIN_FUNCTIONS,
};
use crate::error::ExprError;
use crate::lexer::{tokenize, Token};

pub const DEFAULT_MAX_AST_NODES: usize = 2048;

#[derive(Clone, Debug, PartialEq, Eq)]
enum TopLevel {
    Expression(Expr),
    Equation(Equation),
    Inequality(Inequality),
}

pub fn parse_expression(input: &str) -> Result<Expr, ExprError> {
    parse_expression_with_limit(input, DEFAULT_MAX_AST_NODES)
}

pub fn parse_expression_with_limit(input: &str, max_nodes: usize) -> Result<Expr, ExprError> {
    let parsed = parse_top(input, max_nodes)?;
    match parsed {
        TopLevel::Expression(expr) => Ok(expr),
        TopLevel::Equation(_) => Err(ExprError::parse(
            "expected an expression, found an equation",
        )),
        TopLevel::Inequality(_) => Err(ExprError::parse(
            "expected an expression, found an inequality",
        )),
    }
}

pub fn parse_equation(input: &str) -> Result<Equation, ExprError> {
    parse_equation_with_limit(input, DEFAULT_MAX_AST_NODES)
}

pub fn parse_equation_with_limit(input: &str, max_nodes: usize) -> Result<Equation, ExprError> {
    let parsed = parse_top(input, max_nodes)?;
    match parsed {
        TopLevel::Equation(equation) => Ok(equation),
        _ => Err(ExprError::parse("expected an equation with '='")),
    }
}

pub fn parse_inequality(input: &str) -> Result<Inequality, ExprError> {
    parse_inequality_with_limit(input, DEFAULT_MAX_AST_NODES)
}

pub fn parse_inequality_with_limit(input: &str, max_nodes: usize) -> Result<Inequality, ExprError> {
    let parsed = parse_top(input, max_nodes)?;
    match parsed {
        TopLevel::Inequality(inequality) => Ok(inequality),
        _ => Err(ExprError::parse(
            "expected an inequality with <, <=, >, >= or !=",
        )),
    }
}

fn parse_top(input: &str, max_nodes: usize) -> Result<TopLevel, ExprError> {
    if max_nodes == 0 {
        return Err(ExprError::AstTooLarge { limit: 0, found: 1 });
    }
    if input.len() > max_nodes.saturating_mul(128).max(4096) {
        return Err(ExprError::AstTooLarge {
            limit: max_nodes,
            found: input.len(),
        });
    }
    let tokens = tokenize(input)?;
    let mut parser = Parser {
        tokens,
        pos: 0,
        max_nodes,
    };
    let top = parser.parse_top_level()?;
    let count = match &top {
        TopLevel::Expression(expr) => expr.node_count(),
        TopLevel::Equation(equation) => 1 + equation.lhs.node_count() + equation.rhs.node_count(),
        TopLevel::Inequality(inequality) => {
            1 + inequality.lhs.node_count() + inequality.rhs.node_count()
        }
    };
    if count > max_nodes {
        return Err(ExprError::AstTooLarge {
            limit: max_nodes,
            found: count,
        });
    }
    Ok(top)
}

struct Parser {
    tokens: Vec<Token>,
    pos: usize,
    max_nodes: usize,
}

impl Parser {
    fn peek(&self) -> &Token {
        self.tokens.get(self.pos).unwrap_or(&Token::End)
    }

    fn next(&mut self) -> Token {
        let token = self.peek().clone();
        if self.pos < self.tokens.len() {
            self.pos += 1;
        }
        token
    }

    fn expect(&mut self, expected: &Token, label: &str) -> Result<(), ExprError> {
        if self.peek() == expected {
            self.next();
            Ok(())
        } else {
            Err(ExprError::parse(format!(
                "expected {label}, found {:?}",
                self.peek()
            )))
        }
    }

    fn parse_top_level(&mut self) -> Result<TopLevel, ExprError> {
        let left = self.parse_additive()?;
        let top = match self.peek() {
            Token::Eq | Token::EqEq => {
                self.next();
                let right = self.parse_additive()?;
                TopLevel::Equation(Equation::new(left, right))
            }
            Token::Ne => {
                self.next();
                let right = self.parse_additive()?;
                TopLevel::Inequality(Inequality::new(left, IneqOp::NotEqual, right))
            }
            Token::Lt | Token::Le | Token::Gt | Token::Ge => {
                let op = match self.next() {
                    Token::Lt => IneqOp::Less,
                    Token::Le => IneqOp::LessOrEqual,
                    Token::Gt => IneqOp::Greater,
                    Token::Ge => IneqOp::GreaterOrEqual,
                    _ => unreachable!(),
                };
                let right = self.parse_additive()?;
                TopLevel::Inequality(Inequality::new(left, op, right))
            }
            Token::End => TopLevel::Expression(left),
            other => {
                return Err(ExprError::parse(format!(
                    "unexpected token {other:?} at end of expression"
                )))
            }
        };
        if !matches!(self.peek(), Token::End) {
            return Err(ExprError::parse(format!(
                "unexpected token {:?} after expression",
                self.peek()
            )));
        }
        Ok(top)
    }

    fn parse_additive(&mut self) -> Result<Expr, ExprError> {
        let first = self.parse_multiplicative()?;
        let mut plus_terms = Vec::new();
        let mut minus_terms = Vec::new();
        loop {
            match self.peek() {
                Token::Plus => {
                    self.next();
                    plus_terms.push(self.parse_multiplicative()?);
                }
                Token::Minus => {
                    self.next();
                    minus_terms.push(self.parse_multiplicative()?);
                }
                _ => break,
            }
        }
        if plus_terms.is_empty() && minus_terms.is_empty() {
            return Ok(first);
        }
        let left = if plus_terms.is_empty() {
            first
        } else {
            let mut terms = vec![first];
            terms.extend(plus_terms);
            Expr::Add(terms)
        };
        if minus_terms.is_empty() {
            Ok(left)
        } else {
            Ok(Expr::Sub(Box::new(left), minus_terms))
        }
    }

    fn starts_primary(token: &Token) -> bool {
        matches!(token, Token::Number(_) | Token::Ident(_) | Token::LParen)
    }

    fn parse_multiplicative(&mut self) -> Result<Expr, ExprError> {
        let mut current = self.parse_unary()?;
        loop {
            match self.peek() {
                Token::Star => {
                    self.next();
                    let rhs = self.parse_unary()?;
                    current = combine_product(current, rhs);
                }
                Token::Slash => {
                    self.next();
                    let rhs = self.parse_unary()?;
                    current = Expr::Div(Box::new(current), Box::new(rhs));
                }
                token if Self::starts_primary(token) => {
                    let rhs = self.parse_unary()?;
                    current = combine_product(current, rhs);
                }
                _ => break,
            }
        }
        Ok(current)
    }

    fn parse_unary(&mut self) -> Result<Expr, ExprError> {
        match self.peek() {
            Token::Minus => {
                self.next();
                let inner = self.parse_unary()?;
                Ok(Expr::Neg(Box::new(inner)))
            }
            Token::Plus => {
                self.next();
                self.parse_unary()
            }
            _ => self.parse_power(),
        }
    }

    fn parse_power(&mut self) -> Result<Expr, ExprError> {
        let base = self.parse_primary()?;
        if matches!(self.peek(), Token::Caret) {
            self.next();
            let exponent = self.parse_unary()?;
            Ok(Expr::Pow(Box::new(base), Box::new(exponent)))
        } else {
            Ok(base)
        }
    }

    fn parse_primary(&mut self) -> Result<Expr, ExprError> {
        match self.next() {
            Token::Number(value) => Ok(Expr::Number(value)),
            Token::Ident(name) => {
                if matches!(self.peek(), Token::LParen) {
                    if !is_builtin_function(&name) {
                        return Err(ExprError::UnknownFunction(name));
                    }
                    self.next();
                    let mut args = Vec::new();
                    if matches!(self.peek(), Token::RParen) {
                        self.next();
                    } else {
                        loop {
                            args.push(self.parse_additive()?);
                            match self.peek() {
                                Token::Comma => {
                                    self.next();
                                }
                                Token::RParen => {
                                    self.next();
                                    break;
                                }
                                other => {
                                    return Err(ExprError::parse(format!(
                                        "expected ',' or ')' in call to {name}, found {other:?}"
                                    )))
                                }
                            }
                        }
                    }
                    self.build_call(name, args)
                } else {
                    Ok(Expr::Symbol(name))
                }
            }
            Token::LParen => {
                let inner = self.parse_additive()?;
                self.expect(&Token::RParen, "')'")?;
                Ok(inner)
            }
            other => Err(ExprError::parse(format!(
                "unexpected token {other:?}, expected a value"
            ))),
        }
    }

    fn build_call(&self, name: String, mut args: Vec<Expr>) -> Result<Expr, ExprError> {
        match name.as_str() {
            "sqrt" => {
                expect_arity(&name, 1, 1, args.len())?;
                Ok(Expr::Sqrt(Box::new(args.remove(0))))
            }
            "cbrt" => {
                expect_arity(&name, 1, 1, args.len())?;
                Ok(Expr::Root(Box::new(args.remove(0)), 3))
            }
            "root" => {
                expect_arity(&name, 2, 2, args.len())?;
                let inner = args.remove(0);
                let degree_expr = args.remove(0);
                let degree = constant_positive_integer(&degree_expr).ok_or_else(|| {
                    ExprError::parse("root() degree must be a positive integer literal")
                })?;
                Ok(Expr::Root(Box::new(inner), degree))
            }
            "abs" => {
                expect_arity(&name, 1, 1, args.len())?;
                Ok(Expr::Abs(Box::new(args.remove(0))))
            }
            "min" => {
                if args.len() < 2 {
                    return Err(ExprError::InvalidArity {
                        name,
                        expected: "at least 2".into(),
                        got: args.len(),
                    });
                }
                Ok(Expr::Min(args))
            }
            "max" => {
                if args.len() < 2 {
                    return Err(ExprError::InvalidArity {
                        name,
                        expected: "at least 2".into(),
                        got: args.len(),
                    });
                }
                Ok(Expr::Max(args))
            }
            "pow" => {
                expect_arity(&name, 2, 2, args.len())?;
                let base = args.remove(0);
                let exponent = args.remove(0);
                Ok(Expr::Pow(Box::new(base), Box::new(exponent)))
            }
            "floor" | "ceil" | "round" | "sin" | "cos" | "tan" | "asin" | "acos" | "atan"
            | "sind" | "cosd" | "tand" | "asind" | "acosd" | "atand" | "ln" | "log10" | "exp"
            | "sign" | "fact" => {
                expect_arity(&name, 1, 1, args.len())?;
                Ok(Expr::Func(name, args))
            }
            "log" => {
                expect_arity(&name, 1, 2, args.len())?;
                Ok(Expr::Func(name, args))
            }
            _ => Err(ExprError::UnknownFunction(name)),
        }
    }
}

fn expect_arity(name: &str, min: usize, max: usize, got: usize) -> Result<(), ExprError> {
    if got < min || got > max {
        Err(ExprError::InvalidArity {
            name: name.to_string(),
            expected: if min == max {
                min.to_string()
            } else {
                format!("{min}..={max}")
            },
            got,
        })
    } else {
        Ok(())
    }
}

fn combine_product(current: Expr, rhs: Expr) -> Expr {
    match current {
        Expr::Mul(mut factors) => {
            factors.push(rhs);
            Expr::Mul(factors)
        }
        other => Expr::Mul(vec![other, rhs]),
    }
}

fn constant_positive_integer(expr: &Expr) -> Option<u32> {
    match expr {
        Expr::Number(value) if value.is_integer() => {
            use num_traits::ToPrimitive;
            value
                .to_integer()
                .to_u32()
                .filter(|degree| *degree > 0)
        }
        _ => None,
    }
}

impl FromStr for Expr {
    type Err = ExprError;

    fn from_str(input: &str) -> Result<Self, Self::Err> {
        parse_expression(input)
    }
}

pub fn builtin_functions() -> &'static [&'static str] {
    BUILTIN_FUNCTIONS
}
