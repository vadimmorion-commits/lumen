use std::fmt;

use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::Signed;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, Eq, Copy, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum IneqOp {
    #[serde(alias = "<")]
    Less,
    #[serde(alias = "<=", alias = "≤")]
    LessOrEqual,
    #[serde(alias = ">")]
    Greater,
    #[serde(alias = ">=", alias = "≥")]
    GreaterOrEqual,
    #[serde(alias = "!=", alias = "≠")]
    NotEqual,
}

pub const BUILTIN_FUNCTIONS: &[&str] = &[
    "sqrt", "cbrt", "root", "abs", "min", "max", "pow", "floor", "ceil", "round", "sin", "cos",
    "tan", "asin", "acos", "atan", "sind", "cosd", "tand", "asind", "acosd", "atand", "ln", "log",
    "log10", "exp", "sign", "fact",
];

pub fn is_builtin_function(name: &str) -> bool {
    BUILTIN_FUNCTIONS.iter().any(|candidate| *candidate == name)
}

impl IneqOp {
    pub fn symbol(&self) -> &'static str {
        match self {
            IneqOp::Less => "<",
            IneqOp::LessOrEqual => "<=",
            IneqOp::Greater => ">",
            IneqOp::GreaterOrEqual => ">=",
            IneqOp::NotEqual => "!=",
        }
    }

    pub fn flip(self) -> Self {
        match self {
            IneqOp::Less => IneqOp::Greater,
            IneqOp::LessOrEqual => IneqOp::GreaterOrEqual,
            IneqOp::Greater => IneqOp::Less,
            IneqOp::GreaterOrEqual => IneqOp::LessOrEqual,
            IneqOp::NotEqual => IneqOp::NotEqual,
        }
    }
}

impl fmt::Display for IneqOp {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.symbol())
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Expr {
    Number(BigRational),
    Symbol(String),
    Add(Vec<Expr>),
    Sub(Box<Expr>, Vec<Expr>),
    Mul(Vec<Expr>),
    Div(Box<Expr>, Box<Expr>),
    Pow(Box<Expr>, Box<Expr>),
    Neg(Box<Expr>),
    Sqrt(Box<Expr>),
    Root(Box<Expr>, u32),
    Abs(Box<Expr>),
    Min(Vec<Expr>),
    Max(Vec<Expr>),
    Func(String, Vec<Expr>),
}

impl Expr {
    pub fn num(value: impl Into<BigRational>) -> Self {
        Expr::Number(value.into())
    }

    pub fn symbol(name: impl Into<String>) -> Self {
        Expr::Symbol(name.into())
    }

    pub fn constant(name: &str) -> Self {
        Expr::Symbol(name.to_string())
    }

    pub fn add(terms: Vec<Expr>) -> Self {
        Expr::Add(terms)
    }

    pub fn mul(factors: Vec<Expr>) -> Self {
        Expr::Mul(factors)
    }

    pub fn div(left: Expr, right: Expr) -> Self {
        Expr::Div(Box::new(left), Box::new(right))
    }

    pub fn pow(left: Expr, right: Expr) -> Self {
        Expr::Pow(Box::new(left), Box::new(right))
    }

    pub fn sqrt(inner: Expr) -> Self {
        Expr::Sqrt(Box::new(inner))
    }

    pub fn node_count(&self) -> usize {
        match self {
            Expr::Number(_) | Expr::Symbol(_) => 1,
            Expr::Add(terms) | Expr::Mul(terms) | Expr::Min(terms) | Expr::Max(terms) => {
                1 + terms.iter().map(Expr::node_count).sum::<usize>()
            }
            Expr::Func(_, args) => 1 + args.iter().map(Expr::node_count).sum::<usize>(),
            Expr::Sub(left, terms) => {
                1 + left.node_count() + terms.iter().map(Expr::node_count).sum::<usize>()
            }
            Expr::Div(left, right) | Expr::Pow(left, right) => {
                1 + left.node_count() + right.node_count()
            }
            Expr::Neg(inner) | Expr::Sqrt(inner) | Expr::Abs(inner) => 1 + inner.node_count(),
            Expr::Root(inner, _) => 1 + inner.node_count(),
        }
    }

