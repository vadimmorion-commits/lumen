use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Limits {
    pub max_time_ms: u64,
    pub max_states: usize,
    pub max_depth: usize,
    pub max_ast_nodes: usize,
    pub max_branches: usize,
    pub max_memory_bytes: usize,
    pub float_abs_tol: f64,
    pub float_rel_tol: f64,
}

impl Default for Limits {
    fn default() -> Self {
        Self {
            max_time_ms: 5_000,
            max_states: 10_000,
            max_depth: 50,
            max_ast_nodes: 2_048,
            max_branches: 64,
            max_memory_bytes: 64 * 1024 * 1024,
            float_abs_tol: 1e-9,
            float_rel_tol: 1e-9,
        }
    }
}

impl Limits {
    pub fn with_max_states(mut self, max_states: usize) -> Self {
        self.max_states = max_states;
        self
    }

    pub fn with_max_depth(mut self, max_depth: usize) -> Self {
        self.max_depth = max_depth;
        self
    }

    pub fn with_max_ast_nodes(mut self, max_ast_nodes: usize) -> Self {
        self.max_ast_nodes = max_ast_nodes;
        self
    }

    pub fn with_max_time_ms(mut self, max_time_ms: u64) -> Self {
        self.max_time_ms = max_time_ms;
        self
    }

    pub fn validate(&self) -> Result<(), String> {
        if self.max_states == 0 {
            return Err("max_states must be positive".into());
        }
        if self.max_depth == 0 {
            return Err("max_depth must be positive".into());
        }
        if self.max_ast_nodes == 0 {
            return Err("max_ast_nodes must be positive".into());
        }
        if !(self.float_abs_tol >= 0.0) || !self.float_abs_tol.is_finite() {
            return Err("float_abs_tol must be finite and non-negative".into());
        }
        if !(self.float_rel_tol >= 0.0) || !self.float_rel_tol.is_finite() {
            return Err("float_rel_tol must be finite and non-negative".into());
        }
        Ok(())
    }
}
