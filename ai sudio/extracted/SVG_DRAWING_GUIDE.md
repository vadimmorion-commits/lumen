# Руководство по рисовке SVG-схем для LUMEN (инструкция для агента)

Этот документ задаёт единый стандарт создания детерминированных векторных иллюстраций (`FigureSpec`) для новых задач по математике, физике и химии в LUMEN.

## 1. Ненарушимые принципы

1. **Никакого ИИ, растра и внешних ресурсов.** Все схемы строятся чистыми функциями TypeScript из формальной модели `ProblemModel` (`knowns`, `unknowns`, вычисленные значения). Запрещены PNG/JPEG, внешние шрифты, 3D-библиотеки и сетевые вызовы.
2. **Единый источник истины.** Координаты, длины векторов, углы, фокусные расстояния, балансы атомов и высоты столбцов всегда **вычисляются** из текущих значений параметров (`paramOverrides`). При изменении слайдера схема перерисовывается без рассинхронизации.
3. **Только CSS-токены темы.** Никаких захардкоженных `#hex` в компонентах. Это гарантирует контраст ≥ 4.5:1 в светлой и тёмной темах и корректный экспорт SVG через `FigureViewport`.
4. **Двойное кодирование (Dual-coding).** Не полагайтесь только на цвет:
   - `given` — сплошная линия `var(--ink-line)` + подпись значения;
   - `target` — акцент `var(--accent)` + утолщённый штрих / заливка + подпись;
   - `aux` — пунктир `strokeDasharray="5 4"` + `var(--ink-line-aux)`;
   - `derived` — `var(--highlight)` + маркер / формульная метка;
   - `error` — `var(--danger)` + пунктир или маркер проверки.
5. **Связь шагов с рисунком (`step_links`).** Каждый шаг в `StepTrace.visual_elements` должен ссылаться на реальные `id` элементов схемы, а `figure.step_links` зеркалить отображение `{ [step_id]: string[] }`.
6. **Доступность и читаемость подписей.**
   - Обязательны локализованные `figure.title` и `figure.alt` (`{ ru, uk, en }`).
   - `FigureViewport` оборачивает схему в `<figure role="img" aria-label={alt}>`.
   - Подписи поверх линий получают обводку-ореол: `paintOrder="stroke" stroke="var(--fig-bg)" strokeWidth={3–4}`.
   - Все шрифты берутся из `var(--font-mono)` (числа/формулы/единицы) и `var(--font-display)` (заголовки).

## 2. Токены палитры (из `src/index.css`)

| Токен | Назначение в SVG |
| --- | --- |
| `--fig-bg` | Фон чертёжной поверхности и ореол под текстом (`stroke`) |
| `--fig-grid` / `--fig-grid-major` | Миллиметровая сетка |
| `--surface` / `--surface-2` | Карточки реагентов, таблицы, блоки тел |
| `--border` / `--border-strong` | Рамки таблиц и вспомогательных узлов |
| `--ink-line` | Основные линии чертежа, контуры тел, провода |
| `--ink-line-soft` | Стрелки связей, размерные выноски, оси |
| `--ink-line-aux` | Пунктирные вспомогательные построения, нормали, проекции |
| `--accent` / `--accent-soft` | Искомая величина (`target`), фокусные точки, выделенные подписи |
| `--highlight` / `--highlight-soft` | Выведенные элементы (`derived`), активная подсветка шага |
| `--ok` / `--ok-soft` | Проверено / сбалансировано (`balanced: true`) |
| `--warn` | Ограничивающий реагент / предупреждение |
| `--danger` / `--danger-soft` | Ошибка / дисбаланс / несовпадение в тренировке |
| `--text` / `--muted` | Основной и вторичный текст |

> При добавлении нового токена в `src/index.css` обязательно добавьте его в массив `vars` функции `handleExportSvg` в `src/components/figures/FigureViewport.tsx`, иначе при скачивании `.svg` он не раскроется.

## 3. Системы координат и размеры `viewBox`

