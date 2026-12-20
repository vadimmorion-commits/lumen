pub mod ast;
pub mod checker;
pub mod error;
pub mod eval;
pub mod lexer;
pub mod parser;

pub use ast::{is_builtin_function, Equation, Expr, IneqOp, Inequality, BUILTIN_FUNCTIONS};
pub use checker::{check_equation, check_expression, check_inequality, DimEnv, DimError};
pub use error::ExprError;
pub use eval::{
    compare_values, eval_equation_exact, eval_equation_float, eval_expression_exact,
    eval_expression_float, eval_inequality_exact, eval_inequality_float, ComparisonResult,
    EvalEnv, EvalValue,
};
pub use lexer::tokenize;
pub use parser::{
    parse_equation, parse_equation_with_limit, parse_expression, parse_expression_with_limit,
    parse_inequality, parse_inequality_with_limit, DEFAULT_MAX_AST_NODES,
};
