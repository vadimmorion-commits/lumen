import goldenArithmetic from '../data/golden_arithmetic.json';
import goldenAlgebra from '../data/golden_algebra.json';
import goldenPlanimetry from '../data/golden_geometry_planimetry.json';
import goldenStereometry from '../data/golden_geometry_stereometry.json';

import rulesArithmetic from '../data/rules_arithmetic.json';
import rulesAlgebra from '../data/rules_algebra.json';
import rulesPlanimetry from '../data/rules_geometry_planimetry.json';
import rulesStereometry from '../data/rules_geometry_stereometry.json';

import conceptsArithAlg from '../data/concepts_arithmetic_algebra.json';
import conceptsGeometry from '../data/concepts_geometry.json';

import expArithmetic from '../data/exp_arithmetic.json';
import expAlgebra from '../data/exp_algebra.json';
import expPlanimetry from '../data/exp_geometry_planimetry.json';
import expStereometry from '../data/exp_geometry_stereometry.json';
import expSymbolic from '../data/exp_symbolic_operations.json';

import type {
  ConceptSpec,
  ExplanationTemplate,
  GoldenCase,
  RuleSpec,
  TopicId,
} from '../types/lumen';

import { PHYSICS_CHEMISTRY_CASES } from './physicsChemistry';

export const GOLDEN_CASES: GoldenCase[] = [
  ...(goldenArithmetic.cases as GoldenCase[]),
  ...(goldenAlgebra.cases as GoldenCase[]),
  ...(goldenPlanimetry.cases as GoldenCase[]),
  ...(goldenStereometry.cases as GoldenCase[]),
  ...PHYSICS_CHEMISTRY_CASES,
];

export const RULES: RuleSpec[] = [
  ...(rulesArithmetic.rules as RuleSpec[]),
  ...(rulesAlgebra.rules as RuleSpec[]),
  ...(rulesPlanimetry.rules as RuleSpec[]),
  ...(rulesStereometry.rules as RuleSpec[]),
];

export const CONCEPTS: ConceptSpec[] = [
  ...(conceptsArithAlg.concepts as ConceptSpec[]),
  ...(conceptsGeometry.concepts as ConceptSpec[]),
];

export const EXPLANATION_TEMPLATES: ExplanationTemplate[] = [
  ...(expArithmetic.templates as unknown as ExplanationTemplate[]),
  ...(expAlgebra.templates as unknown as ExplanationTemplate[]),
  ...(expPlanimetry.templates as unknown as ExplanationTemplate[]),
  ...(expStereometry.templates as unknown as ExplanationTemplate[]),
  ...(expSymbolic.templates as unknown as ExplanationTemplate[]),
];

export const RULES_BY_ID = new Map<string, RuleSpec>(RULES.map((r) => [r.id, r]));
export const CONCEPTS_BY_ID = new Map<string, ConceptSpec>(CONCEPTS.map((c) => [c.id, c]));
export const CASES_BY_ID = new Map<string, GoldenCase>(GOLDEN_CASES.map((c) => [c.id, c]));
export const TEMPLATES_BY_KEY = new Map<string, ExplanationTemplate>(
  EXPLANATION_TEMPLATES.map((tpl) => [tpl.key, tpl])
);

export const TOPICS: TopicId[] = [
  'arithmetic',
  'algebra',
  'geometry_planimetry',
  'geometry_stereometry',
  'physics',
  'chemistry',
];

export function getConceptsForRule(ruleId: string | null): string[] {
  if (!ruleId) return [];
  return CONCEPTS.filter((c) => c.rule_ids.includes(ruleId)).map((c) => c.id);
}

export function getCasesForConcept(concept: ConceptSpec): GoldenCase[] {
  if (!concept.rule_ids.length) return [];
  return GOLDEN_CASES.filter((c) =>
    (c.required_rule_ids || []).some((rid) => concept.rule_ids.includes(rid))
  );
}