- **Математика (Y вверх):** `geometry_plane` и `function_graph` используют декартовы координаты (ось Y направлена вверх), проекцию в SVG-пиксели выполняют сами рендереры (`GeometryPlaneSvg`, `FunctionGraphSvg`).
- **Физика и химия (Y вниз, SVG px):** `force_diagram`, `circuit`, `optics_ray`, `molecule`, `reaction_scheme`, `stoich_table` работают в обычных SVG-координатах (ось Y вниз).
- **Рекомендуемый `viewBox`:** ширина `420–560`, высота `240–300` (пример: `[0, 0, 480, 260]` для физики, `[0, 0, 520, 250]` для схем реакций и ICE-таблиц). Схема должна быть читаема как на телефоне `360px`, так и на проекторе `1440px`.
- **Отступы (safe margins):** минимум `28–36 px` от краёв `viewBox` до любых подписей и наконечников стрелок.
- **Толщины штрихов:** сетка `0.6–0.8`, оси/вспомогательные `1.1–1.4`, основные контуры `1.8–2.2`, акцентированные/выбранные `2.6–3.2`.

## 4. Каталог всех 12 типов схем (`FigureKind`)

### Математика (6 типов)

| `kind` | Рендерер | Когда использовать |
| --- | --- | --- |
| `geometry_plane` | `src/components/figures/GeometryPlaneSvg.tsx` | Треугольники, окружности, углы, векторы на плоскости, доли/пропорции |
| `solid_3d` | `src/components/figures/Solid3dSvg.tsx` | Куб, параллелепипед, цилиндр, конус, шар (с вращением мышью/тачем) |
| `function_graph` | `src/components/figures/FunctionGraphSvg.tsx` | Линейные, квадратичные, дробные уравнения и системы |
| `number_line` | `src/components/figures/NumberLineSvg.tsx` | Линейные и квадратные неравенства, интервалы знаков |
| `solution_map` | `src/components/figures/SolutionMapSvg.tsx` | Граф «Дано → Шаг → Проверка → Ответ» или точка остановки |
| `concept_map` | `src/components/figures/ConceptMapSvg.tsx` | Связи понятий в справочнике |

### Физика и химия (6 типов, живые эталоны в `src/engine/physicsChemistry.ts`)

#### 1. `force_diagram` — диаграмма сил (`ForceDiagramSvg.tsx`)
Эталонные задачи: `phys.incline_forces` (наклонная плоскость), `phys.resultant_two_forces` (параллелограмм сил).

```ts
forceDiagram: {
  mode: 'incline', // 'incline' | 'resultant'
  viewBox: [0, 0, 480, 270],
  angleDeg: alpha, // для mode: 'incline' рисует клин, штриховку и дугу угла
  bodyRect: { x: bx, y: by, w: 58, h: 36, rotateDeg: -alpha, label: `m=${m}` },
  auxLines: [
    { id: 'proj_y', x1: cx, y1: cy, x2: cx + px, y2: cy + py, dashed: true, label: 'mg·cos α' },
  ],
  vectors: [
    { id: 'vec_mg', ox: cx, oy: cy, dx: 0, dy: lenMg, label: `mg = ${fmt(mg)} N`, roles: ['given'] },
    { id: 'vec_N',  ox: cx, oy: cy, dx: nx, dy: ny, label: `N = ${fmt(N)} N`, roles: ['derived'] },
    { id: 'vec_a',  ox: cx, oy: cy, dx: ax, dy: ay, label: `a = ${fmt(a)} m/s²`, roles: ['target'] },
  ],
  angleLabel: { cx: 88, cy: 232, deg: alpha, text: `${alpha}°` },
}
```
Правила:
- Все векторы исходят из центра масс `(cx, cy)` (или точки приложения).
- Длины масштабируйте пропорционально модулям сил, но ограничивайте диапазон (`clamp`, например `36..105 px`), чтобы стрелка не выходила за `viewBox`.
- Для `mode: 'resultant'` стройте параллелограмм пунктирными `auxLines` от концов `F₁` и `F₂` к концу равнодействующей `R`.

#### 2. `circuit` — электрическая цепь (`CircuitSvg.tsx`)
Эталонные задачи: `phys.ohm_circuit` (последовательная цепь с амперметром и вольтметром), `phys.parallel_resistors` (две ветви).

