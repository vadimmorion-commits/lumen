export type Lang = 'ru' | 'uk' | 'en';
export type Theme =
  | 'parchment'
  | 'study'
  | 'blueprint'
  | 'slate'
  | 'botanical'
  | 'chalkboard';
export type DesignStyle = 'notebook' | 'drafting' | 'editorial';
export type Depth = 'short' | 'detailed' | 'deep';
export type TopicId =
  | 'arithmetic'
  | 'algebra'
  | 'geometry_planimetry'
  | 'geometry_stereometry'
  | 'physics'
  | 'chemistry';

export type VerificationStatus =
  | 'verified'
  | 'partially_verified'
  | 'verification_incomplete'
  | 'failed'
  | 'not_solved';

export type VerificationLevel = 'A' | 'B' | 'C' | 'D';

export type LocalizedText = {
  ru: string;
  uk: string;
  en: string;
};

export interface KnownFact {
  symbol: string;
  value: number;
  unit?: string;
}

export interface UnknownSpec {
  symbol: string;
  expected_dimension?: string;
}

export interface ProblemModel {
  problem_id: string;
  domain: string;
  topic: TopicId;
  level: string;
  language: string;
  knowns: KnownFact[];
  unknowns: UnknownSpec[];
  equations?: string[];
  inequalities?: string[];
  requested_outputs: string[];
}

export interface IntervalResult {
  lower: string | null;
  lower_inclusive: boolean;
  upper: string | null;
  upper_inclusive: boolean;
}

export interface GoldenCase {
  id: string;
  description: string;
  model: ProblemModel;
  expected_status: VerificationStatus;
  expected_answers?: Array<Record<string, string>>;
  expected_intervals?: IntervalResult[];
  expected_failure_reason?: string;
  required_rule_ids?: string[];
  required_step_operations?: string[];
  expected_min_steps?: number;
  expected_max_steps?: number;
  required_levels?: VerificationLevel[];
}

export interface RuleInputOutput {
  symbol: string;
  type: string;
  description?: string;
}

export interface RuleSpec {
  id: string;
  version: number;
  domain: string;
  topic: TopicId;
  level: string[];
  kind: string;
  name: string;
  description: string;
  inputs: RuleInputOutput[];
  outputs: RuleInputOutput[];
  expression: string;
  preconditions?: string[];
  constraints?: string[];
  inverse_forms?: string[];
  verification?: string[];
  explanation_key: string;
  status: string;
  source?: string;
}

export interface ConceptSpec {
  id: string;
  domain: string;
  topic: TopicId;
  title: LocalizedText;
  definition: LocalizedText;
  examples: LocalizedText[];
  prerequisites: string[];
  related: string[];
  rule_ids: string[];
}

export interface ExplanationTemplate {
  key: string;
  domain: string;
  topic: string;
  title: LocalizedText;
  short: LocalizedText;
  detailed: {
    what: LocalizedText;
    why: LocalizedText;
    formula?: string;
    substitution?: string;
    result?: LocalizedText;
    conditions?: LocalizedText;
  };
  deep?: {
    intro?: LocalizedText;
    micro_steps?: LocalizedText[];
  };
}

export interface StepTrace {
  step_id: number;
  rule_id: string | null;
  operation?: string;
  explanation_key: string;
  title: LocalizedText;
  short: LocalizedText;
  what: LocalizedText;
  why: LocalizedText;
  formula: string;
  substitution: string;
  result_text: LocalizedText;
  result_symbol?: string;
  result_value?: string;
  conditions?: LocalizedText;
  micro_steps: LocalizedText[];
  deep_intro?: LocalizedText;
  concept_ids: string[];
  verification_status: 'passed' | 'warning' | 'failed';
  visual_elements: string[];
  depends_on: number[];
}

export interface VerificationCheck {
  id: string;
  level: VerificationLevel;
  label: LocalizedText;
  passed: boolean;
  detail: LocalizedText;
}

export interface VerificationReport {
  status: VerificationStatus;
  passed_count: number;
  total_count: number;
  levels_passed: VerificationLevel[];
  checks: VerificationCheck[];
  failure_reason?: string;
}

/* ===== LUMEN_03 visualization.v1.json contract ===== */
export type FigureKind =
  | 'geometry_plane'
  | 'solid_3d'
  | 'function_graph'
  | 'number_line'
  | 'solution_map'
  | 'concept_map'
  // Reserved wave-2 contracts (physics & chemistry)
  | 'force_diagram'
  | 'circuit'
  | 'optics_ray'
  | 'molecule'
  | 'reaction_scheme'
  | 'stoich_table';

