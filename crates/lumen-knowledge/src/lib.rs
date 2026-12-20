pub mod concept;
pub mod error;
pub mod explanation;
pub mod loader;
pub mod package;
pub mod rule;
pub mod validate;

pub use concept::{Concept, ConceptPackage, LocalizedText, DEFAULT_LANGUAGE, LANGUAGES};
pub use error::KnowledgeError;
pub use explanation::{
    DeepExplanation, DetailedExplanation, ExplanationPackage, ExplanationTemplate,
    EXPLANATION_ANGLES,
};
pub use loader::{
    load_concept_package, load_concepts_dir, load_explanation_package, load_explanations_dir,
    load_knowledge_dir, load_package,
};
pub use package::{
    content_checksum, snapshot_checksum, KnowledgeSnapshot, PackageMeta, RulePackage,
};
pub use rule::{DimensionedSymbol, GoldenExample, Rule};
pub use validate::{
    check_concept_graph, check_depends_on_graph, run_golden_example, validate_concept_package,
    validate_explanation_keys, validate_explanation_package, validate_explanation_template,
    validate_package, validate_rule,
};