```ts
circuit: {
  mode: 'ohm', // 'ohm' | 'parallel'
  wires: [
    { id: 'w_top', d: 'M 90 100 L 390 100', roles: ['given'] },
    // ... остальные провода прямоугольного контура
  ],
  components: [
    { id: 'bat', type: 'battery',   x: 90,  y: 150, label: `U = ${U} V`, horizontal: false, roles: ['given'] },
    { id: 'res', type: 'resistor',  x: 240, y: 100, label: `R = ${R} Ω`, horizontal: true, roles: ['given'] },
    { id: 'amm', type: 'ammeter',   x: 340, y: 100, label: 'A', sublabel: `${I} A`, roles: ['target'] },
    { id: 'vol', type: 'voltmeter', x: 240, y: 190, label: 'V', sublabel: `${U} V`, roles: ['derived'] },
  ],
  currentArrows: [
    { id: 'arr_i', x: 165, y: 100, dir: 'right', label: 'I' },
  ],
}
```
Правила:
- Символы строятся строго ортогонально (проводники только под `0°/90°`, IEC-прямоугольник для резистора).
- Точки ветвления обозначайте компонентом `{ type: 'node', x, y }`.
- Направление тока `I` (от `+` к `−`) указывайте через `currentArrows`.

#### 3. `optics_ray` — геометрическая оптика (`OpticsRaySvg.tsx`)
Эталонные задачи: `phys.converging_lens` (собирающая линза), `phys.snell_refraction` (закон Снеллиуса и ПВО).

```ts
optics: {
  mode: 'lens', // или 'snell'
  focalPx: fPx,
  objectDistPx: dPx,
  objectHeightPx: hPx,
  imageDistPx: imgPx,     // null, если d === F
  imageHeightPx: imgHPx,
  rays: [
    { id: 'ray_par', points: [[objX, objTopY], [cx, objTopY], [imgX, imgTopY]], roles: ['given'], arrowMid: true },
    { id: 'ray_ctr', points: [[objX, objTopY], [cx, cy], [imgX, imgTopY]], roles: ['derived'], arrowMid: true },
  ],
  labels: [
    { id: 'lbl_F', x: cx - fPx, y: cy + 20, text: 'F', anchor: 'middle', roles: ['aux'] },
  ],
}
```
Правила:
- Для `lens`: обязательны два ключевых луча — параллельный главной оси (после линзы через `F`) и через оптический центр. Для мнимого изображения (`d < F`) рисуйте продолжения пунктиром (`dashed: true`).
- Для `snell`: всегда рисуйте нормаль пунктиром, задавайте `n1`, `n2`, `angleInDeg`, `angleOutDeg` (`null` при полном внутреннем отражении `totalInternalReflection: true`).

#### 4. `molecule` — структура молекулы (`MoleculeSvg.tsx`)
Эталонные задачи: `chem.water_molecule` (угловая `H₂O`), `chem.co2_molecule` (линейная `CO₂` с двойными связями), `chem.methane_molecule` (тетраэдр `CH₄` с клиновидной/штриховой стереохимией).

```ts
molecule: {
  formula: 'H₂O',
  geometryLabel: 'Bent · 104.5°',
  dipoleLabel: 'μ ≠ 0 (polar)',
  atoms: [
    { id: 'O',  element: 'O', x: 240, y: 118, radius: 22, charge: 'δ⁻', lonePairs: [-55, -125], roles: ['given'] },
    { id: 'H1', element: 'H', x: 158, y: 184, radius: 16, charge: 'δ⁺', roles: ['given'] },
    { id: 'H2', element: 'H', x: 322, y: 184, radius: 16, charge: 'δ⁺', roles: ['given'] },
  ],
  bonds: [
    { id: 'b1', from: 'O', to: 'H1', order: 1, stereo: 'solid', label: '0.96 Å', roles: ['derived'] },
    { id: 'b2', from: 'O', to: 'H2', order: 1, stereo: 'solid', roles: ['derived'] },
  ],
  angleArc: { id: 'ang', vertexId: 'O', aId: 'H1', bId: 'H2', label: '104.5°', radius: 44 },
}
```
Правила:
- `order: 1 | 2 | 3` задаёт одинарную, двойную или тройную связь.
- `stereo: 'solid' | 'wedge' | 'dash'` — для 3D-геометрии (например, тетраэдр `CH₄`).
- `lonePairs` задаются углами в градусах вокруг центра атома.

#### 5. `reaction_scheme` — схема реакции с балансом атомов (`ReactionSchemeSvg.tsx`)
Эталонные задачи: `chem.hydrogen_combustion` (`2H₂ + O₂ → 2H₂O`), `chem.neutralization` (`HCl + NaOH → NaCl + H₂O`).