export type ElementRole = 'given' | 'target' | 'aux' | 'derived' | 'error' | 'grid';

export interface PlanePoint {
  x: number;
  y: number;
}

export type PlaneElement =
  | {
      id: string;
      type: 'polygon';
      points: PlanePoint[];
      fill?: boolean;
      roles?: ElementRole[];
    }
  | {
      id: string;
      type: 'segment';
      a: PlanePoint;
      b: PlanePoint;
      label?: string;
      labelOffset?: PlanePoint;
      roles?: ElementRole[];
      dashed?: boolean;
      arrowEnd?: boolean;
    }
  | {
      id: string;
      type: 'point';
      p: PlanePoint;
      label?: string;
      labelOffset?: PlanePoint;
      roles?: ElementRole[];
      hollow?: boolean;
    }
  | {
      id: string;
      type: 'circle';
      c: PlanePoint;
      r: number;
      fill?: boolean;
      roles?: ElementRole[];
      dashed?: boolean;
    }
  | {
      id: string;
      type: 'right_angle';
      vertex: PlanePoint;
      dirA: PlanePoint;
      dirB: PlanePoint;
      size?: number;
      roles?: ElementRole[];
    }
  | {
      id: string;
      type: 'angle_arc';
      vertex: PlanePoint;
      startAngle: number; // degrees, math coords (CCW from +x)
      endAngle: number;
      radius?: number;
      label?: string;
      double?: boolean;
      roles?: ElementRole[];
    }
  | {
      id: string;
      type: 'ticks';
      a: PlanePoint;
      b: PlanePoint;
      count: 1 | 2 | 3;
      roles?: ElementRole[];
    }
  | {
      id: string;
      type: 'axis';
      xMin: number;
      xMax: number;
      yMin: number;
      yMax: number;
    }
  | {
      id: string;
      type: 'text';
      p: PlanePoint;
      text: string;
      roles?: ElementRole[];
      anchor?: 'start' | 'middle' | 'end';
      size?: 'sm' | 'md';
    };

export interface SolidPoint3D {
  x: number;
  y: number;
  z: number;
}

export interface SolidEdge {
  id: string;
  a: number;
  b: number;
  hidden?: boolean;
  label?: string;
  roles?: ElementRole[];
}

export interface SolidFace {
  indices: number[];
  shade?: number;
}

export interface Solid3DSpec {
  shape: 'cube' | 'parallelepiped' | 'cylinder' | 'cone' | 'sphere';
  params: Record<string, number>;
  vertices?: SolidPoint3D[];
  edges?: SolidEdge[];
  faces?: SolidFace[];
  labels?: Array<{ id: string; pos: SolidPoint3D; text: string; roles?: ElementRole[] }>;
  step_links?: Record<number, string[]>;
  dimension_note?: string;
}

export interface GraphCurve {
  id: string;
  fn: (x: number) => number;
  label?: string;
  roles?: ElementRole[];
  dashed?: boolean;
}

export interface GraphMarker {
  id: string;
  x: number;
  y: number;
  label: string;
  roles?: ElementRole[];
  hollow?: boolean;
  dropToX?: boolean;
  dropToY?: boolean;
}

export interface FunctionGraphSpec {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  curves: GraphCurve[];
  markers: GraphMarker[];
  verticalLines?: Array<{ id: string; x: number; label?: string; dashed?: boolean; roles?: ElementRole[] }>;
  shadedRegion?: {
    id: string;
    xFrom: number;
    xTo: number;
    fn: (x: number) => number;
    roles?: ElementRole[];
  };
  step_links?: Record<number, string[]>;
}

export interface NumberLineInterval {
  id: string;
  from: number | null;
  fromInclusive: boolean;
  to: number | null;
  toInclusive: boolean;
  label?: string;
  roles?: ElementRole[];
}

export interface NumberLineSpec {
  min: number;
  max: number;
  step: number;
  variable: string;
  points: Array<{
    id: string;
    value: number;
    label: string;
    inclusive: boolean;
    roles?: ElementRole[];
  }>;
  intervals: NumberLineInterval[];
  signRegions?: Array<{ from: number | null; to: number | null; sign: '+' | '−' }>;
  expressionLabel?: string;
  step_links?: Record<number, string[]>;
}

/* ===== Wave-2 Physics & Chemistry specs ===== */
export interface ForceVector {
  id: string;
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  label: string;
  roles?: ElementRole[];
  dashed?: boolean;
}