    pub fn symbols(&self) -> Vec<String> {
        let mut found = Vec::new();
        self.collect_symbols(&mut found);
        found.sort();
        found.dedup();
        found
    }

    fn collect_symbols(&self, out: &mut Vec<String>) {
        match self {
            Expr::Number(_) => {}
            Expr::Symbol(name) => out.push(name.clone()),
            Expr::Add(terms) | Expr::Mul(terms) | Expr::Min(terms) | Expr::Max(terms) => {
                for term in terms {
                    term.collect_symbols(out);
                }
            }
            Expr::Func(_, args) => {
                for arg in args {
                    arg.collect_symbols(out);
                }
            }
            Expr::Sub(left, terms) => {
                left.collect_symbols(out);
                for term in terms {
                    term.collect_symbols(out);
                }
            }
            Expr::Div(left, right) | Expr::Pow(left, right) => {
                left.collect_symbols(out);
                right.collect_symbols(out);
            }
            Expr::Neg(inner) | Expr::Sqrt(inner) | Expr::Abs(inner) => inner.collect_symbols(out),
            Expr::Root(inner, _) => inner.collect_symbols(out),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Precedence {
    Additive = 1,
    Multiplicative = 2,
    Unary = 3,
    Power = 4,
    Atom = 5,
}

fn precedence_of(expr: &Expr) -> Precedence {
    match expr {
        Expr::Number(value) => {
            if value.is_negative() {
                Precedence::Unary
            } else {
                Precedence::Atom
            }
        }
        Expr::Symbol(_) => Precedence::Atom,
        Expr::Add(_) | Expr::Sub(_, _) => Precedence::Additive,
        Expr::Mul(_) | Expr::Div(_, _) => Precedence::Multiplicative,
        Expr::Neg(_) => Precedence::Unary,
        Expr::Pow(_, _) => Precedence::Power,
        Expr::Sqrt(_)
        | Expr::Root(_, _)
        | Expr::Abs(_)
        | Expr::Min(_)
        | Expr::Max(_)
        | Expr::Func(_, _) => Precedence::Atom,
    }
}

fn needs_parens(expr: &Expr, context: Precedence, as_right: bool) -> bool {
    let precedence = precedence_of(expr);
    if precedence < context {
        return true;
    }
    if precedence == context && as_right {
        match context {
            Precedence::Additive | Precedence::Multiplicative => return true,
            _ => {}
        }
    }
    false
}

fn format_child(expr: &Expr, context: Precedence, as_right: bool) -> String {
    if needs_parens(expr, context, as_right) {
        format!("({expr})")
    } else {
        expr.to_string()
    }
}

fn join_children<'a, I>(items: I, separator: &str, context: Precedence) -> String
where
    I: Iterator<Item = &'a Expr>,
{
    let mut first = true;
    let mut parts = Vec::new();
    for item in items {
        let rendered = if first {
            format_child(item, context, false)
        } else {
            format_child(item, context, true)
        };
        first = false;
        parts.push(rendered);
    }
    parts.join(separator)
}

impl fmt::Display for Expr {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Expr::Number(value) => write!(f, "{}", format_rational(value)),
            Expr::Symbol(name) => write!(f, "{name}"),
            Expr::Add(terms) => {
                write!(
                    f,
                    "{}",
                    join_children(terms.iter(), " + ", Precedence::Additive)
                )
            }
            Expr::Sub(left, terms) => {
                let left_rendered = format_child(left, Precedence::Additive, false);
                let rest = terms
                    .iter()
                    .map(|term| format_child(term, Precedence::Additive, true))
                    .collect::<Vec<_>>()
                    .join(" - ");
                if rest.is_empty() {
                    write!(f, "{left_rendered}")
                } else {
                    write!(f, "{left_rendered} - {rest}")
                }
            }
            Expr::Mul(factors) => {
                let mut parts = Vec::new();
                for (index, factor) in factors.iter().enumerate() {
                    let needs = if index == 0 {
                        needs_parens(factor, Precedence::Multiplicative, false)
                    } else if matches!(factor, Expr::Div(_, _) | Expr::Add(_) | Expr::Sub(_, _)) {
                        true
                    } else {
                        needs_parens(factor, Precedence::Multiplicative, false)
                    };
                    if needs {
                        parts.push(format!("({factor})"));
                    } else {
                        parts.push(factor.to_string());
                    }
                }
                write!(f, "{}", parts.join("*"))
            }
            Expr::Div(left, right) => {
                let left_rendered = format_child(left, Precedence::Multiplicative, false);
                let right_rendered = match right.as_ref() {
                    Expr::Div(_, _) | Expr::Mul(_) | Expr::Add(_) | Expr::Sub(_, _) => {
                        format!("({right})")
                    }
                    _ => right.to_string(),
                };
                write!(f, "{left_rendered}/{right_rendered}")
            }
            Expr::Pow(left, right) => {
                let left_rendered = match left.as_ref() {
                    Expr::Pow(_, _) | Expr::Neg(_) | Expr::Add(_) | Expr::Sub(_, _)
                    | Expr::Mul(_) | Expr::Div(_, _) => format!("({left})"),
                    _ => left.to_string(),
                };
                let right_rendered = match right.as_ref() {
                    Expr::Add(_) | Expr::Sub(_, _) | Expr::Mul(_) | Expr::Div(_, _) => {
                        format!("({right})")
                    }
                    _ => right.to_string(),
                };
                write!(f, "{left_rendered}^{right_rendered}")
            }
            Expr::Neg(inner) => {
                let rendered = match inner.as_ref() {
                    Expr::Add(_) | Expr::Sub(_, _) | Expr::Mul(_) | Expr::Div(_, _) => {
                        format!("({inner})")
                    }
                    _ => inner.to_string(),
                };
                write!(f, "-{rendered}")
            }
            Expr::Sqrt(inner) => write!(f, "sqrt({inner})"),
            Expr::Root(inner, degree) => write!(f, "root({inner},{degree})"),
            Expr::Abs(inner) => write!(f, "abs({inner})"),
            Expr::Min(terms) => write!(
                f,
                "min({})",
                terms
                    .iter()
                    .map(ToString::to_string)
                    .collect::<Vec<_>>()
                    .join(",")
            ),
            Expr::Max(terms) => write!(
                f,
                "max({})",
                terms
                    .iter()
                    .map(ToString::to_string)
                    .collect::<Vec<_>>()
                    .join(",")
            ),
            Expr::Func(name, args) => write!(
                f,
                "{}({})",
                name,
                args.iter()
                    .map(ToString::to_string)
                    .collect::<Vec<_>>()
                    .join(",")
            ),
        }
    }
}

pub fn format_rational(value: &BigRational) -> String {
    if value.is_integer() {
        value.to_integer().to_string()
    } else {
        format!("({}/{})", value.numer(), value.denom())
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Equation {
    pub lhs: Expr,
    pub rhs: Expr,
}

impl Equation {
    pub fn new(lhs: Expr, rhs: Expr) -> Self {
        Self { lhs, rhs }
    }

    pub fn moved_to_left(&self) -> Expr {
        Expr::Sub(Box::new(self.lhs.clone()), vec![self.rhs.clone()])
    }

    pub fn to_expression(&self) -> String {
        format!("{} = {}", self.lhs, self.rhs)
    }

    pub fn symbols(&self) -> Vec<String> {
        let mut all = self.lhs.symbols();
        all.extend(self.rhs.symbols());
        all.sort();
        all.dedup();
        all
    }
}

impl fmt::Display for Equation {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} = {}", self.lhs, self.rhs)
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Inequality {
    pub lhs: Expr,
    pub op: IneqOp,
    pub rhs: Expr,
}

impl Inequality {
    pub fn new(lhs: Expr, op: IneqOp, rhs: Expr) -> Self {
        Self { lhs, op, rhs }
    }

    pub fn to_expression(&self) -> String {
        format!("{} {} {}", self.lhs, self.op, self.rhs)
    }

    pub fn symbols(&self) -> Vec<String> {
        let mut all = self.lhs.symbols();
        all.extend(self.rhs.symbols());
        all.sort();
        all.dedup();
        all
    }
}

impl fmt::Display for Inequality {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} {} {}", self.lhs, self.op, self.rhs)
    }
}

pub fn integer_expr(value: i64) -> Expr {
    Expr::Number(BigRational::from_integer(BigInt::from(value)))
}
