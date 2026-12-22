import type { Lang, LocalizedText, TopicId } from '../types/lumen';

const loc = (ru: string, uk: string, en: string): LocalizedText => ({ ru, uk, en });

export type CustomTopicId = 'arithmetic' | 'algebra' | 'geometry_planimetry' | 'geometry_stereometry';

export interface CustomSubjectConfig {
  id: 'mathematics';
  label: LocalizedText;
  topics: CustomTopicId[];
  supportsUnits: boolean;
  /** Future wave-2 subjects (physics: m/s, N, J, V, A; chemistry: mol, g, L, reaction) attach here */
}

export const CUSTOM_SUBJECTS: CustomSubjectConfig[] = [
  {
    id: 'mathematics',
    label: loc('Математика', 'Математика', 'Mathematics'),
    topics: ['arithmetic', 'algebra', 'geometry_planimetry', 'geometry_stereometry'],
    supportsUnits: true,
  },
];

export interface VarDictEntry {
  symbol: string;
  desc: LocalizedText;
  defaultUnit?: string;
  exampleValue?: string;
}

export interface UnitOption {
  value: string;
  label: string;
}

export interface CustomKnownRow {
  id: string;
  symbol: string;
  value: string;
  unit: string;
}

export interface CustomTaskDraft {
  id?: string;
  title: string;
  subject: 'mathematics';
  topic: CustomTopicId;
  knowns: CustomKnownRow[];
  find: string;
  equations: string;
  inequalities: string;
}

export interface SavedCustomTask extends CustomTaskDraft {
  id: string;
  savedAt: string; // ISO date
}

export interface CustomExamplePreset {
  id: string;
  label: LocalizedText;
  formulaPreview?: string;
  draft: Omit<CustomTaskDraft, 'id'>;
}

export const TOPIC_UNITS: Record<CustomTopicId, UnitOption[]> = {
  arithmetic: [{ value: '', label: '—' }, { value: '%', label: '%' }],
  algebra: [{ value: '', label: '—' }],
  geometry_planimetry: [
    { value: '', label: '—' },
    { value: 'см', label: 'см' },
    { value: 'м', label: 'м' },
    { value: 'мм', label: 'мм' },
    { value: 'дм', label: 'дм' },
    { value: '°', label: '°' },
    { value: 'см²', label: 'см²' },
    { value: 'м²', label: 'м²' },
  ],
  geometry_stereometry: [
    { value: '', label: '—' },
    { value: 'см', label: 'см' },
    { value: 'м', label: 'м' },
    { value: 'мм', label: 'мм' },
    { value: 'см²', label: 'см²' },
    { value: 'см³', label: 'см³' },
    { value: 'м³', label: 'м³' },
  ],
};

