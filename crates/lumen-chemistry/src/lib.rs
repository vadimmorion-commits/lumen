use lumen_core::domain::{DomainCheck, DomainModule, OperationSpec};
use lumen_core::error::LumenResult;
use lumen_core::limits::Limits;
use lumen_core::model::ProblemModel;
use lumen_core::trace::{CandidateSolution, EquationSolution, InequalitySolution};
use lumen_math::MathDomain;

#[derive(Clone, Copy, Debug, Default)]
pub struct ChemistryDomain;

impl ChemistryDomain {
    pub fn new() -> Self {
        Self
    }

    pub fn knowledge_roots() -> Vec<String> {
        vec!["knowledge/chemistry".to_string()]
    }

    pub fn concept_roots() -> Vec<String> {
        vec!["knowledge/concepts/chemistry".to_string()]
    }

    pub fn explanation_roots() -> Vec<String> {
        vec!["knowledge/chemistry/explanations".to_string()]
    }
}

impl DomainModule for ChemistryDomain {
    fn id(&self) -> &str {
        "chemistry"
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
    fn chemistry_domain_exposes_own_roots() {
        let domain = ChemistryDomain::new();
        assert_eq!(domain.id(), "chemistry");
        assert_eq!(domain.knowledge_paths(), vec!["knowledge/chemistry"]);
        assert_eq!(domain.concept_paths(), vec!["knowledge/concepts/chemistry"]);
        assert_eq!(domain.explanation_paths(), vec!["knowledge/chemistry/explanations"]);
        assert!(!domain.operations().is_empty());
    }
}
