use std::sync::Arc;

use lumen_core::domain::DomainModule;
use lumen_core::limits::Limits;
use lumen_knowledge::KnowledgeSnapshot;

#[derive(Clone)]
pub struct SolverContext {
    pub domain: Arc<dyn DomainModule>,
    pub knowledge: KnowledgeSnapshot,
    pub limits: Limits,
}

impl SolverContext {
    pub fn new(domain: Arc<dyn DomainModule>, knowledge: KnowledgeSnapshot, limits: Limits) -> Self {
        Self {
            domain,
            knowledge,
            limits,
        }
    }
}