export const TOPIC_VARIABLES: Record<CustomTopicId, VarDictEntry[]> = {
  arithmetic: [
    { symbol: 'a', desc: loc('Первое число', 'Перше число', 'First number'), exampleValue: '12' },
    { symbol: 'b', desc: loc('Второе число', 'Друге число', 'Second number'), exampleValue: '18' },
    { symbol: 'c', desc: loc('Третье число', 'Третє число', 'Third number'), exampleValue: '4' },
    { symbol: 'whole', desc: loc('Целое число', 'Ціле число', 'Whole value'), exampleValue: '200' },
    { symbol: 'p', desc: loc('Процент (%)', 'Відсоток (%)', 'Percentage (%)'), defaultUnit: '%', exampleValue: '15' },
    { symbol: 'num', desc: loc('Числитель дроби', 'Чисельник дробу', 'Numerator'), exampleValue: '3' },
    { symbol: 'den', desc: loc('Знаменатель дроби', 'Знаменник дробу', 'Denominator'), exampleValue: '4' },
    { symbol: 'part', desc: loc('Часть числа', 'Частина числа', 'Part of whole') },
    { symbol: 'avg', desc: loc('Среднее арифметическое', 'Середнє арифметичне', 'Arithmetic mean') },
  ],
  algebra: [
    { symbol: 'x', desc: loc('Неизвестная переменная', 'Невідома змінна', 'Unknown variable') },
    { symbol: 'x_1', desc: loc('Первый корень уравнения', 'Перший корінь рівняння', 'First root') },
    { symbol: 'x_2', desc: loc('Второй корень уравнения', 'Другий корінь рівняння', 'Second root') },
    { symbol: 'y', desc: loc('Зависимая переменная', 'Залежна змінна', 'Dependent variable') },
    { symbol: 'a', desc: loc('Старший коэффициент', 'Старший коефіцієнт', 'Leading coefficient'), exampleValue: '1' },
    { symbol: 'b', desc: loc('Второй коэффициент', 'Другий коефіцієнт', 'Linear coefficient'), exampleValue: '-5' },
    { symbol: 'c', desc: loc('Свободный член', 'Вільний член', 'Constant term'), exampleValue: '6' },
    { symbol: 'D', desc: loc('Дискриминант', 'Дискримінант', 'Discriminant') },
    { symbol: 'k', desc: loc('Коэффициент пропорции', 'Коефіцієнт пропорції', 'Slope / factor'), exampleValue: '2' },
    { symbol: 'sum', desc: loc('Сумма корней', 'Сума коренів', 'Sum of roots') },
    { symbol: 'prod', desc: loc('Произведение корней', 'Добуток коренів', 'Product of roots') },
  ],
  geometry_planimetry: [
    { symbol: 'a', desc: loc('Катет / основание / сторона', 'Катет / основа / сторона', 'Leg / base / side'), defaultUnit: 'см', exampleValue: '3' },
    { symbol: 'b', desc: loc('Второй катет / ширина', 'Другий катет / ширина', 'Second leg / width'), defaultUnit: 'см', exampleValue: '4' },
    { symbol: 'c', desc: loc('Гипотенуза / третья сторона', 'Гіпотенуза / третя сторона', 'Hypotenuse / side'), defaultUnit: 'см', exampleValue: '5' },
    { symbol: 'h', desc: loc('Высота фигуры', 'Висота фігури', 'Height'), defaultUnit: 'см', exampleValue: '6' },
    { symbol: 'r', desc: loc('Радиус окружности', 'Радіус кола', 'Radius'), defaultUnit: 'см', exampleValue: '5' },
    { symbol: 'S', desc: loc('Площадь фигуры', 'Площа фігури', 'Area'), defaultUnit: 'см²' },
    { symbol: 'P', desc: loc('Периметр фигуры', 'Периметр фігури', 'Perimeter'), defaultUnit: 'см' },
    { symbol: 'L', desc: loc('Длина окружности', 'Довжина кола', 'Circumference'), defaultUnit: 'см' },
  ],
  geometry_stereometry: [
    { symbol: 'a', desc: loc('Ребро / длина основания', 'Ребро / довжина основи', 'Edge / length'), defaultUnit: 'см', exampleValue: '4' },
    { symbol: 'b', desc: loc('Ширина основания', 'Ширина основи', 'Base width'), defaultUnit: 'см', exampleValue: '3' },
    { symbol: 'c', desc: loc('Высота параллелепипеда', 'Висота паралелепіпеда', 'Prism height'), defaultUnit: 'см', exampleValue: '5' },
    { symbol: 'r', desc: loc('Радиус основания / шара', 'Радіус основи / кулі', 'Radius'), defaultUnit: 'см', exampleValue: '3' },
    { symbol: 'h', desc: loc('Высота цилиндра / конуса', 'Висота циліндра / конуса', 'Height'), defaultUnit: 'см', exampleValue: '6' },
    { symbol: 'V', desc: loc('Объём тела', 'Об’єм тіла', 'Volume'), defaultUnit: 'см³' },
    { symbol: 'S', desc: loc('Площадь поверхности', 'Площа поверхні', 'Surface area'), defaultUnit: 'см²' },
  ],
};

export interface TopicRuleCard {
  id: string;
  name: LocalizedText;
  formula: string;
}

