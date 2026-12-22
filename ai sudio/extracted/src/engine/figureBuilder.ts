import type {
  FigureKind,
  FigureSpec,
  LocalizedText,
  PlaneElement,
  ProblemModel,
  Solid3DSpec,
} from '../types/lumen';
import { getExtraCaseFigureKind } from './physicsChemistry';

const fmt = (n: number): string => {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
  return Number(n.toFixed(2)).toString();
};

const kv = (model: ProblemModel): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const k of model.knowns) out[k.symbol] = k.value;
  return out;
};

const loc = (ru: string, uk: string, en: string): LocalizedText => ({ ru, uk, en });

export function getCaseFigureKind(caseId: string): FigureKind | null {
  if (caseId.startsWith('plan.')) return 'geometry_plane';
  if (caseId.startsWith('ster.')) return 'solid_3d';
  if (caseId === 'alg.linear_inequality' || caseId === 'alg.quadratic_inequality') {
    return 'number_line';
  }
  if (
    [
      'alg.linear_root',
      'alg.quadratic_root_sum',
      'alg.quadratic_root_product',
      'alg.direct_proportion',
      'alg.linear_cost',
      'alg.linear_equation',
      'alg.quadratic_equation',
      'alg.fractional_equation',
      'alg.linear_system',
      'alg.contradiction',
      'alg.no_real_roots',
      'alg.quadratic_function_value',
      'alg.quadratic_vertex_x',
      'alg.quadratic_discriminant',
    ].includes(caseId)
  ) {
    return 'function_graph';
  }
  if (
    [
      'arith.fraction_of_whole',
      'arith.percent_of_number',
      'arith.proportion',
      'arith.average_two',
      'arith.square',
      'arith.square_root',
      'alg.arithmetic_progression_term',
      'alg.arithmetic_progression_sum',
    ].includes(caseId)
  ) {
    return 'geometry_plane';
  }
  if (caseId === 'arith.unsolved_no_applicable_rule') {
    return 'solution_map';
  }
  return getExtraCaseFigureKind(caseId);
}

/** Build a mathematically accurate cube/parallelepiped solid spec centered at origin */
function buildBoxSolid(
  a: number,
  b: number,
  c: number,
  isCube: boolean,
  labelPrefix?: string
): Solid3DSpec {
  const maxDim = Math.max(a, b, c, 1);
  const sx = (a / maxDim) * 2.2;
  const sy = (c / maxDim) * 2.2; // height
  const sz = (b / maxDim) * 2.2; // depth
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const vertices = [
    { x: -hx, y: -hy, z: -hz }, // 0 back-bottom-left
    { x: hx, y: -hy, z: -hz }, // 1 back-bottom-right
    { x: hx, y: -hy, z: hz }, // 2 front-bottom-right
    { x: -hx, y: -hy, z: hz }, // 3 front-bottom-left
    { x: -hx, y: hy, z: -hz }, // 4 back-top-left
    { x: hx, y: hy, z: -hz }, // 5 back-top-right
    { x: hx, y: hy, z: hz }, // 6 front-top-right
    { x: -hx, y: hy, z: hz }, // 7 front-top-left
  ];
  const edges = [
    { id: 'e_ab', a: 3, b: 2, label: `a = ${fmt(a)}`, roles: ['given' as const] },
    { id: 'e_bc', a: 2, b: 1, label: isCube ? undefined : `b = ${fmt(b)}`, roles: ['given' as const] },
    { id: 'e_cd', a: 1, b: 0, roles: ['given' as const] },
    { id: 'e_da', a: 0, b: 3, roles: ['given' as const] },
    { id: 'e_top1', a: 7, b: 6, roles: ['derived' as const] },
    { id: 'e_top2', a: 6, b: 5, roles: ['derived' as const] },
    { id: 'e_top3', a: 5, b: 4, roles: ['derived' as const] },
    { id: 'e_top4', a: 4, b: 7, roles: ['derived' as const] },
    { id: 'e_v1', a: 3, b: 7, label: isCube ? undefined : `c = ${fmt(c)}`, roles: ['given' as const] },
    { id: 'e_v2', a: 2, b: 6, roles: ['given' as const] },
    { id: 'e_v3', a: 1, b: 5, roles: ['given' as const] },
    { id: 'e_v4', a: 0, b: 4, roles: ['aux' as const] },
  ];
  const faces = [
    { indices: [3, 2, 6, 7], shade: 0.08 }, // front
    { indices: [2, 1, 5, 6], shade: 0.14 }, // right
    { indices: [7, 6, 5, 4], shade: 0.04 }, // top
    { indices: [0, 3, 7, 4], shade: 0.12 }, // left
    { indices: [0, 1, 5, 4], shade: 0.18 }, // back
    { indices: [0, 1, 2, 3], shade: 0.22 }, // bottom
  ];
  return {
    shape: isCube ? 'cube' : 'parallelepiped',
    params: isCube ? { a } : { a, b, c },
    vertices,
    edges,
    faces,
    dimension_note: labelPrefix,
    step_links: {
      1: isCube
        ? ['e_ab', 'e_bc', 'e_v1', 'e_top1', 'e_top2', 'e_top3', 'e_top4', 'e_v2', 'e_v3']
        : ['e_ab', 'e_bc', 'e_v1'],
    },
  };
}

