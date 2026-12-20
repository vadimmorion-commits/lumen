pub mod error;
pub mod poly;
pub mod solve;

pub use error::SymbolicError;
pub use poly::{Monomial, Polynomial, RationalFunction};
pub use solve::{
    format_interval_solution, isolate_variable, polynomial_is_zero_at, simplify_expression,
    simplify_str, solve_equation, solve_equation_with_limits, solve_inequality,
    solve_linear_system, Isolation,
};