export const TOPIC_CAPABILITIES: Record<CustomTopicId, TopicRuleCard[]> = {
  arithmetic: [
    { id: 'pct', name: loc('Процент от числа', 'Відсоток від числа', 'Percent of number'), formula: 'part = whole * p / 100' },
    { id: 'frac', name: loc('Дробь от числа', 'Дріб від числа', 'Fraction of number'), formula: 'part = whole * num / den' },
    { id: 'avg', name: loc('Среднее двух чисел', 'Середнє двох чисел', 'Average of two'), formula: 'avg = (a + b) / 2' },
    { id: 'sqrt', name: loc('Квадратный корень', 'Квадратний корінь', 'Square root'), formula: 'c = sqrt(a)' },
  ],
  algebra: [
    { id: 'quad', name: loc('Квадратное уравнение', 'Квадратне рівняння', 'Quadratic equation'), formula: 'a*x^2 + b*x + c = 0' },
    { id: 'lin', name: loc('Линейное уравнение', 'Лінійне рівняння', 'Linear equation'), formula: 'a*x + b = c' },
    { id: 'ineq', name: loc('Линейное неравенство', 'Лінійна нерівність', 'Linear inequality'), formula: 'a*x + b > 0' },
    { id: 'vieta', name: loc('Теорема Виета', 'Теорема Вієта', 'Vieta’s formulas'), formula: 'x_1 + x_2 = -b/a' },
  ],
  geometry_planimetry: [
    { id: 'pyth', name: loc('Теорема Пифагора', 'Теорема Піфагора', 'Pythagorean theorem'), formula: 'c = sqrt(a^2 + b^2)' },
    { id: 'tri_s', name: loc('Площадь треугольника', 'Площа трикутника', 'Triangle area'), formula: 'S = a * h / 2' },
    { id: 'rect_s', name: loc('Площадь прямоугольника', 'Площа прямокутника', 'Rectangle area'), formula: 'S = a * b' },
    { id: 'circ_s', name: loc('Площадь круга', 'Площа круга', 'Circle area'), formula: 'S = pi * r^2' },
    { id: 'circ_l', name: loc('Длина окружности', 'Довжина кола', 'Circumference'), formula: 'L = 2 * pi * r' },
  ],
  geometry_stereometry: [
    { id: 'cube_v', name: loc('Объём куба', 'Об’єм куба', 'Cube volume'), formula: 'V = a^3' },
    { id: 'cube_s', name: loc('Площадь поверхности куба', 'Площа поверхні куба', 'Cube surface area'), formula: 'S = 6 * a^2' },
    { id: 'box_v', name: loc('Объём параллелепипеда', 'Об’єм паралелепіпеда', 'Box volume'), formula: 'V = a * b * c' },
    { id: 'cyl_v', name: loc('Объём цилиндра', 'Об’єм циліндра', 'Cylinder volume'), formula: 'V = pi * r^2 * h' },
    { id: 'cone_v', name: loc('Объём конуса', 'Об’єм конуса', 'Cone volume'), formula: 'V = pi * r^2 * h / 3' },
    { id: 'sph_v', name: loc('Объём шара', 'Об’єм кулі', 'Sphere volume'), formula: 'V = 4 * pi * r^3 / 3' },
  ],
};

export const EXAMPLE_PRESETS: CustomExamplePreset[] = [
  {
    id: 'ex_pythagoras',
    label: loc('Теорема Пифагора', 'Теорема Піфагора', 'Pythagoras'),
    formulaPreview: 'c = sqrt(a^2 + b^2)',
    draft: {
      title: 'Гипотенуза треугольника (3 и 4 см)',
      subject: 'mathematics',
      topic: 'geometry_planimetry',
      knowns: [
        { id: 'r1', symbol: 'a', value: '3', unit: 'см' },
        { id: 'r2', symbol: 'b', value: '4', unit: 'см' },
      ],
      find: 'c',
      equations: '',
      inequalities: '',
    },
  },
  {
    id: 'ex_circle_area',
    label: loc('Площадь круга', 'Площа круга', 'Circle area'),
    formulaPreview: 'S = pi * r^2',
    draft: {
      title: 'Площадь круга радиуса 5 см',
      subject: 'mathematics',
      topic: 'geometry_planimetry',
      knowns: [{ id: 'r1', symbol: 'r', value: '5', unit: 'см' }],
      find: 'S',
      equations: '',
      inequalities: '',
    },
  },
  {
    id: 'ex_quad',
    label: loc('Квадратное уравнение', 'Квадратне рівняння', 'Quadratic eq.'),
    formulaPreview: 'x^2 - 5*x + 6 = 0',
    draft: {
      title: 'Квадратное уравнение x² − 5x + 6 = 0',
      subject: 'mathematics',
      topic: 'algebra',
      knowns: [],
      find: 'x_1, x_2',
      equations: 'x^2 - 5*x + 6 = 0',
      inequalities: '',
    },
  },
  {
    id: 'ex_ineq',
    label: loc('Линейное неравенство', 'Лінійна нерівність', 'Linear inequality'),
    formulaPreview: '3*x - 6 > 0',
    draft: {
      title: 'Неравенство 3x − 6 > 0',
      subject: 'mathematics',
      topic: 'algebra',
      knowns: [],
      find: 'x',
      equations: '',
      inequalities: '3*x - 6 > 0',
    },
  },
  {
    id: 'ex_linear',
    label: loc('Линейное уравнение', 'Лінійне рівняння', 'Linear eq.'),
    formulaPreview: '2*x + 4 = 12',
    draft: {
      title: 'Уравнение 2x + 4 = 12',
      subject: 'mathematics',
      topic: 'algebra',
      knowns: [],
      find: 'x',
      equations: '2*x + 4 = 12',
      inequalities: '',
    },
  },
  {
    id: 'ex_percent',
    label: loc('Процент от числа', 'Відсоток від числа', 'Percent of number'),
    formulaPreview: 'whole * p / 100',
    draft: {
      title: '15% от 240',
      subject: 'mathematics',
      topic: 'arithmetic',
      knowns: [
        { id: 'r1', symbol: 'whole', value: '240', unit: '' },
        { id: 'r2', symbol: 'p', value: '15', unit: '%' },
      ],
      find: 'part',
      equations: '',
      inequalities: '',
    },
  },
  {
    id: 'ex_avg',
    label: loc('Среднее двух чисел', 'Середнє двох чисел', 'Average of two'),
    formulaPreview: '(a + b) / 2',
    draft: {
      title: 'Среднее чисел 14 и 26',
      subject: 'mathematics',
      topic: 'arithmetic',
      knowns: [
        { id: 'r1', symbol: 'a', value: '14', unit: '' },
        { id: 'r2', symbol: 'b', value: '26', unit: '' },
      ],
      find: 'avg',
      equations: '',
      inequalities: '',
    },
  },
  {
    id: 'ex_cube',
    label: loc('Объём куба', 'Об’єм куба', 'Cube volume'),
    formulaPreview: 'V = a^3',
    draft: {
      title: 'Объём куба с ребром 4 см',
      subject: 'mathematics',
      topic: 'geometry_stereometry',
      knowns: [{ id: 'r1', symbol: 'a', value: '4', unit: 'см' }],
      find: 'V',
      equations: '',
      inequalities: '',
    },
  },
  {
    id: 'ex_cylinder',
    label: loc('Объём цилиндра', 'Об’єм циліндра', 'Cylinder volume'),
    formulaPreview: 'V = pi * r^2 * h',
    draft: {
      title: 'Объём цилиндра (r = 3, h = 7)',
      subject: 'mathematics',
      topic: 'geometry_stereometry',
      knowns: [
        { id: 'r1', symbol: 'r', value: '3', unit: 'см' },
        { id: 'r2', symbol: 'h', value: '7', unit: 'см' },
      ],
      find: 'V',
      equations: '',
      inequalities: '',
    },
  },
];