export function buildFigureForCase(
  caseId: string,
  model: ProblemModel,
  computed: Record<string, string | number>
): FigureSpec | null {
  const k = kv(model);

  /* ================= PLANIMETRY (15/15 mandatory drawings) ================= */
  if (caseId === 'plan.rectangle_area' || caseId === 'plan.rectangle_perimeter') {
    const a = Math.max(0.5, k.a ?? 4);
    const b = Math.max(0.5, k.b ?? 6);
    const maxS = Math.max(a, b);
    const w = (a / maxS) * 6.4;
    const h = (b / maxS) * 4.4;
    const targetVal = caseId === 'plan.rectangle_area' ? computed.S : computed.P;
    const isArea = caseId === 'plan.rectangle_area';
    return {
      kind: 'geometry_plane',
      title: isArea
        ? loc('Прямоугольник и площадь', 'Прямокутник і площа', 'Rectangle and area')
        : loc('Прямоугольник и периметр', 'Прямокутник і периметр', 'Rectangle and perimeter'),
      alt: loc(
        `Прямоугольник ABCD со сторонами a = ${fmt(a)} и b = ${fmt(b)}.`,
        `Прямокутник ABCD зі сторонами a = ${fmt(a)} і b = ${fmt(b)}.`,
        `Rectangle ABCD with sides a = ${fmt(a)} and b = ${fmt(b)}.`
      ),
      viewBox: [-1.4, -1.2, w + 2.8, h + 2.6],
      elements: [
        {
          id: 'poly_rect',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: w, y: 0 },
            { x: w, y: h },
            { x: 0, y: h },
          ],
          fill: isArea,
          roles: [isArea ? 'target' : 'derived'],
        },
        {
          id: 'side_a_bot',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: w, y: 0 },
          label: `a = ${fmt(a)}`,
          labelOffset: { x: 0, y: -0.45 },
          roles: ['given'],
        },
        {
          id: 'side_a_top',
          type: 'segment',
          a: { x: 0, y: h },
          b: { x: w, y: h },
          roles: [isArea ? 'derived' : 'target'],
        },
        {
          id: 'side_b_right',
          type: 'segment',
          a: { x: w, y: 0 },
          b: { x: w, y: h },
          label: `b = ${fmt(b)}`,
          labelOffset: { x: 0.72, y: 0 },
          roles: ['given'],
        },
        {
          id: 'side_b_left',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: 0, y: h },
          roles: [isArea ? 'derived' : 'target'],
        },
        { id: 'tick_a1', type: 'ticks', a: { x: 0, y: 0 }, b: { x: w, y: 0 }, count: 1 },
        { id: 'tick_a2', type: 'ticks', a: { x: 0, y: h }, b: { x: w, y: h }, count: 1 },
        { id: 'tick_b1', type: 'ticks', a: { x: w, y: 0 }, b: { x: w, y: h }, count: 2 },
        { id: 'tick_b2', type: 'ticks', a: { x: 0, y: 0 }, b: { x: 0, y: h }, count: 2 },
        {
          id: 'ra_a',
          type: 'right_angle',
          vertex: { x: 0, y: 0 },
          dirA: { x: 1, y: 0 },
          dirB: { x: 0, y: 1 },
          size: 0.34,
        },
        {
          id: 'ra_b',
          type: 'right_angle',
          vertex: { x: w, y: 0 },
          dirA: { x: -1, y: 0 },
          dirB: { x: 0, y: 1 },
          size: 0.34,
        },
        { id: 'pt_A', type: 'point', p: { x: 0, y: 0 }, label: 'A', labelOffset: { x: -0.3, y: -0.3 } },
        { id: 'pt_B', type: 'point', p: { x: w, y: 0 }, label: 'B', labelOffset: { x: 0.3, y: -0.3 } },
        { id: 'pt_C', type: 'point', p: { x: w, y: h }, label: 'C', labelOffset: { x: 0.3, y: 0.3 } },
        { id: 'pt_D', type: 'point', p: { x: 0, y: h }, label: 'D', labelOffset: { x: -0.3, y: 0.3 } },
        {
          id: 'lbl_center',
          type: 'text',
          p: { x: w / 2, y: h / 2 },
          text: isArea ? `S = ${targetVal}` : `P = ${targetVal}`,
          roles: ['target'],
          anchor: 'middle',
          size: 'md',
        },
      ],
      step_links: {
        1: isArea
          ? ['poly_rect', 'side_a_bot', 'side_b_right', 'lbl_center']
          : ['side_a_bot', 'side_a_top', 'side_b_right', 'side_b_left', 'lbl_center'],
      },
    };
  }

  if (caseId === 'plan.square_area') {
    const a = Math.max(0.5, k.a ?? 5);
    const s = 4.2;
    return {
      kind: 'geometry_plane',
      title: loc('Квадрат и площадь', 'Квадрат і площа', 'Square and area'),
      alt: loc(
        `Квадрат ABCD со стороной a = ${fmt(a)} и площадью S = ${computed.S}.`,
        `Квадрат ABCD зі стороною a = ${fmt(a)} та площею S = ${computed.S}.`,
        `Square ABCD with side a = ${fmt(a)} and area S = ${computed.S}.`
      ),
      viewBox: [-1.4, -1.2, s + 2.8, s + 2.4],
      elements: [
        {
          id: 'poly_sq',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: s, y: 0 },
            { x: s, y: s },
            { x: 0, y: s },
          ],
          fill: true,
          roles: ['target'],
        },
        {
          id: 'side_ab',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: s, y: 0 },
          label: `a = ${fmt(a)}`,
          labelOffset: { x: 0, y: -0.45 },
          roles: ['given'],
        },
        {
          id: 'side_bc',
          type: 'segment',
          a: { x: s, y: 0 },
          b: { x: s, y: s },
          label: `a = ${fmt(a)}`,
          labelOffset: { x: 0.72, y: 0 },
          roles: ['given'],
        },
        { id: 't1', type: 'ticks', a: { x: 0, y: 0 }, b: { x: s, y: 0 }, count: 1 },
        { id: 't2', type: 'ticks', a: { x: s, y: 0 }, b: { x: s, y: s }, count: 1 },
        { id: 't3', type: 'ticks', a: { x: s, y: s }, b: { x: 0, y: s }, count: 1 },
        { id: 't4', type: 'ticks', a: { x: 0, y: s }, b: { x: 0, y: 0 }, count: 1 },
        { id: 'ra_0', type: 'right_angle', vertex: { x: 0, y: 0 }, dirA: { x: 1, y: 0 }, dirB: { x: 0, y: 1 }, size: 0.35 },
        { id: 'ra_1', type: 'right_angle', vertex: { x: s, y: 0 }, dirA: { x: -1, y: 0 }, dirB: { x: 0, y: 1 }, size: 0.35 },
        { id: 'ra_2', type: 'right_angle', vertex: { x: s, y: s }, dirA: { x: -1, y: 0 }, dirB: { x: 0, y: -1 }, size: 0.35 },
        { id: 'ra_3', type: 'right_angle', vertex: { x: 0, y: s }, dirA: { x: 1, y: 0 }, dirB: { x: 0, y: -1 }, size: 0.35 },
        { id: 'pt_A', type: 'point', p: { x: 0, y: 0 }, label: 'A', labelOffset: { x: -0.3, y: -0.3 } },
        { id: 'pt_B', type: 'point', p: { x: s, y: 0 }, label: 'B', labelOffset: { x: 0.3, y: -0.3 } },
        { id: 'pt_C', type: 'point', p: { x: s, y: s }, label: 'C', labelOffset: { x: 0.3, y: 0.3 } },
        { id: 'pt_D', type: 'point', p: { x: 0, y: s }, label: 'D', labelOffset: { x: -0.3, y: 0.3 } },
        { id: 'lbl_s', type: 'text', p: { x: s / 2, y: s / 2 }, text: `S = ${computed.S}`, roles: ['target'], size: 'md' },
      ],
      step_links: { 1: ['poly_sq', 'side_ab', 'side_bc', 'lbl_s'] },
    };
  }

  if (caseId === 'plan.circle_area' || caseId === 'plan.circle_circumference') {
    const r = Math.max(0.5, k.r ?? 3);
    const isArea = caseId === 'plan.circle_area';
    const R = 2.6;
    return {
      kind: 'geometry_plane',
      title: isArea
        ? loc('Круг и его площадь', 'Круг і його площа', 'Circle and its area')
        : loc('Окружность и её длина', 'Коло та його довжина', 'Circle and circumference'),
      alt: loc(
        `Окружность с центром O и радиусом r = ${fmt(r)}.`,
        `Коло з центром O і радіусом r = ${fmt(r)}.`,
        `Circle with center O and radius r = ${fmt(r)}.`
      ),
      viewBox: [-3.8, -3.5, 7.6, 7.0],
      elements: [
        {
          id: 'circle_main',
          type: 'circle',
          c: { x: 0, y: 0 },
          r: R,
          fill: isArea,
          roles: [isArea ? 'target' : 'target'],
        },
        {
          id: 'seg_r',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: R, y: 0 },
          label: `r = ${fmt(r)}`,
          labelOffset: { x: 0, y: 0.42 },
          roles: ['given'],
        },
        {
          id: 'seg_d',
          type: 'segment',
          a: { x: -R, y: 0 },
          b: { x: 0, y: 0 },
          dashed: true,
          roles: ['aux'],
        },
        { id: 'pt_o', type: 'point', p: { x: 0, y: 0 }, label: 'O', labelOffset: { x: -0.25, y: -0.35 } },
        { id: 'pt_a', type: 'point', p: { x: R, y: 0 }, label: 'A', labelOffset: { x: 0.35, y: 0 } },
        {
          id: 'lbl_val',
          type: 'text',
          p: { x: 0, y: isArea ? -1.15 : R + 0.55 },
          text: isArea ? `S = ${computed.S}` : `C = ${computed.C}`,
          roles: ['target'],
          size: 'md',
        },
      ],
      auxIds: ['seg_d'],
      step_links: { 1: ['circle_main', 'seg_r', 'lbl_val'] },
    };
  }

  if (caseId === 'plan.triangle_area') {
    const a = Math.max(0.5, k.a ?? 6);
    const h = Math.max(0.5, k.h ?? 4);
    const maxD = Math.max(a, h);
    const W = (a / maxD) * 6.2;
    const H = (h / maxD) * 4.4;
    const apexX = W * 0.38;
    return {
      kind: 'geometry_plane',
      title: loc('Треугольник и высота', 'Трикутник і висота', 'Triangle and altitude'),
      alt: loc(
        `Треугольник ABC с основанием a = ${fmt(a)} и высотой h = ${fmt(h)}.`,
        `Трикутник ABC з основою a = ${fmt(a)} і висотою h = ${fmt(h)}.`,
        `Triangle ABC with base a = ${fmt(a)} and height h = ${fmt(h)}.`
      ),
      viewBox: [-1.2, -1.2, W + 2.4, H + 2.4],
      elements: [
        {
          id: 'poly_tri',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: W, y: 0 },
            { x: apexX, y: H },
          ],
          fill: true,
          roles: ['target'],
        },
        {
          id: 'base_a',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: W, y: 0 },
          label: `a = ${fmt(a)}`,
          labelOffset: { x: 0, y: -0.45 },
          roles: ['given'],
        },
        {
          id: 'alt_h',
          type: 'segment',
          a: { x: apexX, y: 0 },
          b: { x: apexX, y: H },
          dashed: true,
          label: `h = ${fmt(h)}`,
          labelOffset: { x: 0.65, y: 0 },
          roles: ['aux', 'given'],
        },
        {
          id: 'ra_h',
          type: 'right_angle',
          vertex: { x: apexX, y: 0 },
          dirA: { x: 1, y: 0 },
          dirB: { x: 0, y: 1 },
          size: 0.3,
        },
        { id: 'pt_A', type: 'point', p: { x: 0, y: 0 }, label: 'A', labelOffset: { x: -0.32, y: -0.25 } },
        { id: 'pt_B', type: 'point', p: { x: W, y: 0 }, label: 'B', labelOffset: { x: 0.32, y: -0.25 } },
        { id: 'pt_C', type: 'point', p: { x: apexX, y: H }, label: 'C', labelOffset: { x: 0, y: 0.38 } },
        { id: 'pt_H', type: 'point', p: { x: apexX, y: 0 }, label: 'H', labelOffset: { x: -0.28, y: -0.3 } },
        {
          id: 'lbl_s',
          type: 'text',
          p: { x: W * 0.56, y: H * 0.36 },
          text: `S = ${computed.S}`,
          roles: ['target'],
          size: 'md',
        },
      ],
      auxIds: ['alt_h'],
      step_links: { 1: ['poly_tri', 'base_a', 'alt_h', 'lbl_s'] },
    };
  }

  if (caseId === 'plan.trapezoid_area') {
    const a = Math.max(0.5, k.a ?? 4);
    const b = Math.max(0.5, k.b ?? 6);
    const h = Math.max(0.5, k.h ?? 5);
    const maxD = Math.max(a, b, h);
    const wb = (b / maxD) * 6.4;
    const wa = (a / maxD) * 6.4;
    const H = (h / maxD) * 4.2;
    const offset = (wb - wa) / 2;
    const hx = Math.max(0, offset) + 0.5;
    return {
      kind: 'geometry_plane',
      title: loc('Трапеция: основания и высота', 'Трапеція: основи та висота', 'Trapezoid: bases and height'),
      alt: loc(
        `Трапеция ABCD с основаниями a = ${fmt(a)}, b = ${fmt(b)} и высотой h = ${fmt(h)}.`,
        `Трапеція ABCD з основами a = ${fmt(a)}, b = ${fmt(b)} і висотою h = ${fmt(h)}.`,
        `Trapezoid ABCD with bases a = ${fmt(a)}, b = ${fmt(b)}, and height h = ${fmt(h)}.`
      ),
      viewBox: [-1.4, -1.2, Math.max(wb, wa) + 2.8, H + 2.5],
      elements: [
        {
          id: 'poly_trap',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: wb, y: 0 },
            { x: offset + wa, y: H },
            { x: offset, y: H },
          ],
          fill: true,
          roles: ['target'],
        },
        {
          id: 'seg_b',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: wb, y: 0 },
          label: `b = ${fmt(b)}`,
          labelOffset: { x: 0, y: -0.45 },
          roles: ['given'],
        },
        {
          id: 'seg_a',
          type: 'segment',
          a: { x: offset, y: H },
          b: { x: offset + wa, y: H },
          label: `a = ${fmt(a)}`,
          labelOffset: { x: 0, y: 0.45 },
          roles: ['given'],
        },
        {
          id: 'alt_h',
          type: 'segment',
          a: { x: Math.min(hx, offset + wa - 0.1), y: 0 },
          b: { x: Math.min(hx, offset + wa - 0.1), y: H },
          dashed: true,
          label: `h = ${fmt(h)}`,
          labelOffset: { x: 0.62, y: 0 },
          roles: ['aux', 'given'],
        },
        {
          id: 'ra_h',
          type: 'right_angle',
          vertex: { x: Math.min(hx, offset + wa - 0.1), y: 0 },
          dirA: { x: 1, y: 0 },
          dirB: { x: 0, y: 1 },
          size: 0.28,
        },
        { id: 'pt_A', type: 'point', p: { x: 0, y: 0 }, label: 'A', labelOffset: { x: -0.32, y: -0.25 } },
        { id: 'pt_B', type: 'point', p: { x: wb, y: 0 }, label: 'B', labelOffset: { x: 0.32, y: -0.25 } },
        { id: 'pt_C', type: 'point', p: { x: offset + wa, y: H }, label: 'C', labelOffset: { x: 0.32, y: 0.25 } },
        { id: 'pt_D', type: 'point', p: { x: offset, y: H }, label: 'D', labelOffset: { x: -0.32, y: 0.25 } },
        { id: 'lbl_s', type: 'text', p: { x: wb / 2 + 0.5, y: H / 2 }, text: `S = ${computed.S}`, roles: ['target'], size: 'md' },
      ],
      auxIds: ['alt_h'],
      step_links: { 1: ['poly_trap', 'seg_a', 'seg_b', 'alt_h', 'lbl_s'] },
    };
  }

  if (caseId === 'plan.pythagoras') {
    const a = Math.max(0.5, k.a ?? 3);
    const b = Math.max(0.5, k.b ?? 4);
    const maxS = Math.max(a, b);
    const W = (b / maxS) * 5.2;
    const H = (a / maxS) * 4.2;
    return {
      kind: 'geometry_plane',
      title: loc('Прямоугольный треугольник (Пифагор)', 'Прямокутний трикутник (Піфагор)', 'Right triangle (Pythagoras)'),
      alt: loc(
        `Прямоугольный треугольник ABC с катетами a = ${fmt(a)}, b = ${fmt(b)} и гипотенузой c = ${computed.c}.`,
        `Прямокутний трикутник ABC з катетами a = ${fmt(a)}, b = ${fmt(b)} і гіпотенузою c = ${computed.c}.`,
        `Right triangle ABC with legs a = ${fmt(a)}, b = ${fmt(b)}, and hypotenuse c = ${computed.c}.`
      ),
      viewBox: [-1.6, -1.2, W + 3.0, H + 2.4],
      elements: [
        {
          id: 'poly_rt',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: W, y: 0 },
            { x: 0, y: H },
          ],
          fill: true,
          roles: ['derived'],
        },
        {
          id: 'leg_a',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: 0, y: H },
          label: `a = ${fmt(a)}`,
          labelOffset: { x: -0.78, y: 0 },
          roles: ['given'],
        },
        {
          id: 'leg_b',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: W, y: 0 },
          label: `b = ${fmt(b)}`,
          labelOffset: { x: 0, y: -0.45 },
          roles: ['given'],
        },
        {
          id: 'hyp_c',
          type: 'segment',
          a: { x: W, y: 0 },
          b: { x: 0, y: H },
          label: `c = ${computed.c}`,
          labelOffset: { x: 0.65, y: 0.42 },
          roles: ['target'],
        },
        {
          id: 'ra_C',
          type: 'right_angle',
          vertex: { x: 0, y: 0 },
          dirA: { x: 1, y: 0 },
          dirB: { x: 0, y: 1 },
          size: 0.4,
          roles: ['given'],
        },
        { id: 'pt_C', type: 'point', p: { x: 0, y: 0 }, label: 'C', labelOffset: { x: -0.3, y: -0.3 } },
        { id: 'pt_A', type: 'point', p: { x: W, y: 0 }, label: 'A', labelOffset: { x: 0.34, y: -0.25 } },
        { id: 'pt_B', type: 'point', p: { x: 0, y: H }, label: 'B', labelOffset: { x: -0.3, y: 0.34 } },
      ],
      step_links: { 1: ['leg_a', 'leg_b', 'hyp_c', 'ra_C'] },
    };
  }

  if (caseId === 'plan.sin_ratio' || caseId === 'plan.cos_ratio' || caseId === 'plan.tan_ratio') {
    const opp = k.opposite ?? 3;
    const adj = k.adjacent ?? 4;
    const hyp = k.hypotenuse ?? 5;
    const realOpp =
      caseId === 'plan.cos_ratio' ? Math.sqrt(Math.max(0.1, hyp * hyp - adj * adj)) : opp;
    const realAdj =
      caseId === 'plan.sin_ratio' ? Math.sqrt(Math.max(0.1, hyp * hyp - opp * opp)) : adj;
    const realHyp = Math.sqrt(realOpp * realOpp + realAdj * realAdj);
    const maxS = Math.max(realOpp, realAdj, 1);
    const W = (realAdj / maxS) * 5.2;
    const H = (realOpp / maxS) * 4.2;
    const angleDeg = (Math.atan2(H, W) * 180) / Math.PI;
    const activeEdges =
      caseId === 'plan.sin_ratio'
        ? ['seg_opp', 'seg_hyp', 'arc_alpha']
        : caseId === 'plan.cos_ratio'
          ? ['seg_adj', 'seg_hyp', 'arc_alpha']
          : ['seg_opp', 'seg_adj', 'arc_alpha'];
    return {
      kind: 'geometry_plane',
      title: loc('Тригонометрическое отношение', 'Тригонометричне відношення', 'Trigonometric ratio'),
      alt: loc(
        `Прямоугольный треугольник с острым углом α для вычисления ${caseId.replace('plan.', '')}.`,
        `Прямокутний трикутник із гострим кутом α для обчислення відношення.`,
        `Right triangle with acute angle α showing trigonometric side ratios.`
      ),
      viewBox: [-1.4, -1.2, W + 3.1, H + 2.4],
      elements: [
        {
          id: 'poly_rt',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: W, y: 0 },
            { x: W, y: H },
          ],
          fill: true,
          roles: ['derived'],
        },
        {
          id: 'seg_adj',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: W, y: 0 },
          label: caseId === 'plan.sin_ratio' ? `adj ≈ ${fmt(realAdj)}` : `adj = ${fmt(realAdj)}`,
          labelOffset: { x: 0, y: -0.45 },
          roles: [caseId === 'plan.sin_ratio' ? 'aux' : 'given'],
        },
        {
          id: 'seg_opp',
          type: 'segment',
          a: { x: W, y: 0 },
          b: { x: W, y: H },
          label: caseId === 'plan.cos_ratio' ? `opp ≈ ${fmt(realOpp)}` : `opp = ${fmt(realOpp)}`,
          labelOffset: { x: 0.92, y: 0 },
          roles: [caseId === 'plan.cos_ratio' ? 'aux' : 'given'],
        },
        {
          id: 'seg_hyp',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: W, y: H },
          label: caseId === 'plan.tan_ratio' ? `hyp ≈ ${fmt(realHyp)}` : `hyp = ${fmt(realHyp)}`,
          labelOffset: { x: -0.82, y: 0.42 },
          roles: [caseId === 'plan.tan_ratio' ? 'aux' : 'given'],
        },
        {
          id: 'ra_C',
          type: 'right_angle',
          vertex: { x: W, y: 0 },
          dirA: { x: -1, y: 0 },
          dirB: { x: 0, y: 1 },
          size: 0.36,
        },
        {
          id: 'arc_alpha',
          type: 'angle_arc',
          vertex: { x: 0, y: 0 },
          startAngle: 0,
          endAngle: angleDeg,
          radius: 0.95,
          label: 'α',
          roles: ['target'],
        },
        { id: 'pt_A', type: 'point', p: { x: 0, y: 0 }, label: 'A', labelOffset: { x: -0.3, y: -0.25 } },
        { id: 'pt_C', type: 'point', p: { x: W, y: 0 }, label: 'C', labelOffset: { x: 0.3, y: -0.25 } },
        { id: 'pt_B', type: 'point', p: { x: W, y: H }, label: 'B', labelOffset: { x: 0.3, y: 0.3 } },
      ],
      step_links: { 1: activeEdges },
    };
  }

  if (caseId === 'plan.midpoint_x' || caseId === 'plan.midpoint_y') {
    const isX = caseId === 'plan.midpoint_x';
    const v1 = isX ? (k.x_1 ?? 2) : (k.y_1 ?? -2);
    const v2 = isX ? (k.x_2 ?? 8) : (k.y_2 ?? 6);
    const vm = (v1 + v2) / 2;
    const minV = Math.min(v1, v2, 0) - 1;
    const maxV = Math.max(v1, v2, 0) + 1;
    return {
      kind: 'geometry_plane',
      title: loc('Середина отрезка', 'Середина відрізка', 'Midpoint of a segment'),
      alt: loc(
        `Координатная плоскость с точками и серединой M (${fmt(vm)}).`,
        `Координатна площина з точками та серединою M (${fmt(vm)}).`,
        `Coordinate plane showing endpoints and midpoint M (${fmt(vm)}).`
      ),
      viewBox: isX ? [minV - 0.8, -2.5, maxV - minV + 1.6, 5.2] : [-2.8, minV - 0.8, 5.6, maxV - minV + 1.6],
      elements: [
        {
          id: 'axis_main',
          type: 'axis',
          xMin: isX ? minV : -2,
          xMax: isX ? maxV : 2,
          yMin: isX ? -1.5 : minV,
          yMax: isX ? 1.8 : maxV,
        },
        {
          id: 'seg_ab',
          type: 'segment',
          a: isX ? { x: v1, y: 0.8 } : { x: 0.8, y: v1 },
          b: isX ? { x: v2, y: 0.8 } : { x: 0.8, y: v2 },
          roles: ['given'],
        },
        {
          id: 'tick_1',
          type: 'ticks',
          a: isX ? { x: v1, y: 0.8 } : { x: 0.8, y: v1 },
          b: isX ? { x: vm, y: 0.8 } : { x: 0.8, y: vm },
          count: 1,
        },
        {
          id: 'tick_2',
          type: 'ticks',
          a: isX ? { x: vm, y: 0.8 } : { x: 0.8, y: vm },
          b: isX ? { x: v2, y: 0.8 } : { x: 0.8, y: v2 },
          count: 1,
        },
        {
          id: 'drop_m',
          type: 'segment',
          a: isX ? { x: vm, y: 0.8 } : { x: 0.8, y: vm },
          b: isX ? { x: vm, y: 0 } : { x: 0, y: vm },
          dashed: true,
          roles: ['aux'],
        },
        {
          id: 'pt_A',
          type: 'point',
          p: isX ? { x: v1, y: 0.8 } : { x: 0.8, y: v1 },
          label: `A (${fmt(v1)})`,
          labelOffset: isX ? { x: 0, y: 0.45 } : { x: 0.9, y: 0 },
          roles: ['given'],
        },
        {
          id: 'pt_B',
          type: 'point',
          p: isX ? { x: v2, y: 0.8 } : { x: 0.8, y: v2 },
          label: `B (${fmt(v2)})`,
          labelOffset: isX ? { x: 0, y: 0.45 } : { x: 0.9, y: 0 },
          roles: ['given'],
        },
        {
          id: 'pt_M',
          type: 'point',
          p: isX ? { x: vm, y: 0.8 } : { x: 0.8, y: vm },
          label: `M = ${fmt(vm)}`,
          labelOffset: isX ? { x: 0, y: -0.5 } : { x: -1.15, y: 0 },
          roles: ['target'],
        },
      ],
      auxIds: ['drop_m'],
      step_links: { 1: ['seg_ab', 'pt_M', 'drop_m', 'tick_1', 'tick_2'] },
    };
  }

  if (caseId === 'plan.distance') {
    const x1 = k.x_1 ?? 0;
    const y1 = k.y_1 ?? 0;
    const x2 = k.x_2 ?? 3;
    const y2 = k.y_2 ?? 4;
    const minX = Math.min(x1, x2, 0) - 1;
    const maxX = Math.max(x1, x2, 0) + 1.5;
    const minY = Math.min(y1, y2, 0) - 1;
    const maxY = Math.max(y1, y2, 0) + 1.5;
    return {
      kind: 'geometry_plane',
      title: loc('Расстояние между точками', 'Відстань між точками', 'Distance between two points'),
      alt: loc(
        `Точки A(${fmt(x1)}; ${fmt(y1)}) и B(${fmt(x2)}; ${fmt(y2)}), расстояние d = ${computed.d}.`,
        `Точки A(${fmt(x1)}; ${fmt(y1)}) і B(${fmt(x2)}; ${fmt(y2)}), відстань d = ${computed.d}.`,
        `Points A(${fmt(x1)}, ${fmt(y1)}) and B(${fmt(x2)}, ${fmt(y2)}), distance d = ${computed.d}.`
      ),
      viewBox: [minX - 0.6, minY - 0.6, maxX - minX + 1.2, maxY - minY + 1.2],
      elements: [
        { id: 'axis', type: 'axis', xMin: minX, xMax: maxX, yMin: minY, yMax: maxY },
        {
          id: 'aux_dx',
          type: 'segment',
          a: { x: x1, y: y1 },
          b: { x: x2, y: y1 },
          dashed: true,
          label: `Δx = ${fmt(x2 - x1)}`,
          labelOffset: { x: 0, y: -0.45 },
          roles: ['aux'],
        },
        {
          id: 'aux_dy',
          type: 'segment',
          a: { x: x2, y: y1 },
          b: { x: x2, y: y2 },
          dashed: true,
          label: `Δy = ${fmt(y2 - y1)}`,
          labelOffset: { x: 0.72, y: 0 },
          roles: ['aux'],
        },
        {
          id: 'ra_c',
          type: 'right_angle',
          vertex: { x: x2, y: y1 },
          dirA: { x: x1 >= x2 ? 1 : -1, y: 0 },
          dirB: { x: 0, y: y2 >= y1 ? 1 : -1 },
          size: 0.35,
        },
        {
          id: 'seg_d',
          type: 'segment',
          a: { x: x1, y: y1 },
          b: { x: x2, y: y2 },
          label: `d = ${computed.d}`,
          labelOffset: { x: -0.65, y: 0.35 },
          roles: ['target'],
        },
        { id: 'pt_A', type: 'point', p: { x: x1, y: y1 }, label: `A(${fmt(x1)};${fmt(y1)})`, labelOffset: { x: -0.2, y: -0.45 }, roles: ['given'] },
        { id: 'pt_B', type: 'point', p: { x: x2, y: y2 }, label: `B(${fmt(x2)};${fmt(y2)})`, labelOffset: { x: 0.35, y: 0.38 }, roles: ['given'] },
      ],
      auxIds: ['aux_dx', 'aux_dy'],
      step_links: { 1: ['seg_d', 'aux_dx', 'aux_dy'] },
    };
  }

  if (caseId === 'plan.vector_length') {
    const vx = k.x ?? 6;
    const vy = k.y ?? 8;
    const minX = Math.min(0, vx) - 1.5;
    const maxX = Math.max(0, vx) + 2;
    const minY = Math.min(0, vy) - 1.5;
    const maxY = Math.max(0, vy) + 2;
    return {
      kind: 'geometry_plane',
      title: loc('Вектор на плоскости', 'Вектор на площині', 'Vector on the plane'),
      alt: loc(
        `Вектор v = (${fmt(vx)}; ${fmt(vy)}) с длиной |v| = ${computed.length}.`,
        `Вектор v = (${fmt(vx)}; ${fmt(vy)}) з довжиною |v| = ${computed.length}.`,
        `Vector v = (${fmt(vx)}, ${fmt(vy)}) with length |v| = ${computed.length}.`
      ),
      viewBox: [minX - 0.8, minY - 0.8, maxX - minX + 1.6, maxY - minY + 1.6],
      elements: [
        { id: 'axis', type: 'axis', xMin: minX, xMax: maxX, yMin: minY, yMax: maxY },
        {
          id: 'proj_x',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: vx, y: 0 },
          dashed: true,
          label: `x = ${fmt(vx)}`,
          labelOffset: { x: 0, y: -0.6 },
          roles: ['aux'],
        },
        {
          id: 'proj_y',
          type: 'segment',
          a: { x: vx, y: 0 },
          b: { x: vx, y: vy },
          dashed: true,
          label: `y = ${fmt(vy)}`,
          labelOffset: { x: 0.9, y: 0 },
          roles: ['aux'],
        },
        {
          id: 'vec_v',
          type: 'segment',
          a: { x: 0, y: 0 },
          b: { x: vx, y: vy },
          arrowEnd: true,
          label: `|v| = ${computed.length}`,
          labelOffset: { x: -1.1, y: 0.5 },
          roles: ['target'],
        },
        { id: 'pt_O', type: 'point', p: { x: 0, y: 0 }, label: 'O', labelOffset: { x: -0.45, y: -0.45 } },
        { id: 'pt_tip', type: 'point', p: { x: vx, y: vy }, label: `(${fmt(vx)};${fmt(vy)})`, labelOffset: { x: 0.35, y: 0.5 }, roles: ['given'] },
      ],
      auxIds: ['proj_x', 'proj_y'],
      step_links: { 1: ['vec_v', 'proj_x', 'proj_y'] },
    };
  }

  /* ================= STEREOMETRY (6/6 mandatory 3D solids) ================= */
  if (caseId === 'ster.cube_volume' || caseId === 'ster.cube_surface_area') {
    const a = Math.max(0.5, k.a ?? 3);
    const isVol = caseId === 'ster.cube_volume';
    return {
      kind: 'solid_3d',
      title: isVol
        ? loc('Куб: объём', 'Куб: об’єм', 'Cube: volume')
        : loc('Куб: площадь поверхности', 'Куб: площа поверхні', 'Cube: surface area'),
      alt: loc(
        `Аксонометрическая модель куба со стороной a = ${fmt(a)}.`,
        `Аксонометрична модель куба зі стороною a = ${fmt(a)}.`,
        `Axonometric model of a cube with edge a = ${fmt(a)}.`
      ),
      solid: buildBoxSolid(a, a, a, true, isVol ? `V = ${computed.V}` : `S = ${computed.S}`),
      step_links: { 1: ['e_ab', 'e_bc', 'e_v1'] },
    };
  }

  if (caseId === 'ster.parallelepiped_volume') {
    const a = Math.max(0.5, k.a ?? 2);
    const b = Math.max(0.5, k.b ?? 3);
    const c = Math.max(0.5, k.c ?? 4);
    return {
      kind: 'solid_3d',
      title: loc('Прямоугольный параллелепипед', 'Прямокутний паралелепіпед', 'Rectangular prism'),
      alt: loc(
        `Прямоугольный параллелепипед с рёбрами a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`,
        `Прямокутний паралелепіпед із ребрами a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`,
        `Rectangular prism with edges a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`
      ),
      solid: buildBoxSolid(a, b, c, false, `V = ${computed.V}`),
      step_links: { 1: ['e_ab', 'e_bc', 'e_v1'] },
    };
  }

  if (caseId === 'ster.cylinder_volume') {
    const r = Math.max(0.5, k.r ?? 2);
    const h = Math.max(0.5, k.h ?? 5);
    return {
      kind: 'solid_3d',
      title: loc('Цилиндр: объём', 'Циліндр: об’єм', 'Cylinder: volume'),
      alt: loc(
        `Цилиндр с радиусом основания r = ${fmt(r)} и высотой h = ${fmt(h)}.`,
        `Циліндр із радіусом основи r = ${fmt(r)} і висотою h = ${fmt(h)}.`,
        `Cylinder with base radius r = ${fmt(r)} and height h = ${fmt(h)}.`
      ),
      solid: {
        shape: 'cylinder',
        params: { r, h },
        dimension_note: `V = ${computed.V}`,
        step_links: { 1: ['cyl_r', 'cyl_h'] },
      },
      step_links: { 1: ['cyl_r', 'cyl_h'] },
    };
  }

  if (caseId === 'ster.cone_volume') {
    const r = Math.max(0.5, k.r ?? 3);
    const h = Math.max(0.5, k.h ?? 4);
    return {
      kind: 'solid_3d',
      title: loc('Конус: объём', 'Конус: об’єм', 'Cone: volume'),
      alt: loc(
        `Конус с радиусом основания r = ${fmt(r)} и высотой h = ${fmt(h)}.`,
        `Конус із радіусом основи r = ${fmt(r)} і висотою h = ${fmt(h)}.`,
        `Cone with base radius r = ${fmt(r)} and height h = ${fmt(h)}.`
      ),
      solid: {
        shape: 'cone',
        params: { r, h },
        dimension_note: `V = ${computed.V}`,
        step_links: { 1: ['cone_r', 'cone_h'] },
      },
      step_links: { 1: ['cone_r', 'cone_h'] },
    };
  }

  if (caseId === 'ster.sphere_volume') {
    const r = Math.max(0.5, k.r ?? 3);
    return {
      kind: 'solid_3d',
      title: loc('Шар: объём', 'Куля: об’єм', 'Sphere: volume'),
      alt: loc(
        `Шар с радиусом r = ${fmt(r)} и объёмом V = ${computed.V}.`,
        `Куля з радіусом r = ${fmt(r)} і об’ємом V = ${computed.V}.`,
        `Sphere with radius r = ${fmt(r)} and volume V = ${computed.V}.`
      ),
      solid: {
        shape: 'sphere',
        params: { r },
        dimension_note: `V = ${computed.V}`,
        step_links: { 1: ['sphere_r'] },
      },
      step_links: { 1: ['sphere_r'] },
    };
  }

  /* ================= NUMBER LINES (inequalities) ================= */
  if (caseId === 'alg.linear_inequality') {
    return {
      kind: 'number_line',
      title: loc('Числовая прямая: решение неравенства', 'Числова пряма: розв’язок нерівності', 'Number line: inequality solution'),
      alt: loc(
        'Числовая прямая x с выколотой точкой 2 и штриховкой вправо (2; +∞).',
        'Числова пряма x із виколотою точкою 2 і штрихуванням праворуч (2; +∞).',
        'Number line for x with open endpoint at 2 shaded to (2, +∞).'
      ),
      numberLine: {
        min: -2,
        max: 7,
        step: 1,
        variable: 'x',
        expressionLabel: '2x − 4 > 0  ⇒  x ∈ (2; +∞)',
        points: [{ id: 'pt_2', value: 2, label: '2', inclusive: false, roles: ['target'] }],
        intervals: [
          { id: 'int_right', from: 2, fromInclusive: false, to: null, toInclusive: false, label: '(2; +∞)', roles: ['target'] },
        ],
        signRegions: [
          { from: null, to: 2, sign: '−' },
          { from: 2, to: null, sign: '+' },
        ],
        step_links: { 1: ['pt_2'], 2: ['pt_2', 'int_right'] },
      },
      step_links: { 1: ['pt_2'], 2: ['pt_2', 'int_right'] },
    };
  }

  if (caseId === 'alg.quadratic_inequality') {
    return {
      kind: 'number_line',
      title: loc('Метод интервалов: числовая прямая', 'Метод інтервалів: числова пряма', 'Sign chart: number line'),
      alt: loc(
        'Числовая прямая x с выколотыми точками 2 и 3 и штриховкой (−∞; 2) ∪ (3; +∞).',
        'Числова пряма x із виколотими точками 2 і 3 та штрихуванням (−∞; 2) ∪ (3; +∞).',
        'Number line for x with open points at 2 and 3, shaded (−∞, 2) ∪ (3, +∞).'
      ),
      numberLine: {
        min: -1,
        max: 6,
        step: 1,
        variable: 'x',
        expressionLabel: 'x² − 5x + 6 > 0  ⇒  x ∈ (−∞; 2) ∪ (3; +∞)',
        points: [
          { id: 'pt_2', value: 2, label: '2', inclusive: false, roles: ['target'] },
          { id: 'pt_3', value: 3, label: '3', inclusive: false, roles: ['target'] },
        ],
        intervals: [
          { id: 'int_l', from: null, fromInclusive: false, to: 2, toInclusive: false, label: '(−∞; 2)', roles: ['target'] },
          { id: 'int_r', from: 3, fromInclusive: false, to: null, toInclusive: false, label: '(3; +∞)', roles: ['target'] },
        ],
        signRegions: [
          { from: null, to: 2, sign: '+' },
          { from: 2, to: 3, sign: '−' },
          { from: 3, to: null, sign: '+' },
        ],
        step_links: { 1: ['pt_2', 'pt_3'], 2: ['pt_2', 'pt_3', 'int_l', 'int_r'] },
      },
      step_links: { 1: ['pt_2', 'pt_3'], 2: ['pt_2', 'pt_3', 'int_l', 'int_r'] },
    };
  }

  /* ================= FUNCTION GRAPHS (algebra) ================= */
  if (caseId === 'alg.linear_root') {
    const a = k.a ?? 2;
    const b = k.b ?? -8;
    const root = a !== 0 ? -b / a : 0;
    const xMin = Math.min(-2, root - 3);
    const xMax = Math.max(4, root + 3);
    return {
      kind: 'function_graph',
      title: loc('График линейной функции', 'Графік лінійної функції', 'Linear function graph'),
      alt: loc(
        `Прямая y = ${fmt(a)}x + (${fmt(b)}) пересекает ось X в точке x = ${fmt(root)}.`,
        `Пряма y = ${fmt(a)}x + (${fmt(b)}) перетинає вісь X у точці x = ${fmt(root)}.`,
        `Line y = ${fmt(a)}x + (${fmt(b)}) crosses the x-axis at x = ${fmt(root)}.`
      ),
      graph: {
        xMin,
        xMax,
        yMin: Math.min(b, -4) - 1,
        yMax: Math.max(b, 6) + 2,
        curves: [{ id: 'line_f', fn: (x) => a * x + b, label: `y = ${fmt(a)}x ${b >= 0 ? '+' : '−'} ${fmt(Math.abs(b))}`, roles: ['given'] }],
        markers: [
          { id: 'pt_root', x: root, y: 0, label: `x = ${fmt(root)}`, roles: ['target'], dropToX: true },
          { id: 'pt_y0', x: 0, y: b, label: `(0; ${fmt(b)})`, roles: ['aux'] },
        ],
        step_links: { 1: ['line_f', 'pt_root'] },
      },
      step_links: { 1: ['line_f', 'pt_root'] },
    };
  }

  if (caseId === 'alg.linear_equation') {
    return {
      kind: 'function_graph',
      title: loc('Пересечение двух прямых', 'Перетин двох прямих', 'Intersection of two lines'),
      alt: loc(
        'Прямые y = 3x − 7 и y = 2x + 5 пересекаются при x = 12, y = 29.',
        'Прямі y = 3x − 7 і y = 2x + 5 перетинаються при x = 12, y = 29.',
        'Lines y = 3x − 7 and y = 2x + 5 intersect at (12, 29).'
      ),
      graph: {
        xMin: 0,
        xMax: 16,
        yMin: -8,
        yMax: 40,
        curves: [
          { id: 'l1', fn: (x) => 3 * x - 7, label: 'y = 3x − 7', roles: ['given'] },
          { id: 'l2', fn: (x) => 2 * x + 5, label: 'y = 2x + 5', roles: ['aux'], dashed: true },
        ],
        markers: [{ id: 'pt_int', x: 12, y: 29, label: '(12; 29)', roles: ['target'], dropToX: true }],
        step_links: { 1: ['l1', 'l2'], 2: ['pt_int'] },
      },
      step_links: { 1: ['l1', 'l2'], 2: ['pt_int'] },
    };
  }

  if (caseId === 'alg.linear_system') {
    return {
      kind: 'function_graph',
      title: loc('Система уравнений на плоскости', 'Система рівнянь на площині', 'Linear system graph'),
      alt: loc(
        'Прямые 2x + y = 10 и x − y = 2 пересекаются в точке (4; 2).',
        'Прямі 2x + y = 10 і x − y = 2 перетинаються в точці (4; 2).',
        'Lines 2x + y = 10 and x − y = 2 intersect at (4, 2).'
      ),
      graph: {
        xMin: -1,
        xMax: 7,
        yMin: -2,
        yMax: 11,
        curves: [
          { id: 'sys_1', fn: (x) => 10 - 2 * x, label: 'y = 10 − 2x', roles: ['given'] },
          { id: 'sys_2', fn: (x) => x - 2, label: 'y = x − 2', roles: ['aux'], dashed: true },
        ],
        markers: [{ id: 'pt_sol', x: 4, y: 2, label: '(4; 2)', roles: ['target'], dropToX: true, dropToY: true }],
        step_links: { 1: ['sys_1', 'sys_2'], 2: ['pt_sol'] },
      },
      step_links: { 1: ['sys_1', 'sys_2'], 2: ['pt_sol'] },
    };
  }

  if (caseId === 'alg.quadratic_equation') {
    return {
      kind: 'function_graph',
      title: loc('Парабола и её корни', 'Парабола та її корені', 'Parabola and its roots'),
      alt: loc(
        'Парабола y = x² − 5x + 6 с корнями x₁ = 2, x₂ = 3 и вершиной (2.5; −0.25).',
        'Парабола y = x² − 5x + 6 з коренями x₁ = 2, x₂ = 3 і вершиною (2.5; −0.25).',
        'Parabola y = x² − 5x + 6 with roots x₁ = 2, x₂ = 3 and vertex (2.5, −0.25).'
      ),
      graph: {
        xMin: -0.5,
        xMax: 5.5,
        yMin: -1.5,
        yMax: 6.5,
        curves: [{ id: 'parabola', fn: (x) => x * x - 5 * x + 6, label: 'y = x² − 5x + 6', roles: ['given'] }],
        markers: [
          { id: 'r1', x: 2, y: 0, label: 'x₁ = 2', roles: ['target'] },
          { id: 'r2', x: 3, y: 0, label: 'x₂ = 3', roles: ['target'] },
          { id: 'vert', x: 2.5, y: -0.25, label: 'V(2.5; −0.25)', roles: ['aux'] },
        ],
        verticalLines: [{ id: 'sym', x: 2.5, dashed: true, roles: ['aux'] }],
        step_links: { 1: ['parabola', 'vert'], 2: ['r1', 'r2'] },
      },
      step_links: { 1: ['parabola', 'vert'], 2: ['r1', 'r2'] },
    };
  }

  if (caseId === 'alg.no_real_roots') {
    return {
      kind: 'function_graph',
      title: loc('Нет пересечений с осью X', 'Немає перетинів з віссю X', 'No x-intercepts'),
      alt: loc(
        'Парабола y = x² + 1 лежит целиком выше оси X — действительных корней нет.',
        'Парабола y = x² + 1 лежить цілком вище осі X — дійсних коренів немає.',
        'Parabola y = x² + 1 stays strictly above the x-axis — no real roots.'
      ),
      graph: {
        xMin: -3.5,
        xMax: 3.5,
        yMin: -1,
        yMax: 9,
        curves: [{ id: 'parabola', fn: (x) => x * x + 1, label: 'y = x² + 1', roles: ['error'] }],
        markers: [{ id: 'vert', x: 0, y: 1, label: 'min = 1 > 0', roles: ['target'] }],
        step_links: { 1: ['parabola'], 2: ['vert'] },
      },
      step_links: { 1: ['parabola'], 2: ['vert'] },
    };
  }

  if (caseId === 'alg.contradiction') {
    return {
      kind: 'function_graph',
      title: loc('Параллельные прямые — нет решений', 'Паралельні прямі — немає розв’язків', 'Parallel lines — no solution'),
      alt: loc(
        'Прямые y = x + 1 и y = x + 2 параллельны и не пересекаются.',
        'Прямі y = x + 1 і y = x + 2 паралельні та не перетинаються.',
        'Lines y = x + 1 and y = x + 2 are parallel and never intersect.'
      ),
      graph: {
        xMin: -3,
        xMax: 4,
        yMin: -2,
        yMax: 6,
        curves: [
          { id: 'c1', fn: (x) => x + 1, label: 'y = x + 1', roles: ['given'] },
          { id: 'c2', fn: (x) => x + 2, label: 'y = x + 2', roles: ['error'], dashed: true },
        ],
        markers: [],
        step_links: { 1: ['c1', 'c2'], 2: ['c1', 'c2'] },
      },
      step_links: { 1: ['c1', 'c2'], 2: ['c1', 'c2'] },
    };
  }

  if (caseId === 'alg.fractional_equation') {
    return {
      kind: 'function_graph',
      title: loc('Гипербола и прямая y = 3', 'Гіпербола і пряма y = 3', 'Hyperbola and y = 3'),
      alt: loc(
        'График y = (x+1)/(x−2) с асимптотой x = 2 пересекает y = 3 при x = 3.5.',
        'Графік y = (x+1)/(x−2) з асимптотою x = 2 перетинає y = 3 при x = 3.5.',
        'Graph of y = (x+1)/(x−2) with asymptote x = 2 crosses y = 3 at x = 3.5.'
      ),
      graph: {
        xMin: -2,
        xMax: 7,
        yMin: -3,
        yMax: 8,
        curves: [
          { id: 'hyp', fn: (x) => (Math.abs(x - 2) < 0.14 ? NaN : (x + 1) / (x - 2)), label: 'y = (x+1)/(x−2)', roles: ['given'] },
          { id: 'line3', fn: () => 3, label: 'y = 3', roles: ['aux'], dashed: true },
        ],
        verticalLines: [{ id: 'asym', x: 2, label: 'x ≠ 2', dashed: true, roles: ['error'] }],
        markers: [{ id: 'sol', x: 3.5, y: 3, label: 'x = 7/2', roles: ['target'], dropToX: true }],
        step_links: { 1: ['asym', 'hyp'], 2: ['sol', 'line3'] },
      },
      step_links: { 1: ['asym', 'hyp'], 2: ['sol', 'line3'] },
    };
  }

  if (
    caseId === 'alg.quadratic_function_value' ||
    caseId === 'alg.quadratic_vertex_x' ||
    caseId === 'alg.quadratic_discriminant' ||
    caseId === 'alg.quadratic_root_sum' ||
    caseId === 'alg.quadratic_root_product'
  ) {
    const a = k.a ?? 1;
    const b = k.b ?? (caseId === 'alg.quadratic_root_product' ? -5 : 0);
    const c = k.c ?? (caseId === 'alg.quadratic_root_sum' ? 6 : 0);
    const xv = a !== 0 ? -b / (2 * a) : 0;
    const yv = a * xv * xv + b * xv + c;
    const D = b * b - 4 * a * c;
    const markers: Array<{ id: string; x: number; y: number; label: string; roles: ('target' | 'given' | 'aux')[] }> = [
      { id: 'pt_v', x: xv, y: yv, label: `V(${fmt(xv)}; ${fmt(yv)})`, roles: ['target'] },
    ];
    if (caseId === 'alg.quadratic_function_value' && k.x !== undefined) {
      const yx = a * k.x * k.x + b * k.x + c;
      markers.push({ id: 'pt_val', x: k.x, y: yx, label: `(${fmt(k.x)}; ${fmt(yx)})`, roles: ['target'] });
    }
    if (D >= 0 && a !== 0) {
      const r1 = (-b - Math.sqrt(D)) / (2 * a);
      const r2 = (-b + Math.sqrt(D)) / (2 * a);
      markers.push({ id: 'pt_r1', x: r1, y: 0, label: `x₁=${fmt(r1)}`, roles: ['given'] });
      if (Math.abs(r2 - r1) > 1e-6) {
        markers.push({ id: 'pt_r2', x: r2, y: 0, label: `x₂=${fmt(r2)}`, roles: ['given'] });
      }
    }
    const xSpan = Math.max(4, Math.abs((k.x ?? 0) - xv) + 2);
    const yVals = [yv, 0, ...markers.map((m) => m.y)];
    return {
      kind: 'function_graph',
      title: loc('Квадратичная функция', 'Квадратична функція', 'Quadratic function'),
      alt: loc(
        `Парабола y = ${fmt(a)}x² + (${fmt(b)})x + (${fmt(c)}) с вершиной в x = ${fmt(xv)}.`,
        `Парабола y = ${fmt(a)}x² + (${fmt(b)})x + (${fmt(c)}) з вершиною в x = ${fmt(xv)}.`,
        `Parabola y = ${fmt(a)}x² + (${fmt(b)})x + (${fmt(c)}) with vertex at x = ${fmt(xv)}.`
      ),
      graph: {
        xMin: xv - xSpan,
        xMax: xv + xSpan,
        yMin: Math.min(...yVals) - 2,
        yMax: Math.max(...yVals, 4) + 3,
        curves: [{ id: 'parabola', fn: (x) => a * x * x + b * x + c, label: 'y = ax² + bx + c', roles: ['given'] }],
        verticalLines: [{ id: 'axis_sym', x: xv, label: `xᵥ = ${fmt(xv)}`, dashed: true, roles: ['aux'] }],
        markers,
        step_links: { 1: ['parabola', 'pt_v', 'axis_sym'] },
      },
      step_links: { 1: ['parabola', 'pt_v', 'axis_sym'] },
    };
  }

  if (caseId === 'alg.direct_proportion' || caseId === 'alg.linear_cost') {
    const slope = caseId === 'alg.direct_proportion' ? (k.k ?? 3) : (k.price ?? 50);
    const xVal = caseId === 'alg.direct_proportion' ? (k.x ?? 5) : (k.count ?? 3);
    const yVal = slope * xVal;
    return {
      kind: 'function_graph',
      title:
        caseId === 'alg.direct_proportion'
          ? loc('График прямой пропорциональности', 'Графік прямої пропорційності', 'Direct proportion graph')
          : loc('График стоимости покупки', 'Графік вартості покупки', 'Purchase cost graph'),
      alt: loc(
        `Линия через начало координат с наклоном ${fmt(slope)} и точкой (${fmt(xVal)}; ${fmt(yVal)}).`,
        `Лінія через початок координат із нахилом ${fmt(slope)} та точкою (${fmt(xVal)}; ${fmt(yVal)}).`,
        `Line through the origin with slope ${fmt(slope)} at (${fmt(xVal)}, ${fmt(yVal)}).`
      ),
      graph: {
        xMin: 0,
        xMax: Math.max(4, xVal * 1.4),
        yMin: 0,
        yMax: Math.max(10, yVal * 1.35),
        curves: [{ id: 'line_k', fn: (x) => slope * x, label: `y = ${fmt(slope)}·x`, roles: ['given'] }],
        markers: [{ id: 'pt_res', x: xVal, y: yVal, label: `(${fmt(xVal)}; ${fmt(yVal)})`, roles: ['target'], dropToX: true, dropToY: true }],
        step_links: { 1: ['line_k', 'pt_res'] },
      },
      step_links: { 1: ['line_k', 'pt_res'] },
    };
  }

  /* ================= VISUAL SCHEMES FOR ARITHMETIC & PROGRESSIONS ================= */
  if (caseId === 'arith.fraction_of_whole' || caseId === 'arith.percent_of_number') {
    const isPct = caseId === 'arith.percent_of_number';
    const whole = isPct ? (k.base ?? 150) : (k.whole ?? 200);
    const ratio = Math.min(1, Math.max(0, isPct ? (k.percent ?? 20) / 100 : (k.fraction ?? 0.75)));
    const W = 7;
    const partW = W * ratio;
    return {
      kind: 'geometry_plane',
      title: isPct
        ? loc('Доля в процентах', 'Частка у відсотках', 'Percent bar model')
        : loc('Часть от целого', 'Частина від цілого', 'Fraction bar model'),
      alt: loc(
        `Полоска длиной ${fmt(whole)}, выделена доля ${fmt(ratio * 100)}% = ${computed.part}.`,
        `Смужка довжиною ${fmt(whole)}, виділена частка ${fmt(ratio * 100)}% = ${computed.part}.`,
        `Bar representing ${fmt(whole)} with ${fmt(ratio * 100)}% shaded (${computed.part}).`
      ),
      viewBox: [-0.8, -1.3, W + 1.6, 3.8],
      elements: [
        {
          id: 'bar_whole',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: W, y: 0 },
            { x: W, y: 1.3 },
            { x: 0, y: 1.3 },
          ],
          roles: ['given'],
        },
        {
          id: 'bar_part',
          type: 'polygon',
          points: [
            { x: 0, y: 0 },
            { x: partW, y: 0 },
            { x: partW, y: 1.3 },
            { x: 0, y: 1.3 },
          ],
          fill: true,
          roles: ['target'],
        },
        { id: 'lbl_whole', type: 'text', p: { x: W / 2, y: 1.85 }, text: `${isPct ? '100%' : '1'} = ${fmt(whole)}`, roles: ['given'], size: 'sm' },
        { id: 'lbl_part', type: 'text', p: { x: Math.max(0.9, partW / 2), y: 0.65 }, text: `${computed.part}`, roles: ['target'], size: 'md' },
        { id: 'lbl_pct', type: 'text', p: { x: Math.max(0.8, partW / 2), y: -0.55 }, text: isPct ? `${fmt(k.percent ?? 20)}%` : `${fmt(ratio)}`, roles: ['given'], size: 'sm' },
      ],
      step_links: { 1: ['bar_whole', 'bar_part', 'lbl_part'] },
    };
  }

  if (caseId === 'arith.average_two') {
    const a = k.a ?? 4;
    const b = k.b ?? 10;
    const m = (a + b) / 2;
    const lo = Math.min(a, b) - 1.5;
    const hi = Math.max(a, b) + 1.5;
    return {
      kind: 'geometry_plane',
      title: loc('Среднее на числовой оси', 'Середнє на числовій осі', 'Average on the axis'),
      alt: loc(`Точки ${fmt(a)} и ${fmt(b)}, ровно посередине — ${fmt(m)}.`, `Точки ${fmt(a)} і ${fmt(b)}, рівно посередині — ${fmt(m)}.`, `Points ${fmt(a)} and ${fmt(b)} with midpoint ${fmt(m)}.`),
      viewBox: [lo, -1.6, hi - lo, 3.6],
      elements: [
        { id: 'base', type: 'segment', a: { x: lo + 0.4, y: 0 }, b: { x: hi - 0.4, y: 0 }, roles: ['aux'] },
        { id: 'span', type: 'segment', a: { x: a, y: 0.4 }, b: { x: b, y: 0.4 }, roles: ['given'] },
        { id: 't1', type: 'ticks', a: { x: a, y: 0.4 }, b: { x: m, y: 0.4 }, count: 1 },
        { id: 't2', type: 'ticks', a: { x: m, y: 0.4 }, b: { x: b, y: 0.4 }, count: 1 },
        { id: 'pt_a', type: 'point', p: { x: a, y: 0.4 }, label: `${fmt(a)}`, labelOffset: { x: 0, y: -0.75 }, roles: ['given'] },
        { id: 'pt_b', type: 'point', p: { x: b, y: 0.4 }, label: `${fmt(b)}`, labelOffset: { x: 0, y: -0.75 }, roles: ['given'] },
        { id: 'pt_m', type: 'point', p: { x: m, y: 0.4 }, label: `m = ${fmt(m)}`, labelOffset: { x: 0, y: 0.72 }, roles: ['target'] },
      ],
      step_links: { 1: ['span', 'pt_m', 't1', 't2'] },
    };
  }

  if (caseId === 'arith.square' || caseId === 'arith.square_root') {
    const side = caseId === 'arith.square' ? Math.max(1, k.value ?? 7) : Math.sqrt(Math.max(1, k.radicand ?? 81));
    const area = side * side;
    const S = 3.8;
    return {
      kind: 'geometry_plane',
      title: loc('Геометрический смысл квадрата', 'Геометричний зміст квадрата', 'Square area model'),
      alt: loc(
        `Квадрат со стороной ${fmt(side)} и площадью ${fmt(area)}.`,
        `Квадрат зі стороною ${fmt(side)} і площею ${fmt(area)}.`,
        `Square with side ${fmt(side)} and area ${fmt(area)}.`
      ),
      viewBox: [-1.4, -1.2, S + 2.6, S + 2.2],
      elements: [
        { id: 'sq', type: 'polygon', points: [{ x: 0, y: 0 }, { x: S, y: 0 }, { x: S, y: S }, { x: 0, y: S }], fill: true, roles: ['target'] },
        { id: 's_bot', type: 'segment', a: { x: 0, y: 0 }, b: { x: S, y: 0 }, label: fmt(side), labelOffset: { x: 0, y: -0.45 }, roles: [caseId === 'arith.square' ? 'given' : 'target'] },
        { id: 's_right', type: 'segment', a: { x: S, y: 0 }, b: { x: S, y: S }, label: fmt(side), labelOffset: { x: 0.55, y: 0 }, roles: [caseId === 'arith.square' ? 'given' : 'target'] },
        { id: 'lbl_a', type: 'text', p: { x: S / 2, y: S / 2 }, text: `S = ${fmt(area)}`, roles: [caseId === 'arith.square' ? 'target' : 'given'], size: 'md' },
      ],
      step_links: { 1: ['sq', 's_bot', 's_right', 'lbl_a'] },
    };
  }

  if (caseId === 'alg.arithmetic_progression_term' || caseId === 'alg.arithmetic_progression_sum') {
    const a1 = k.a_1 ?? 2;
    const n = Math.min(8, Math.max(2, Math.round(k.n ?? 5)));
    const d = k.d ?? (k.a_n !== undefined ? (k.a_n - a1) / (n - 1) : 3);
    const terms = Array.from({ length: n }, (_, i) => a1 + i * d);
    const maxT = Math.max(...terms.map(Math.abs), 1);
    const elements: PlaneElement[] = [];
    terms.forEach((val, idx) => {
      const h = (val / maxT) * 3.8;
      const x = idx * 1.1;
      elements.push({
        id: `bar_${idx}`,
        type: 'polygon',
        points: [
          { x, y: 0 },
          { x: x + 0.72, y: 0 },
          { x: x + 0.72, y: h },
          { x, y: h },
        ],
        fill: true,
        roles: [idx === n - 1 || caseId === 'alg.arithmetic_progression_sum' ? 'target' : 'given'],
      });
      elements.push({
        id: `lbl_${idx}`,
        type: 'text',
        p: { x: x + 0.36, y: h + 0.38 },
        text: fmt(val),
        roles: [idx === n - 1 ? 'target' : 'given'],
        size: 'sm',
      });
      elements.push({
        id: `idx_${idx}`,
        type: 'text',
        p: { x: x + 0.36, y: -0.42 },
        text: `a${idx + 1}`,
        roles: ['aux'],
        size: 'sm',
      });
    });
    return {
      kind: 'geometry_plane',
      title: loc('Арифметическая прогрессия', 'Арифметична прогресія', 'Arithmetic progression'),
      alt: loc(
        `Столбики первых ${n} членов прогрессии: ${terms.map(fmt).join(', ')}.`,
        `Стовпчики перших ${n} членів прогресії: ${terms.map(fmt).join(', ')}.`,
        `Bar chart of the first ${n} terms: ${terms.map(fmt).join(', ')}.`
      ),
      viewBox: [-0.6, -1.0, n * 1.1 + 0.8, 5.8],
      elements,
      step_links: { 1: elements.map((e) => e.id) },
    };
  }

  if (caseId === 'arith.proportion') {
    const a = k.a ?? 2;
    const b = k.b ?? 3;
    const c = k.c ?? 4;
    const d = a !== 0 ? (b * c) / a : 0;
    const maxV = Math.max(a, b, c, d, 1);
    const bar = (id: string, x: number, val: number, role: 'given' | 'target', label: string): PlaneElement[] => {
      const h = (val / maxV) * 3.5;
      return [
        { id, type: 'polygon', points: [{ x, y: 0 }, { x: x + 0.9, y: 0 }, { x: x + 0.9, y: h }, { x, y: h }], fill: true, roles: [role] },
        { id: `${id}_v`, type: 'text', p: { x: x + 0.45, y: h + 0.38 }, text: fmt(val), roles: [role], size: 'sm' },
        { id: `${id}_k`, type: 'text', p: { x: x + 0.45, y: -0.4 }, text: label, roles: ['aux'], size: 'sm' },
      ];
    };
    return {
      kind: 'geometry_plane',
      title: loc('Пропорция: равенство отношений', 'Пропорція: рівність відношень', 'Proportion comparison'),
      alt: loc(`Сравнение величин ${fmt(a)} : ${fmt(b)} = ${fmt(c)} : ${fmt(d)}.`, `Порівняння величин ${fmt(a)} : ${fmt(b)} = ${fmt(c)} : ${fmt(d)}.`, `Comparing ${fmt(a)} : ${fmt(b)} = ${fmt(c)} : ${fmt(d)}.`),
      viewBox: [-0.6, -1.0, 6.2, 5.4],
      elements: [
        ...bar('ba', 0, a, 'given', 'a'),
        ...bar('bb', 1.2, b, 'given', 'b'),
        { id: 'eq', type: 'text', p: { x: 2.55, y: 1.4 }, text: '=', roles: ['aux'], size: 'md' },
        ...bar('bc', 3.0, c, 'given', 'c'),
        ...bar('bd', 4.2, d, 'target', 'd'),
      ],
      step_links: { 1: ['ba', 'bb', 'bc', 'bd'] },
    };
  }

  return null;
}