export interface ForceDiagramSpec {
  mode: 'incline' | 'resultant';
  viewBox: [number, number, number, number];
  angleDeg?: number;
  bodyRect?: { x: number; y: number; w: number; h: number; rotateDeg?: number; label?: string };
  vectors: ForceVector[];
  auxLines?: Array<{ id: string; x1: number; y1: number; x2: number; y2: number; label?: string; dashed?: boolean }>;
  angleLabel?: { cx: number; cy: number; deg: number; text: string };
}

export interface CircuitComponent {
  id: string;
  type: 'battery' | 'resistor' | 'ammeter' | 'voltmeter' | 'node';
  x: number;
  y: number;
  label?: string;
  sublabel?: string;
  horizontal?: boolean;
  roles?: ElementRole[];
}

export interface CircuitSpec {
  mode: 'ohm' | 'parallel';
  wires: Array<{ id: string; d: string; roles?: ElementRole[]; dashed?: boolean }>;
  components: CircuitComponent[];
  currentArrows?: Array<{ id: string; x: number; y: number; dir: 'right' | 'left' | 'up' | 'down'; label?: string }>;
}

export interface OpticsRaySpec {
  mode: 'lens' | 'snell';
  focalPx?: number;
  objectDistPx?: number;
  objectHeightPx?: number;
  imageDistPx?: number | null;
  imageHeightPx?: number | null;
  angleInDeg?: number;
  angleOutDeg?: number | null;
  n1?: number;
  n2?: number;
  totalInternalReflection?: boolean;
  rays: Array<{ id: string; points: Array<[number, number]>; label?: string; dashed?: boolean; roles?: ElementRole[]; arrowMid?: boolean }>;
  labels: Array<{ id: string; x: number; y: number; text: string; roles?: ElementRole[]; anchor?: 'start' | 'middle' | 'end' }>;
}

export interface MoleculeAtom {
  id: string;
  element: string;
  x: number;
  y: number;
  charge?: string;
  radius?: number;
  roles?: ElementRole[];
  lonePairs?: Array<number>; // degrees
}

export interface MoleculeBond {
  id: string;
  from: string;
  to: string;
  order: 1 | 2 | 3;
  stereo?: 'solid' | 'wedge' | 'dash';
  label?: string;
  roles?: ElementRole[];
}

export interface MoleculeSpec {
  formula: string;
  geometryLabel?: string;
  angleArc?: {
    id: string;
    vertexId: string;
    aId: string;
    bId: string;
    label: string;
    radius?: number;
  };
  atoms: MoleculeAtom[];
  bonds: MoleculeBond[];
  dipoleLabel?: string;
}

export interface ReactionSideItem {
  id: string;
  coeff: number;
  formula: string;
  label?: string;
  roles?: ElementRole[];
  miniAtoms: Array<{ el: string; count: number }>;
}

export interface ReactionSchemeSpec {
  equation: string;
  reactants: ReactionSideItem[];
  products: ReactionSideItem[];
  atomBalance: Array<{
    element: string;
    left: number;
    right: number;
    balanced: boolean;
  }>;
  conditionLabel?: string;
  transferNote?: string;
}

export interface StoichBarRow {
  id: string;
  formula: string;
  initial: number;
  used: number;
  final: number;
  unit: string;
  isLimiting?: boolean;
  isProduct?: boolean;
  roles?: ElementRole[];
}

export interface StoichTableSpec {
  equation: string;
  rows: StoichBarRow[];
  limitingFormula: string;
  productFormula: string;
  maxVal: number;
}

export interface FigureSpec {
  kind: FigureKind;
  title: LocalizedText;
  alt: LocalizedText;
  viewBox?: [number, number, number, number];
  elements?: PlaneElement[];
  auxIds?: string[];
  step_links?: Record<number, string[]>;
  solid?: Solid3DSpec;
  graph?: FunctionGraphSpec;
  numberLine?: NumberLineSpec;
  forceDiagram?: ForceDiagramSpec;
  circuit?: CircuitSpec;
  optics?: OpticsRaySpec;
  molecule?: MoleculeSpec;
  reaction?: ReactionSchemeSpec;
  stoich?: StoichTableSpec;
}

export interface SolutionResult {
  caseId: string;
  title: LocalizedText;
  model: ProblemModel;
  status: VerificationStatus;
  answers: Array<Record<string, string>>;
  intervals: IntervalResult[];
  intervalText?: string;
  answerText: LocalizedText;
  steps: StepTrace[];
  verification: VerificationReport;
  figure: FigureSpec | null;
  prereqConceptIds: string[];
  relatedConceptIds: string[];
  editableParams: Array<{
    symbol: string;
    value: number;
    min: number;
    max: number;
    step: number;
    label: LocalizedText;
  }>;
}