export const SEED_SAVED_TASKS: SavedCustomTask[] = [
  {
    id: 'seed_1',
    title: 'Гипотенуза прямоугольного треугольника',
    subject: 'mathematics',
    topic: 'geometry_planimetry',
    knowns: [
      { id: 's1a', symbol: 'a', value: '3', unit: 'см' },
      { id: 's1b', symbol: 'b', value: '4', unit: 'см' },
    ],
    find: 'c',
    equations: '',
    inequalities: '',
    savedAt: '2026-12-19',
  },
  {
    id: 'seed_2',
    title: 'Корни квадратного уравнения',
    subject: 'mathematics',
    topic: 'algebra',
    knowns: [],
    find: 'x_1, x_2',
    equations: 'x^2 - 5*x + 6 = 0',
    inequalities: '',
    savedAt: '2026-12-18',
  },
  {
    id: 'seed_3',
    title: 'Область решений неравенства',
    subject: 'mathematics',
    topic: 'algebra',
    knowns: [],
    find: 'x',
    equations: '',
    inequalities: '3*x - 6 > 0',
    savedAt: '2026-12-16',
  },
  {
    id: 'seed_4',
    title: 'Объём цилиндра для макета',
    subject: 'mathematics',
    topic: 'geometry_stereometry',
    knowns: [
      { id: 's4a', symbol: 'r', value: '3', unit: 'см' },
      { id: 's4b', symbol: 'h', value: '7', unit: 'см' },
    ],
    find: 'V',
    equations: '',
    inequalities: '',
    savedAt: '2026-12-14',
  },
];

export const CUSTOM_STORAGE_KEY = 'lumen.customTasks.v1';

export function getTopicNameSimple(topic: TopicId, lang: Lang): string {
  const map: Record<string, LocalizedText> = {
    arithmetic: loc('Арифметика', 'Арифметика', 'Arithmetic'),
    algebra: loc('Алгебра', 'Алгебра', 'Algebra'),
    geometry_planimetry: loc('Планиметрия', 'Планіметрія', 'Plane Geometry'),
    geometry_stereometry: loc('Стереометрия', 'Стереометрія', 'Solid Geometry'),
  };
  return (map[topic]?.[lang] ?? topic);
}
