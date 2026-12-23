# Покрытие базы знаний LUMEN

Матрица предметов и тем: правила, golden-кейсы, задачи с вариациями, статус. Обновляется по мере блоков планов `.mlai/plans/2026-12-21-physics-chemistry-plan.md`, `.mlai/plans/2026-12-21-problem-inputs-and-corpus-plan.md`, `.mlai/plans/2026-12-22-physics-magnetism-relativity-particles-plan.md` и `.mlai/plans/2026-12-23-curriculum-expansion-plan.md`.

## Математика (волны 1–3)

| Тема | Правил | Golden | Задач с вариациями | Статус |
| --- | --- | --- | --- | --- |
| Арифметика (`arithmetic`) | 7 | 8 | 8 | готово |
| Алгебра (`algebra`) | 10 | 18 | 8 | готово |
| Планиметрия (`geometry_planimetry`) | 18 | 18 | 14 | готово |
| Стереометрия (`geometry_stereometry`, подтемы `cylinder` и `cone`) | 9 | 9 | 12 | готово |
| Дроби (`fractions`) | 5 | 10 | 5 | готово |
| Проценты (`percent`) | 5 | 10 | 5 | готово |
| Степени и корни (`powers_roots`) | 5 | 10 | 5 | готово |
| Прогрессии (`sequences`) | 6 | 14 | 8 | готово |
| Тригонометрия (`trigonometry`) | 10 | 24 | 10 | готово |
| Текстовые задачи (`word_problems`) | 8 | 16 | 8 | готово |
| Итого | 83 | 137 | 83 | готово |

Объём знаний: 10 пакетов правил математики (83 правила), 38 понятий, 99 шаблонов объяснений.

Альтернативные объяснения (ракурсы `plain / why / visual / dimension / reverse`): шаблоны ru/uk/en с блоком `angles` добавлены для всех тем математики волн 1–3 и символических операций.

Корпус задач: `problems/mathematics/*.json` — 12 пакетов, 83 задачи с параметрами вариаций. Стереометрия разделена на пакеты `geometry_stereometry`, `geometry_stereometry.cylinder` и `geometry_stereometry.cone`, чтобы решатель не путал объём цилиндра и конуса. Проверка: `lumen problems --verify` проверяет базовый вариант и края каждого параметра; решение через `/api/solve` с `problem_id` и `params`.

## Математика, волна 6: сцены-шаблоны геометрии

`scenes/mathematics/geometry_planimetry.json` — 6 сцен (`scene.rect_area`, `scene.right_triangle_pythagoras`, `scene.circle_area`, `scene.tangent_circle`, `scene.square_area`, `scene.rect_diagonal`, 18 сценариев `findable`), `scenes/mathematics/geometry_stereometry.json` — 4 сцены (`scene.cube_volume`, `scene.cylinder_volume`, `scene.cone_volume`, `scene.sphere_area`, 8 сценариев). Всего 2 пакета, 10 сцен, 26 сценариев; схема `scenes/schemas/scene.v1.json`.

Сцена задаёт чертёж (примитивы `polygon`, `segment`, `circle`, подписи, меры) и для каждого сценария `findable` — что дано (`given`), что найти (`symbol`), уравнения (`equations`; пустой список — решение правилами темы). Команда `lumen scenes --root . [--verify]` проверяет, что каждый сценарий решается и проходит верификацию; API: `GET /api/scenes`, `POST /api/scenes/model`, `POST /api/solve` (и `/api/explain`, `/api/tutorial`) с `{scene_id, findable, given?, equations?}`.

Новые правила волны 6: `circle_diameter`, `rectangle_diagonal`, `tangent_length` (планиметрия), `cylinder_lateral_area`, `sphere_surface_area`, `cone_slant_height` (стереометрия) — с обратными формами, golden-кейсами и шаблонами объяснений. Задачи корпуса по сценам: по одной на каждую сцену, поле `template` = `scene_id`.

## Математика, блок 1 плана расширения: уравнения, системы, неравенства

| Тема | Правил | Golden | Задач с вариациями | Статус |
| --- | --- | --- | --- | --- |
| Уравнения (`equations`) | 5 | 16 | 12 | готово |
| Системы уравнений (`systems`) | 5 | 17 | 7 | готово |
| Неравенства (`inequalities`) | 5 | 16 | 8 | готово |
| Итого | 15 | 49 | 27 | готово |

Объём блока: 3 пакета правил (`knowledge/mathematics/{equations,systems,inequalities}.json`), 3 пакета шаблонов объяснений (`knowledge/mathematics/explanations/`), 8 новых понятий (`knowledge/concepts/mathematics/wave4.json`), 3 пакета задач (`problems/mathematics/`). Темы зарегистрированы в `topic_label` (`crates/lumen-cli/src/app.rs`).

Правила: корни квадратного уравнения (`quadratic_root_larger`, `quadratic_root_smaller`, `quadratic_double_root`), показательное (`exponential_equation_root`, входы `a, q`) и логарифмическое (`logarithmic_equation_root`, входы `a, y`) уравнения; правило Крамера (`cramer_determinant`, `cramer_x`, `cramer_y`) и второе число по сумме/разности (`second_variable_from_sum`, `second_variable_from_difference`); линейные неравенства (`linear_inequality_positive_k`, `linear_inequality_negative_k`), граница квадратного неравенства (`quadratic_inequality_bound`, вход `n`) и длина/середина промежутка (`interval_length`, `interval_midpoint`).

Символы разведены намеренно: показательное уравнение использует `q` вместо `b`, квадратное неравенство — `n` вместо `c`, чтобы движок не выбирал чужое правило при совпадении букв (например, `a = 9, b = 12, c = 4` раньше давало `x = log(b, a)`).