/** Mini-illustrations for Reference concept cards (LUMEN_03 §6.6 & §7.6) */
export function buildConceptIllustration(conceptId: string): FigureSpec | null {
  if (conceptId.includes('pythagoras') || conceptId.includes('hypotenuse')) {
    return buildFigureForCase(
      'plan.pythagoras',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 3 }, { symbol: 'b', value: 4 }], unknowns: [{ symbol: 'c' }], requested_outputs: ['c'] },
      { c: '5' }
    );
  }
  if (conceptId.includes('rectangle')) {
    return buildFigureForCase(
      'plan.rectangle_area',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 6 }, { symbol: 'b', value: 4 }], unknowns: [{ symbol: 'S' }], requested_outputs: ['S'] },
      { S: 'a·b' }
    );
  }
  if (conceptId.includes('square_root') || conceptId.includes('power')) {
    return buildFigureForCase(
      'arith.square',
      { problem_id: 'c', domain: 'mathematics', topic: 'arithmetic', level: 'school', language: 'ru', knowns: [{ symbol: 'value', value: 4 }], unknowns: [{ symbol: 'square' }], requested_outputs: ['square'] },
      { square: 'a²' }
    );
  }
  if (conceptId.includes('square')) {
    return buildFigureForCase(
      'plan.square_area',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 4 }], unknowns: [{ symbol: 'S' }], requested_outputs: ['S'] },
      { S: 'a²' }
    );
  }
  if (conceptId.includes('circle')) {
    return buildFigureForCase(
      'plan.circle_area',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'r', value: 5 }], unknowns: [{ symbol: 'S' }], requested_outputs: ['S'] },
      { S: 'π·r²' }
    );
  }
  if (conceptId.includes('triangle')) {
    return buildFigureForCase(
      'plan.triangle_area',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 6 }, { symbol: 'h', value: 4 }], unknowns: [{ symbol: 'S' }], requested_outputs: ['S'] },
      { S: '½ah' }
    );
  }
  if (conceptId.includes('trapezoid')) {
    return buildFigureForCase(
      'plan.trapezoid_area',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 4 }, { symbol: 'b', value: 6 }, { symbol: 'h', value: 4 }], unknowns: [{ symbol: 'S' }], requested_outputs: ['S'] },
      { S: '(a+b)h/2' }
    );
  }
  if (conceptId.includes('trig') || conceptId.includes('sine') || conceptId.includes('cosine')) {
    return buildFigureForCase(
      'plan.sin_ratio',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'opposite', value: 3 }, { symbol: 'hypotenuse', value: 5 }], unknowns: [{ symbol: 'sin_a' }], requested_outputs: ['sin_a'] },
      { sin_a: '3/5' }
    );
  }
  if (conceptId.includes('vector')) {
    return buildFigureForCase(
      'plan.vector_length',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'x', value: 4 }, { symbol: 'y', value: 3 }], unknowns: [{ symbol: 'length' }], requested_outputs: ['length'] },
      { length: '5' }
    );
  }
  if (conceptId.includes('coord') || conceptId.includes('midpoint') || conceptId.includes('distance')) {
    return buildFigureForCase(
      'plan.distance',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_planimetry', level: 'school', language: 'ru', knowns: [{ symbol: 'x_1', value: 0 }, { symbol: 'y_1', value: 0 }, { symbol: 'x_2', value: 3 }, { symbol: 'y_2', value: 4 }], unknowns: [{ symbol: 'd' }], requested_outputs: ['d'] },
      { d: '5' }
    );
  }
  if (conceptId.includes('cube')) {
    return buildFigureForCase(
      'ster.cube_volume',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_stereometry', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 3 }], unknowns: [{ symbol: 'V' }], requested_outputs: ['V'] },
      { V: 'a³' }
    );
  }
  if (conceptId.includes('parallelepiped') || conceptId.includes('prism')) {
    return buildFigureForCase(
      'ster.parallelepiped_volume',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_stereometry', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 2 }, { symbol: 'b', value: 3 }, { symbol: 'c', value: 4 }], unknowns: [{ symbol: 'V' }], requested_outputs: ['V'] },
      { V: 'abc' }
    );
  }
  if (conceptId.includes('cylinder')) {
    return buildFigureForCase(
      'ster.cylinder_volume',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_stereometry', level: 'school', language: 'ru', knowns: [{ symbol: 'r', value: 2 }, { symbol: 'h', value: 5 }], unknowns: [{ symbol: 'V' }], requested_outputs: ['V'] },
      { V: 'πr²h' }
    );
  }
  if (conceptId.includes('cone')) {
    return buildFigureForCase(
      'ster.cone_volume',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_stereometry', level: 'school', language: 'ru', knowns: [{ symbol: 'r', value: 3 }, { symbol: 'h', value: 4 }], unknowns: [{ symbol: 'V' }], requested_outputs: ['V'] },
      { V: '⅓πr²h' }
    );
  }
  if (conceptId.includes('sphere')) {
    return buildFigureForCase(
      'ster.sphere_volume',
      { problem_id: 'c', domain: 'mathematics', topic: 'geometry_stereometry', level: 'school', language: 'ru', knowns: [{ symbol: 'r', value: 3 }], unknowns: [{ symbol: 'V' }], requested_outputs: ['V'] },
      { V: '4/3πr³' }
    );
  }
  if (conceptId.includes('quadratic') || conceptId.includes('vieta')) {
    return buildFigureForCase(
      'alg.quadratic_equation',
      { problem_id: 'c', domain: 'mathematics', topic: 'algebra', level: 'school', language: 'ru', knowns: [], unknowns: [{ symbol: 'x' }], equations: ['x^2 - 5*x + 6 = 0'], requested_outputs: ['x'] },
      {}
    );
  }
  if (conceptId.includes('inequal')) {
    return buildFigureForCase(
      'alg.quadratic_inequality',
      { problem_id: 'c', domain: 'mathematics', topic: 'algebra', level: 'school', language: 'ru', knowns: [], unknowns: [{ symbol: 'x' }], inequalities: ['x^2 - 5*x + 6 > 0'], requested_outputs: ['x'] },
      {}
    );
  }
  if (conceptId.includes('linear')) {
    return buildFigureForCase(
      'alg.linear_root',
      { problem_id: 'c', domain: 'mathematics', topic: 'algebra', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 1 }, { symbol: 'b', value: -2 }], unknowns: [{ symbol: 'x' }], requested_outputs: ['x'] },
      { x: '2' }
    );
  }
  if (conceptId.includes('percent')) {
    return buildFigureForCase(
      'arith.percent_of_number',
      { problem_id: 'c', domain: 'mathematics', topic: 'arithmetic', level: 'school', language: 'ru', knowns: [{ symbol: 'percent', value: 25 }, { symbol: 'base', value: 100 }], unknowns: [{ symbol: 'part' }], requested_outputs: ['part'] },
      { part: '25' }
    );
  }
  if (conceptId.includes('fraction')) {
    return buildFigureForCase(
      'arith.fraction_of_whole',
      { problem_id: 'c', domain: 'mathematics', topic: 'arithmetic', level: 'school', language: 'ru', knowns: [{ symbol: 'whole', value: 100 }, { symbol: 'fraction', value: 0.75 }], unknowns: [{ symbol: 'part' }], requested_outputs: ['part'] },
      { part: '75' }
    );
  }
  if (conceptId.includes('proportion') || conceptId.includes('ratio')) {
    return buildFigureForCase(
      'arith.proportion',
      { problem_id: 'c', domain: 'mathematics', topic: 'arithmetic', level: 'school', language: 'ru', knowns: [{ symbol: 'a', value: 2 }, { symbol: 'b', value: 3 }, { symbol: 'c', value: 4 }], unknowns: [{ symbol: 'd' }], requested_outputs: ['d'] },
      { d: '6' }
    );
  }
  if (conceptId.includes('progression')) {
    return buildFigureForCase(
      'alg.arithmetic_progression_term',
      { problem_id: 'c', domain: 'mathematics', topic: 'algebra', level: 'school', language: 'ru', knowns: [{ symbol: 'a_1', value: 2 }, { symbol: 'n', value: 5 }, { symbol: 'd', value: 2 }], unknowns: [{ symbol: 'a_n' }], requested_outputs: ['a_n'] },
      { a_n: '10' }
    );
  }
  return null;
}
