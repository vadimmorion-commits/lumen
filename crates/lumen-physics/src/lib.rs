use lumen_core::domain::{DomainCheck, DomainModule, OperationSpec};
use lumen_core::error::LumenResult;
use lumen_core::limits::Limits;
use lumen_core::model::ProblemModel;
use lumen_core::trace::{CandidateSolution, EquationSolution, InequalitySolution};
use lumen_math::MathDomain;

#[derive(Clone, Copy, Debug, Default)]
pub struct PhysicsDomain;

impl PhysicsDomain {
    pub fn new() -> Self {
        Self
    }

    pub fn knowledge_roots() -> Vec<String> {
        vec!["knowledge/physics".to_string()]
    }

    pub fn concept_roots() -> Vec<String> {
        vec!["knowledge/concepts/physics".to_string()]
    }

    pub fn explanation_roots() -> Vec<String> {
        vec!["knowledge/physics/explanations".to_string()]
    }
}

impl DomainModule for PhysicsDomain {
    fn id(&self) -> &str {
        "physics"
    }

    fn operations(&self) -> Vec<OperationSpec> {
        MathDomain::new().operations()
    }

    fn knowledge_paths(&self) -> Vec<String> {
        Self::knowledge_roots()
    }

    fn concept_paths(&self) -> Vec<String> {
        Self::concept_roots()
    }

    fn explanation_paths(&self) -> Vec<String> {
        Self::explanation_roots()
    }

    fn solve_equation(
        &self,
        equation: &str,
        unknown: &str,
        limits: &Limits,
    ) -> LumenResult<EquationSolution> {
        MathDomain::new().solve_equation(equation, unknown, limits)
    }

    fn solve_system(
        &self,
        equations: &[String],
        unknowns: &[String],
        limits: &Limits,
    ) -> LumenResult<EquationSolution> {
        MathDomain::new().solve_system(equations, unknowns, limits)
    }

    fn solve_inequality(
        &self,
        inequality: &str,
        unknown: &str,
        limits: &Limits,
    ) -> LumenResult<InequalitySolution> {
        MathDomain::new().solve_inequality(inequality, unknown, limits)
    }

    fn validate_solution(
        &self,
        problem: &ProblemModel,
        candidate: &CandidateSolution,
        limits: &Limits,
    ) -> Vec<DomainCheck> {
        MathDomain::new().validate_solution(problem, candidate, limits)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn physics_domain_exposes_own_roots() {
        let domain = PhysicsDomain::new();
        assert_eq!(domain.id(), "physics");
        assert_eq!(domain.knowledge_paths(), vec!["knowledge/physics"]);
        assert_eq!(domain.concept_paths(), vec!["knowledge/concepts/physics"]);
        assert_eq!(domain.explanation_paths(), vec!["knowledge/physics/explanations"]);
        assert!(!domain.operations().is_empty());
    }
}