## Физика (волна 4)

| Тема | Правил | Golden | Задач с вариациями | Статус |
| --- | --- | --- | --- | --- |
| Механика (`mechanics`) | 8 | 11 | 16 | готово |
| Жидкости (`fluids`) | 4 | 7 | 8 | готово |
| Работа и энергия (`work_energy`) | 6 | 8 | 12 | готово |
| Тепловые явления (`thermal`) | 4 | 9 | 8 | готово |
| Электричество (`electricity`) | 11 | 11 | 22 | готово |
| Оптика (`optics`) | 4 | 4 | 8 | готово |
| Магнетизм (`magnetism`) | 6 | 9 | 8 | готово |
| Колебания и волны (`waves`) | 6 | 10 | 8 | готово |
| Теория относительности (`relativity`) | 6 | 12 | 9 | готово |
| Квантовая физика (`quantum`) | 4 | 6 | 6 | готово |
| Частицы (`particles`) | 5 | 8 | 8 | готово |
| Итого | 64 | 95 | 113 | готово |

Объём знаний: 11 пакетов правил физики (64 правила), 48 понятий, 64 шаблона объяснений.

## Физика, блок 2 плана расширения: кинематика, динамика, законы сохранения

| Тема | Правил | Golden | Задач с вариациями | Статус |
| --- | --- | --- | --- | --- |
| Кинематика (`kinematics`) | 11 | 33 | 8 | готово |
| Динамика (`dynamics`) | 7 | 21 | 7 | готово |
| Законы сохранения (`conservation_laws`) | 11 | 33 | 9 | готово |
| Итого | 29 | 87 | 24 | готово |

Объём блока: 3 пакета правил (`knowledge/physics/{kinematics,dynamics,conservation_laws}.json`), 3 пакета шаблонов объяснений (`knowledge/physics/explanations/`), 13 понятий (`knowledge/concepts/physics/wave8.json`), 3 пакета задач (`problems/physics/`). Темы зарегистрированы в `TOPIC_ORDER` и `topic_label` (`crates/lumen-cli/src/app.rs`).

Правила: кинематика — скорость и путь при постоянном ускорении, связь v² − v₀² = 2as, свободное падение, движение по окружности (v = ωR, a = v²/R, период), баллистика (время, высота, дальность); динамика — второй закон Ньютона, трение, реакция опоры на наклонной плоскости, центростремительная сила, импульс силы, вес при ускорении; законы сохранения — импульс тела, суммарный импульс, неупругий удар и теплота при нём, момент силы, равновесие рычага, механическая энергия, работа и изменение кинетической энергии. Для каждого входа правила добавлены обратные формы и ограничения, валидатор проверяет их для всех 29 правил.

## Химия (волна 5)

| Тема | Правил | Golden | Задач с вариациями | Статус |
| --- | --- | --- | --- | --- |
| Количество вещества (`mole`) | 4 | 9 | 8 | готово |
| Растворы (`solutions`) | 3 | 6 | 6 | готово |
| Стехиометрия (`stoichiometry`) | 3 | 8 | 8 | готово |
| Газовые законы (`gases`) | 3 | 6 | 6 | готово |
| Классы веществ (`classes`) | 2 | 5 | 5 | готово |
| Термохимия (`thermochemistry`) | 1 | 4 | 4 | готово |
| Электрохимия (`electrochemistry`) | 2 | 6 | 5 | готово |
| Строение атома (`atomic_structure`) | 1 | 4 | 4 | готово |
| Органическая химия (`organic`) | 1 | 4 | 5 | готово |
| Кислоты и основания (`acids_bases`) | 1 | 4 | 3 | готово |
| Итого | 21 | 56 | 50 | готово |

Объём знаний: 10 пакетов правил химии (21 правило), 11 понятий, 21 шаблон объяснений.

## Итого по проекту

| Предмет | Тем | Правил | Golden | Задач |
| --- | --- | --- | --- | --- |
| Математика | 16 | 98 | 186 | 110 |
| Физика | 14 | 93 | 182 | 137 |
| Химия | 10 | 21 | 56 | 54 |
| Всего | 40 | 212 | 424 | 301 |

Понятий — 118 (46 + 61 + 11), шаблонов объяснений — 228 (114 + 93 + 21). Все golden-кейсы проходят (`lumen golden`: 424 passed, 0 failed), все задачи проходят проверку (`lumen problems --verify`: 301 passed, 0 failed), все сценарии сцен проходят (`lumen scenes --verify`: 10 passed, 0 failed).

Особенности решателя, найденные при расширении:
- Параллельное соединение резисторов выводится через `R_par`, чтобы не совпадать по сигнатуре `(R1, R2) → R` с последовательным.
- При равной специфичности (одинаковое число входов) прямое правило приоритетнее обратной формы (`Producer.direct` в `crates/lumen-solver/src/engine.rs`).
- В задачах на число частиц символ `N_A` объявляется с размерностью `1/amount`.

## Каркас предметов

- Домены `physics` и `chemistry` зарегистрированы в `lumen-cli` (`crates/lumen-physics`, `crates/lumen-chemistry`), решатель и проверка общие с математикой; правила фильтруются по `rule.domain`.
- `/api/bootstrap` отдаёт `subjects` со статусом `planned` / `ready` и числом задач `problem_count`; в «Своей задаче» тема появляется только когда по ней есть знания и golden-кейсы.
- Библиотека задач: `problems/<domain>/<topic>.json` (схема `problems/schemas/problem.v1.json`), команда `lumen problems [--verify]`, API `GET /api/problems` и `/api/solve` c `problem_id`+`params`.