```ts
reaction: {
  equation: '2H₂ + O₂ → 2H₂O',
  conditionLabel: 't° / spark',
  transferNote: 'ΔH = −572 kJ/mol',
  reactants: [
    { id: 'r_h2', coeff: 2, formula: 'H₂', label: '4 g', miniAtoms: [{ el: 'H', count: 4 }], roles: ['given'] },
    { id: 'r_o2', coeff: 1, formula: 'O₂', label: '32 g', miniAtoms: [{ el: 'O', count: 2 }], roles: ['given'] },
  ],
  products: [
    { id: 'p_h2o', coeff: 2, formula: 'H₂O', label: '36 g', miniAtoms: [{ el: 'H', count: 4 }, { el: 'O', count: 2 }], roles: ['target'] },
  ],
  atomBalance: [
    { element: 'H', left: 4, right: 4, balanced: true },
    { element: 'O', left: 2, right: 2, balanced: true },
  ],
}
```
Правила:
- `atomBalance` всегда считается программно по стехиометрическим коэффициентам (не хардкодится!).
- При `balanced: false` рендерер автоматически подсвечивает строку цветом `--danger` и меткой дисбаланса.

#### 6. `stoich_table` — стехиометрическая диаграмма ICE (`StoichTableSvg.tsx`)
Эталонная задача: `chem.limiting_reagent` (ограничивающий реагент и выход `H₂O`).

```ts
stoich: {
  equation: '2H₂ + O₂ → 2H₂O',
  limitingFormula: 'H₂',
  productFormula: 'H₂O',
  maxVal: Math.max(nH2, nO2, nH2O_out, 1),
  rows: [
    { id: 'row_h2',  formula: 'H₂',  initial: nH2, used: usedH2, final: remH2, unit: 'mol', isLimiting: isH2Limiting, roles: [isH2Limiting ? 'target' : 'given'] },
    { id: 'row_o2',  formula: 'O₂',  initial: nO2, used: usedO2, final: remO2, unit: 'mol', isLimiting: !isH2Limiting, roles: [!isH2Limiting ? 'target' : 'given'] },
    { id: 'row_h2o', formula: 'H₂O', initial: 0,   used: 0,      final: out,   unit: 'mol', isProduct: true, roles: ['derived'] },
  ],
}
```
Правила:
- `maxVal` обязательно вычисляется из максимума всех `initial` и `final`, минимум `1`.
- Помечайте ровно один ограничивающий реагент (`isLimiting: true`) — при равенстве указывайте стехиометрическое соотношение.

## 5. Пошаговый чек-лист добавления новой задачи с SVG

1. **Тип схемы:** используйте один из 12 `FigureKind`. Если нужен новый тип — сначала добавьте интерфейс в `src/types/lumen.ts`, создайте компонент в `src/components/figures/`, подключите его в `FigureViewport.tsx` и `SubjectIcons.tsx`.
2. **Данные и заголовок:** добавьте `GoldenCase` (с `id`, `model`, `expected_status`, `required_levels`) и локализованный заголовок `{ ru, uk, en }`.
3. **Решатель + A–D проверки:** реализуйте вычисление, поддержку `paramOverrides`, `editableParams` и минимум 4 проверки (A — размерности/предусловия, B — цепочка шагов, C — подстановка в исходный закон, D — независимый метод).
4. **Сборка `FigureSpec`:** верните валидный `figure` с `title`, `alt`, `step_links` и ролями элементов.
5. **Интеграция в реестр:** убедитесь, что `getCaseFigureKind(id)`, `getCaseTitle(case)`, `solveCase(id)` и `GOLDEN_CASES` видят новую задачу.
6. **i18n-паритет:** если добавили новые ключи в `src/i18n/translations.ts`, пропишите их с отступом в 2 пробела во всех трёх блоках (`RU`, `UK`, `EN`).
7. **Проверка качества перед сдачей:**
   - `node scripts/check-i18n.mjs` — 0 пропущенных ключей.
   - Прогон всех задач через `npx tsx`: нет исключений, нет `null`-схем там, где рисунок обязателен, нет `NaN` в координатах.
   - Сборка и проверка типов (`npm run build` + `tsc --noEmit`).
   - Визуальный контроль обеих тем (`light` / `dark`), `360px` / `1440px` и экспорта `.svg`.
