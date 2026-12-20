(() => {
  'use strict';

  const TEXT = {
    ru: {
      skip: 'К содержанию',
      tagline: 'Свет над каждой задачей',
      nav_aria: 'Разделы',
      nav_home: 'Главная',
      nav_tasks: 'Задачи',
      nav_train: 'Тренировка',
      nav_concepts: 'Справочник',
      lang_label: 'Язык',
      theme_to_dark: 'Включить тёмную тему',
      theme_to_light: 'Включить светлую тему',
      sidebar_meta: 'Локальное приложение · данные не покидают компьютер',
      loading: 'Загружаем…',
      error_title: 'Не получилось загрузить',
      error_network: 'Локальный сервер LUMEN не отвечает. Запустите приложение заново.',
      retry: 'Повторить',
      not_found_title: 'Страница не найдена',
      not_found_text: 'Такого экрана в LUMEN нет. Начните с главной или списка задач.',
      not_found_home: 'На главную',
      back_tasks: 'Все задачи',
      soon: 'Скоро',
      available: 'Доступно',
      planned: 'В планах',
      status_verified: 'Проверено независимо',
      status_partially_verified: 'Проверено частично',
      status_verification_incomplete: 'Проверка не завершена',
      status_failed: 'Проверка не пройдена',
      status_not_solved: 'Решение не найдено',
      depth_label: 'Глубина объяснения',
      depth_short: 'Кратко',
      depth_detailed: 'Подробно',
      depth_deep: 'Углублённо',
      angle_label: 'Другой взгляд',
      angle_plain: 'На пальцах',
      angle_why: 'Зачем так',
      angle_visual: 'Через чертёж',
      angle_dimension: 'Через единицы',
      angle_reverse: 'Обратный ход',
      angle_fallback: 'Другой взгляд для этого шага пока не добавлен — показано стандартное объяснение.',
      home_eyebrow: 'Автономный учебный помощник · офлайн',
      home_title_a: 'Каждый шаг',
      home_title_b: 'виден.',
      home_lead: 'LUMEN решает школьные задачи по математике, объясняет каждое действие и независимо проверяет ответ. Без интернета и без подсказок из сети.',
      home_cta_tasks: 'Выбрать задачу',
      home_cta_train: 'Тренироваться',
      home_subjects_title: 'Предметы',
      subject_math_title: 'Математика',
      subject_math_desc: '{rules} правил · {tasks} разобранных задач · 4 темы',
      subject_physics_title: 'Физика',
      subject_physics_desc: 'Следующая волна: механика, электричество, оптика — на том же ядре правил.',
      subject_chemistry_title: 'Химия',
      subject_chemistry_desc: 'Следующая волна: стехиометрия, растворы, уравнения реакций.',
      stat_problems: 'задач с эталонным ответом',
      stat_rules: 'правил вывода',
      stat_concepts: 'понятий в справочнике',
      stat_langs: 'языка объяснений',
      how_title: 'Как LUMEN приходит к ответу',
      how_1_title: 'Условие',
      how_1_text: 'Дано и искомое превращаются в формальную модель: величины, уравнения, ограничения.',
      how_2_title: 'Поиск решения',
      how_2_text: 'Движок подбирает цепочку правил из базы знаний — шаг за шагом, без угадывания.',
      how_3_title: 'Независимая проверка',
      how_3_text: 'Отдельный верификатор пересчитывает ответ другими способами и ставит статус: verified, partially_verified или failed.',
      platforms_title: 'Одна система — два экрана',
      platform_windows_status: 'Сейчас',
      platform_windows_title: 'Windows',
      platform_windows_text: 'Десктопное приложение на Rust: ядро, база знаний и интерфейс работают локально, данные не уходят в сеть.',
      platform_android_status: 'В перспективе',
      platform_android_title: 'Android',
      platform_android_text: 'Тот же движок и та же вёрстка: интерфейс уже рассчитан на узкий экран и касания от 44 px.',
      platform_core_status: 'Основа',
      platform_core_title: 'Одно ядро',
      platform_core_text: 'Решатель, проверка и объяснения отделены от интерфейса — новые платформы подключаются без переписывания логики.',
      footer_note: 'LUMEN {version} · Локальное приложение · Данные остаются на устройстве',
      tasks_title: 'Задачи',
      tasks_lead: '{count} разобранных задач из эталонного корпуса: от долей до стереометрии. Выберите задачу — LUMEN покажет ответ и разберёт каждый шаг.',
      tasks_search_label: 'Поиск по задачам',
      tasks_search_placeholder: 'Например: теорема Пифагора или проценты',
      tasks_all: 'Все',
      tasks_empty: 'Ничего не нашлось. Измените запрос или сбросьте фильтр.',
      tasks_reset: 'Сбросить фильтр',
      tasks_shown: 'Показано {shown} из {total}',
      solution_back: 'Все задачи',
      solution_given: 'Дано',
      solution_equations: 'Уравнения',
      solution_find: 'Найти',
      solution_answer: 'Ответ',
      solution_checks: 'Пройдено проверок: {passed} из {total}',
      solution_checks_none: 'Проверки не выполнялись',
      solution_not_solved_text: 'В базе знаний пока нет цепочки правил, которая решает эту задачу.',
      solution_failure_reason: 'Причина остановки: {reason}',
      solution_steps_title: 'Пошаговый разбор',
      solution_step_n: 'Шаг {n}',
      solution_step_deepen: 'Не понял шаг — разобрать',
      solution_step_collapse: 'Свернуть разбор',
      solution_step_working: 'Разбираем шаг…',
      solution_step_error: 'Не удалось разобрать шаг.',
      solution_prereq_title: 'Что повторить',
      solution_related_title: 'Смежные темы',
      solution_train_cta: 'Тренироваться на этой задаче',
      solution_loading: 'Решаем и проверяем…',
      solution_solver_error: 'Движок вернул ошибку: {message}',
      solution_missing_title: 'Заметки базы знаний',
      field_what: 'Что делаем',
      field_why: 'Почему',
      field_formula: 'Формула',
      field_substitution: 'Подстановка',
      field_result: 'Результат',
      field_conditions: 'Условия применимости',
      train_title: 'Тренировка',
      train_lead: 'Решайте шаг за шагом сами: подсказки открываются по одной, а LUMEN проверит ответ и объяснит, что не совпало.',
      train_pick_title: 'Выберите задачу',
      train_pick_lead: 'Подойдёт любая задача из тех, что LUMEN уже умеет решать.',
      train_back_to_task: 'К задаче',
      train_step_of: 'Шаг {n} из {total}',
      train_prompt: 'Сделайте следующий шаг сами или попросите подсказку.',
      train_hint_btn: 'Подсказка {level} из {max}',
      train_hints_done: 'Все подсказки открыты',
      train_hint_label: 'Подсказка {level}',
      train_answer_label: 'Ваш ответ',
      train_answer_placeholder: 'Например: x = 2',
      train_rule_label: 'Правило (необязательно)',
      train_rule_placeholder: 'Например: pythagorean_theorem',
      train_expr_label: 'Выражение (необязательно)',
      train_expr_placeholder: 'Например: c^2 = a^2 + b^2',
      train_check: 'Проверить',
      train_checking: 'Проверяем…',
      train_need_input: 'Введите ответ, выражение или правило — хотя бы одно.',
      train_accepted_title: 'Верно!',
      train_rejected_title: 'Пока не то',
      train_mistake: 'Что не совпало',
      train_next_step: 'Следующий шаг',
      train_finish: 'Готово — к задаче',
      train_reveal: 'Показать решение целиком',
      train_reveal_loading: 'Собираем решение…',
      train_hide_solution: 'Скрыть разбор',
      train_not_solved: 'Эту задачу пока нельзя тренировать: движок не нашёл решение.',
      train_solution_title: 'Полное решение',
      concepts_title: 'Справочник',
      concepts_lead: 'Понятия, на которые опираются шаги решения: определение, примеры и что повторить сначала.',
      concepts_all: 'Все',
      concepts_empty: 'В этой теме пока нет понятий.',
      concept_back: 'Все понятия',
      concept_examples_title: 'Примеры',
      concept_prereq_title: 'Сначала повторите',
      concept_related_title: 'Смежные темы',
      concept_rules_title: 'Правила, которые используют понятие',
      concept_notes_title: 'Заметки',
    },
    uk: {
      skip: 'До вмісту',
      tagline: 'Світло над кожним завданням',
      nav_aria: 'Розділи',
      nav_home: 'Головна',
      nav_tasks: 'Задачі',
      nav_train: 'Тренування',
      nav_concepts: 'Довідник',
      lang_label: 'Мова',
      theme_to_dark: 'Увімкнути темну тему',
      theme_to_light: 'Увімкнути світлу тему',
      sidebar_meta: 'Локальний застосунок · дані не залишають комп’ютер',
      loading: 'Завантажуємо…',
      error_title: 'Не вдалося завантажити',
      error_network: 'Локальний сервер LUMEN не відповідає. Запустіть застосунок знову.',
      retry: 'Повторити',
      not_found_title: 'Сторінку не знайдено',
      not_found_text: 'Такого екрана в LUMEN немає. Почніть із головної або списку задач.',
      not_found_home: 'На головну',
      back_tasks: 'Усі задачі',
      soon: 'Скоро',
      available: 'Доступно',
      planned: 'У планах',
      status_verified: 'Перевірено незалежно',
      status_partially_verified: 'Перевірено частково',
      status_verification_incomplete: 'Перевірка не завершена',
      status_failed: 'Перевірку не пройдено',
      status_not_solved: 'Рішення не знайдено',
      depth_label: 'Глибина пояснення',
      depth_short: 'Коротко',
      depth_detailed: 'Детально',
      depth_deep: 'Поглиблено',
      angle_label: 'Інший погляд',
      angle_plain: 'На пальцях',
      angle_why: 'Навіщо так',
      angle_visual: 'Через креслення',
      angle_dimension: 'Через одиниці',
      angle_reverse: 'Зворотний хід',
      angle_fallback: 'Інший погляд для цього кроку ще не додано — показано стандартне пояснення.',
      home_eyebrow: 'Автономний навчальний помічник · офлайн',
      home_title_a: 'Кожен крок',
      home_title_b: 'видно.',
      home_lead: 'LUMEN розв’язує шкільні задачі з математики, пояснює кожну дію й незалежно перевіряє відповідь. Без інтернету та підказок із мережі.',
      home_cta_tasks: 'Вибрати задачу',
      home_cta_train: 'Тренуватися',
      home_subjects_title: 'Предмети',
      subject_math_title: 'Математика',
      subject_math_desc: '{rules} правил · {tasks} розібраних задач · 4 теми',
      subject_physics_title: 'Фізика',
      subject_physics_desc: 'Наступна хвиля: механіка, електрика, оптика — на тому самому ядрі правил.',
      subject_chemistry_title: 'Хімія',
      subject_chemistry_desc: 'Наступна хвиля: стехіометрія, розчини, рівняння реакцій.',
      stat_problems: 'задач з еталонною відповіддю',
      stat_rules: 'правил виведення',
      stat_concepts: 'понять у довіднику',
      stat_langs: 'мови пояснень',
      how_title: 'Як LUMEN доходить до відповіді',
      how_1_title: 'Умова',
      how_1_text: 'Дане та шукане перетворюються на формальну модель: величини, рівняння, обмеження.',
      how_2_title: 'Пошук рішення',
      how_2_text: 'Рушій добирає ланцюжок правил із бази знань — крок за кроком, без угадування.',
      how_3_title: 'Незалежна перевірка',
      how_3_text: 'Окремий верифікатор перераховує відповідь іншими способами й ставить статус: verified, partially_verified або failed.',
      platforms_title: 'Одна система — два екрани',
      platform_windows_status: 'Зараз',
      platform_windows_title: 'Windows',
      platform_windows_text: 'Десктопний застосунок на Rust: ядро, база знань та інтерфейс працюють локально, дані не йдуть у мережу.',
      platform_android_status: 'У перспективі',
      platform_android_title: 'Android',
      platform_android_text: 'Той самий рушій і та сама верстка: інтерфейс уже розрахований на вузький екран і торкання від 44 px.',
      platform_core_status: 'Основа',
      platform_core_title: 'Одне ядро',
      platform_core_text: 'Розв’язувач, перевірка й пояснення відокремлені від інтерфейсу — нові платформи підключаються без переписування логіки.',
      footer_note: 'LUMEN {version} · Локальний застосунок · Дані залишаються на пристрої',
      tasks_title: 'Задачі',
      tasks_lead: '{count} розібраних задач з еталонного корпусу: від часток до стереометрії. Виберіть задачу — LUMEN покаже відповідь і розбере кожен крок.',
      tasks_search_label: 'Пошук серед задач',
      tasks_search_placeholder: 'Наприклад: теорема Піфагора або відсотки',
      tasks_all: 'Усі',
      tasks_empty: 'Нічого не знайшлося. Змініть запит або скиньте фільтр.',
      tasks_reset: 'Скинути фільтр',
      tasks_shown: 'Показано {shown} із {total}',
      solution_back: 'Усі задачі',
      solution_given: 'Дано',
      solution_equations: 'Рівняння',
      solution_find: 'Знайти',
      solution_answer: 'Відповідь',
      solution_checks: 'Пройдено перевірок: {passed} із {total}',
      solution_checks_none: 'Перевірки не виконувалися',
      solution_not_solved_text: 'У базі знань поки немає ланцюжка правил, який розв’язує цю задачу.',
      solution_failure_reason: 'Причина зупинки: {reason}',
      solution_steps_title: 'Покроковий розбір',
      solution_step_n: 'Крок {n}',
      solution_step_deepen: 'Не зрозумів крок — розібрати',
      solution_step_collapse: 'Згорнути розбір',
      solution_step_working: 'Розбираємо крок…',
      solution_step_error: 'Не вдалося розібрати крок.',
      solution_prereq_title: 'Що повторити',
      solution_related_title: 'Суміжні теми',
      solution_train_cta: 'Тренуватися на цій задачі',
      solution_loading: 'Розв’язуємо й перевіряємо…',
      solution_solver_error: 'Рушій повернув помилку: {message}',
      solution_missing_title: 'Нотатки бази знань',
      field_what: 'Що робимо',
      field_why: 'Чому',
      field_formula: 'Формула',
      field_substitution: 'Підстановка',
      field_result: 'Результат',
      field_conditions: 'Умови застосування',
      train_title: 'Тренування',
      train_lead: 'Розв’язуйте крок за кроком самі: підказки відкриваються по одній, а LUMEN перевірить відповідь і пояснить, що не збіглося.',
      train_pick_title: 'Виберіть задачу',
      train_pick_lead: 'Підійде будь-яка задача з тих, що LUMEN уже вміє розв’язувати.',
      train_back_to_task: 'До задачі',
      train_step_of: 'Крок {n} із {total}',
      train_prompt: 'Зробіть наступний крок самі або попросіть підказку.',
      train_hint_btn: 'Підказка {level} із {max}',
      train_hints_done: 'Усі підказки відкрито',
      train_hint_label: 'Підказка {level}',
      train_answer_label: 'Ваша відповідь',
      train_answer_placeholder: 'Наприклад: x = 2',
      train_rule_label: 'Правило (необов’язково)',
      train_rule_placeholder: 'Наприклад: pythagorean_theorem',
      train_expr_label: 'Вираз (необов’язково)',
      train_expr_placeholder: 'Наприклад: c^2 = a^2 + b^2',
      train_check: 'Перевірити',
      train_checking: 'Перевіряємо…',
      train_need_input: 'Введіть відповідь, вираз або правило — хоча б одне.',
      train_accepted_title: 'Правильно!',
      train_rejected_title: 'Поки не те',
      train_mistake: 'Що не збіглося',
      train_next_step: 'Наступний крок',
      train_finish: 'Готово — до задачі',
      train_reveal: 'Показати розв’язання повністю',
      train_reveal_loading: 'Збираємо розв’язання…',
      train_hide_solution: 'Сховати розбір',
      train_not_solved: 'Цю задачу поки не можна тренувати: рушій не знайшов рішення.',
      train_solution_title: 'Повне розв’язання',
      concepts_title: 'Довідник',
      concepts_lead: 'Поняття, на які спираються кроки розв’язання: визначення, приклади й що повторити спочатку.',
      concepts_all: 'Усі',
      concepts_empty: 'У цій темі поки немає понять.',
      concept_back: 'Усі поняття',
      concept_examples_title: 'Приклади',
      concept_prereq_title: 'Спочатку повторіть',
      concept_related_title: 'Суміжні теми',
      concept_rules_title: 'Правила, які використовують поняття',
      concept_notes_title: 'Нотатки',
    },
    en: {
      skip: 'Skip to content',
      tagline: 'Light over every problem',
      nav_aria: 'Sections',
      nav_home: 'Home',
      nav_tasks: 'Problems',
      nav_train: 'Practice',
      nav_concepts: 'Reference',
      lang_label: 'Language',
      theme_to_dark: 'Switch to dark theme',
      theme_to_light: 'Switch to light theme',
      sidebar_meta: 'Local app · data stays on this computer',
      loading: 'Loading…',
      error_title: 'Could not load',
      error_network: 'The local LUMEN server is not responding. Start the app again.',
      retry: 'Try again',
      not_found_title: 'Page not found',
      not_found_text: 'There is no such screen in LUMEN. Start from Home or the problem list.',
      not_found_home: 'Go home',
      back_tasks: 'All problems',
      soon: 'Soon',
      available: 'Available',
      planned: 'Planned',
      status_verified: 'Independently verified',
      status_partially_verified: 'Partially verified',
      status_verification_incomplete: 'Verification incomplete',
      status_failed: 'Verification failed',
      status_not_solved: 'No solution found',
      depth_label: 'Explanation depth',
      depth_short: 'Short',
      depth_detailed: 'Detailed',
      depth_deep: 'In depth',
      angle_label: 'Another angle',
      angle_plain: 'In plain words',
      angle_why: 'Why it works',
      angle_visual: 'Visually',
      angle_dimension: 'By units',
      angle_reverse: 'Check backwards',
      angle_fallback: 'An alternative view for this step has not been added yet — showing the standard explanation.',
      home_eyebrow: 'Offline study companion',
      home_title_a: 'Every step',
      home_title_b: 'is visible.',
      home_lead: 'LUMEN solves school maths problems, explains every move and independently verifies the answer. No internet and no hints from the web.',
      home_cta_tasks: 'Pick a problem',
      home_cta_train: 'Practice a step',
      home_subjects_title: 'Subjects',
      subject_math_title: 'Mathematics',
      subject_math_desc: '{rules} rules · {tasks} worked problems · 4 topics',
      subject_physics_title: 'Physics',
      subject_physics_desc: 'Next wave: mechanics, electricity, optics — on the same rule engine.',
      subject_chemistry_title: 'Chemistry',
      subject_chemistry_desc: 'Next wave: stoichiometry, solutions, reaction equations.',
      stat_problems: 'problems with reference answers',
      stat_rules: 'inference rules',
      stat_concepts: 'concepts in the reference',
      stat_langs: 'explanation languages',
      how_title: 'How LUMEN reaches the answer',
      how_1_title: 'Statement',
      how_1_text: 'Knowns and the unknown become a formal model: quantities, equations, constraints.',
      how_2_title: 'Search',
      how_2_text: 'The engine chains rules from the knowledge base — step by step, never by guessing.',
      how_3_title: 'Independent check',
      how_3_text: 'A separate verifier recomputes the answer by other means and sets the status: verified, partially_verified or failed.',
      platforms_title: 'One system — two screens',
      platform_windows_status: 'Now',
      platform_windows_title: 'Windows',
      platform_windows_text: 'A desktop app in Rust: engine, knowledge base and interface run locally; data never leaves the machine.',
      platform_android_status: 'On the roadmap',
      platform_android_title: 'Android',
      platform_android_text: 'The same engine and the same layout: the interface is already built for narrow screens and 44 px touch targets.',
      platform_core_status: 'Foundation',
      platform_core_title: 'One core',
      platform_core_text: 'Solver, verification and explanations are separate from the interface, so new platforms plug in without rewriting the logic.',
      footer_note: 'LUMEN {version} · Local app · Data stays on your device',
      tasks_title: 'Problems',
      tasks_lead: '{count} worked problems from the reference corpus: from fractions to solid geometry. Pick one — LUMEN shows the answer and breaks down every step.',
      tasks_search_label: 'Search problems',
      tasks_search_placeholder: 'For example: Pythagoras or percentages',
      tasks_all: 'All',
      tasks_empty: 'Nothing found. Change the query or reset the filter.',
      tasks_reset: 'Reset filter',
      tasks_shown: 'Showing {shown} of {total}',
      solution_back: 'All problems',
      solution_given: 'Given',
      solution_equations: 'Equations',
      solution_find: 'Find',
      solution_answer: 'Answer',
      solution_checks: 'Checks passed: {passed} of {total}',
      solution_checks_none: 'No checks were run',
      solution_not_solved_text: 'The knowledge base has no rule chain that solves this problem yet.',
      solution_failure_reason: 'Stopped because: {reason}',
      solution_steps_title: 'Step-by-step walkthrough',
      solution_step_n: 'Step {n}',
      solution_step_deepen: "Don't get this step — break it down",
      solution_step_collapse: 'Collapse breakdown',
      solution_step_working: 'Breaking down the step…',
      solution_step_error: 'Could not break down this step.',
      solution_prereq_title: 'Review first',
      solution_related_title: 'Related topics',
      solution_train_cta: 'Practise this problem',
      solution_loading: 'Solving and verifying…',
      solution_solver_error: 'The engine returned an error: {message}',
      solution_missing_title: 'Notes from the knowledge base',
      field_what: 'What we do',
      field_why: 'Why',
      field_formula: 'Formula',
      field_substitution: 'Substitution',
      field_result: 'Result',
      field_conditions: 'When it applies',
      train_title: 'Practice',
      train_lead: 'Do the steps yourself: hints open one at a time, and LUMEN checks your answer and explains what did not match.',
      train_pick_title: 'Pick a problem',
      train_pick_lead: 'Any problem LUMEN already knows how to solve will do.',
      train_back_to_task: 'Back to the problem',
      train_step_of: 'Step {n} of {total}',
      train_prompt: 'Make the next step yourself or ask for a hint.',
      train_hint_btn: 'Hint {level} of {max}',
      train_hints_done: 'All hints are open',
      train_hint_label: 'Hint {level}',
      train_answer_label: 'Your answer',
      train_answer_placeholder: 'For example: x = 2',
      train_rule_label: 'Rule (optional)',
      train_rule_placeholder: 'For example: pythagorean_theorem',
      train_expr_label: 'Expression (optional)',
      train_expr_placeholder: 'For example: c^2 = a^2 + b^2',
      train_check: 'Check',
      train_checking: 'Checking…',
      train_need_input: 'Enter an answer, an expression or a rule — at least one.',
      train_accepted_title: 'Correct!',
      train_rejected_title: 'Not quite yet',
      train_mistake: 'What did not match',
      train_next_step: 'Next step',
      train_finish: 'Done — back to the problem',
      train_reveal: 'Show the full solution',
      train_reveal_loading: 'Assembling the solution…',
      train_hide_solution: 'Hide solution',
      train_not_solved: 'This problem cannot be practised yet: the engine found no solution.',
      train_solution_title: 'Full solution',
      concepts_title: 'Reference',
      concepts_lead: 'The concepts behind each solution step: definition, examples and what to review first.',
      concepts_all: 'All',
      concepts_empty: 'No concepts in this topic yet.',
      concept_back: 'All concepts',
      concept_examples_title: 'Examples',
      concept_prereq_title: 'Review first',
      concept_related_title: 'Related topics',
      concept_rules_title: 'Rules that use this concept',
      concept_notes_title: 'Notes',
    },
  };

  const CUSTOM_TEXT = {
    ru: {
      home_cta_custom: 'Ввести свою задачу',
      tasks_custom_cta: 'Ввести свою задачу',
      custom_title: 'Своя задача',
      custom_lead: 'Заполните условие на языке предмета: величины, формулы и что нужно найти. LUMEN проверит запись и решит задачу с проверкой каждого шага.',
      custom_subject: 'Предмет',
      custom_subject_math: 'Математика',
      custom_subject_physics: 'Физика',
      custom_subject_chemistry: 'Химия',
      custom_topic: 'Тема',
      custom_title_label: 'Название задачи',
      custom_title_placeholder: 'Например: гипотенуза прямоугольного треугольника',
      custom_given: 'Дано',
      custom_given_hint: 'Числа с символами. Подсказки символов — из величин выбранной темы.',
      custom_symbol: 'Символ',
      custom_value: 'Значение',
      custom_unit: 'Единица',
      custom_add_known: 'Добавить величину',
      custom_remove: 'Удалить',
      custom_find: 'Найти',
      custom_find_placeholder: 'c или x1, x2',
      custom_find_hint: 'Символы искомых величин через запятую или пробел.',
      custom_equations: 'Уравнения',
      custom_equations_placeholder: '2*x^2 - 5*x + 6 = 0',
      custom_equations_hint: 'Одно уравнение на строку. Доступны + − * / ^, скобки, sqrt(...), abs(...).',
      custom_inequalities: 'Неравенства',
      custom_inequalities_placeholder: '3*x - 6 > 0',
      custom_inequalities_hint: 'Одно неравенство на строку: <, <=, >, >=.',
      custom_preview_title: 'Что понял решатель',
      custom_preview_empty: 'Заполните «Дано» или формулы — здесь появится то, как LUMEN понял условие.',
      custom_preview_given: 'Дано',
      custom_preview_find: 'Найти',
      custom_preview_equations: 'Уравнения',
      custom_preview_inequalities: 'Неравенства',
      custom_preview_none: '—',
      custom_check: 'Проверить условие',
      custom_check_ok: 'Запись корректна.',
      custom_check_issues: 'Найдите и исправьте:',
      custom_solve: 'Решить',
      custom_topic_supports: 'Что умеет тема',
      custom_topic_rules_empty: 'Для этой темы пока нет правил.',
      custom_symbols_title: 'Величины темы',
      custom_presets_title: 'Взять готовый пример',
      custom_presets_hint: 'Подставит условие примера в форму — его можно изменить и решить заново.',
      custom_saved_title: 'Мои задачи',
      custom_saved_empty: 'Сохранённых задач пока нет. Решённые свои задачи появятся здесь.',
      custom_saved_open: 'Открыть',
      custom_saved_delete: 'Удалить',
      custom_saved_delete_confirm: 'Удалить задачу «{name}»?',
      custom_saved_export: 'Экспорт',
      custom_saved_import: 'Импорт',
      custom_saved_export_title: 'Экспортировать мои задачи в JSON',
      custom_saved_import_title: 'Импортировать задачи из JSON',
      custom_saved_import_error: 'Не удалось прочитать файл: нужен JSON с массивом задач.',
      custom_saved_imported: 'Загружено задач: {count}',
      custom_saved_untitled: 'Без названия',
      custom_back: 'К своим задачам',
      custom_badge: 'Своя задача',
      custom_not_solved_note: 'Решатель не нашёл подходящего правила для этой записи. Проверьте тему, символы и формулы в условии.',
      custom_issue_empty: 'Добавьте хотя бы одну величину, уравнение или неравенство.',
      custom_issue_unknowns: 'Укажите, что нужно найти (поле «Найти»).',
      custom_issue_symbol: 'У величины {row} не указан символ.',
      custom_issue_value: 'У величины «{symbol}» не указано числовое значение.',
      custom_issue_value_number: 'Значение величины «{symbol}» должно быть числом.',
      custom_issue_duplicate: 'Символ «{symbol}» указан в «Дано» дважды.',
    },
    uk: {
      home_cta_custom: 'Ввести власну задачу',
      tasks_custom_cta: 'Ввести власну задачу',
      custom_title: 'Власна задача',
      custom_lead: 'Заповніть умову мовою предмета: величини, формули й що потрібно знайти. LUMEN перевірить запис і розв’яже задачу з перевіркою кожного кроку.',
      custom_subject: 'Предмет',
      custom_subject_math: 'Математика',
      custom_subject_physics: 'Фізика',
      custom_subject_chemistry: 'Хімія',
      custom_topic: 'Тема',
      custom_title_label: 'Назва задачі',
      custom_title_placeholder: 'Наприклад: гіпотенуза прямокутного трикутника',
      custom_given: 'Дано',
      custom_given_hint: 'Числа з символами. Підказки символів — з величин вибраної теми.',
      custom_symbol: 'Символ',
      custom_value: 'Значення',
      custom_unit: 'Одиниця',
      custom_add_known: 'Додати величину',
      custom_remove: 'Видалити',
      custom_find: 'Знайти',
      custom_find_placeholder: 'c або x1, x2',
      custom_find_hint: 'Символи шуканих величин через кому або пробіл.',
      custom_equations: 'Рівняння',
      custom_equations_placeholder: '2*x^2 - 5*x + 6 = 0',
      custom_equations_hint: 'Одне рівняння на рядок. Доступні + − * / ^, дужки, sqrt(...), abs(...).',
      custom_inequalities: 'Нерівності',
      custom_inequalities_placeholder: '3*x - 6 > 0',
      custom_inequalities_hint: 'Одна нерівність на рядок: <, <=, >, >=.',
      custom_preview_title: 'Що зрозумів розв’язувач',
      custom_preview_empty: 'Заповніть «Дано» або формули — тут з’явиться те, як LUMEN зрозумів умову.',
      custom_preview_given: 'Дано',
      custom_preview_find: 'Знайти',
      custom_preview_equations: 'Рівняння',
      custom_preview_inequalities: 'Нерівності',
      custom_preview_none: '—',
      custom_check: 'Перевірити умову',
      custom_check_ok: 'Запис коректний.',
      custom_check_issues: 'Знайдіть і виправте:',
      custom_solve: 'Розв’язати',
      custom_topic_supports: 'Що вміє тема',
      custom_topic_rules_empty: 'Для цієї теми поки немає правил.',
      custom_symbols_title: 'Величини теми',
      custom_presets_title: 'Взяти готовий приклад',
      custom_presets_hint: 'Підставить умову прикладу у форму — її можна змінити й розв’язати знову.',
      custom_saved_title: 'Мої задачі',
      custom_saved_empty: 'Збережених задач поки немає. Розв’язані власні задачі з’являться тут.',
      custom_saved_open: 'Відкрити',
      custom_saved_delete: 'Видалити',
      custom_saved_delete_confirm: 'Видалити задачу «{name}»?',
      custom_saved_export: 'Експорт',
      custom_saved_import: 'Імпорт',
      custom_saved_export_title: 'Експортувати мої задачі в JSON',
      custom_saved_import_title: 'Імпортувати задачі з JSON',
      custom_saved_import_error: 'Не вдалося прочитати файл: потрібен JSON із масивом задач.',
      custom_saved_imported: 'Завантажено задач: {count}',
      custom_saved_untitled: 'Без назви',
      custom_back: 'До моїх задач',
      custom_badge: 'Власна задача',
      custom_not_solved_note: 'Розв’язувач не знайшов відповідного правила для цього запису. Перевірте тему, символи й формули в умові.',
      custom_issue_empty: 'Додайте хоча б одну величину, рівняння або нерівність.',
      custom_issue_unknowns: 'Укажіть, що потрібно знайти (поле «Знайти»).',
      custom_issue_symbol: 'У величини {row} не вказано символ.',
      custom_issue_value: 'У величини «{symbol}» не вказано числове значення.',
      custom_issue_value_number: 'Значення величини «{symbol}» має бути числом.',
      custom_issue_duplicate: 'Символ «{symbol}» указано в «Дано» двічі.',
    },
    en: {
      home_cta_custom: 'Enter my own problem',
      tasks_custom_cta: 'Enter my own problem',
      custom_title: 'My problem',
      custom_lead: 'Enter the condition in the language of the subject: quantities, formulas and what to find. LUMEN will check the notation and solve the problem with every step verified.',
      custom_subject: 'Subject',
      custom_subject_math: 'Mathematics',
      custom_subject_physics: 'Physics',
      custom_subject_chemistry: 'Chemistry',
      custom_topic: 'Topic',
      custom_title_label: 'Problem title',
      custom_title_placeholder: 'For example: hypotenuse of a right triangle',
      custom_given: 'Given',
      custom_given_hint: 'Numbers with symbols. Symbol suggestions come from the quantities of the selected topic.',
      custom_symbol: 'Symbol',
      custom_value: 'Value',
      custom_unit: 'Unit',
      custom_add_known: 'Add a quantity',
      custom_remove: 'Remove',
      custom_find: 'Find',
      custom_find_placeholder: 'c or x1, x2',
      custom_find_hint: 'Symbols of the required quantities, comma or space separated.',
      custom_equations: 'Equations',
      custom_equations_placeholder: '2*x^2 - 5*x + 6 = 0',
      custom_equations_hint: 'One equation per line. Available: + − * / ^, brackets, sqrt(...), abs(...).',
      custom_inequalities: 'Inequalities',
      custom_inequalities_placeholder: '3*x - 6 > 0',
      custom_inequalities_hint: 'One inequality per line: <, <=, >, >=.',
      custom_preview_title: 'What the solver understood',
      custom_preview_empty: 'Fill in the given values or formulas — the way LUMEN understood the condition will appear here.',
      custom_preview_given: 'Given',
      custom_preview_find: 'Find',
      custom_preview_equations: 'Equations',
      custom_preview_inequalities: 'Inequalities',
      custom_preview_none: '—',
      custom_check: 'Check the condition',
      custom_check_ok: 'The notation is valid.',
      custom_check_issues: 'Find and fix:',
      custom_solve: 'Solve',
      custom_topic_supports: 'What this topic can do',
      custom_topic_rules_empty: 'No rules for this topic yet.',
      custom_symbols_title: 'Topic quantities',
      custom_presets_title: 'Use a prepared example',
      custom_presets_hint: 'Fills the form with the example condition — edit it and solve again.',
      custom_saved_title: 'My problems',
      custom_saved_empty: 'No saved problems yet. Solved custom problems will appear here.',
      custom_saved_open: 'Open',
      custom_saved_delete: 'Delete',
      custom_saved_delete_confirm: 'Delete problem "{name}"?',
      custom_saved_export: 'Export',
      custom_saved_import: 'Import',
      custom_saved_export_title: 'Export my problems as JSON',
      custom_saved_import_title: 'Import problems from JSON',
      custom_saved_import_error: 'Could not read the file: a JSON array of problems is expected.',
      custom_saved_imported: 'Imported problems: {count}',
      custom_saved_untitled: 'Untitled',
      custom_back: 'Back to my problems',
      custom_badge: 'My problem',
      custom_not_solved_note: 'The solver found no suitable rule for this notation. Check the topic, symbols and formulas in the condition.',
      custom_issue_empty: 'Add at least one quantity, equation or inequality.',
      custom_issue_unknowns: 'Say what to find (the Find field).',
      custom_issue_symbol: 'Quantity {row} has no symbol.',
      custom_issue_value: 'Quantity "{symbol}" has no number value.',
      custom_issue_value_number: 'The value of "{symbol}" must be a number.',
      custom_issue_duplicate: 'Symbol "{symbol}" is listed in Given twice.',
    },
  };
  Object.assign(TEXT.ru, CUSTOM_TEXT.ru);
  Object.assign(TEXT.uk, CUSTOM_TEXT.uk);
  Object.assign(TEXT.en, CUSTOM_TEXT.en);

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10.5V19h11v-8.5"/><path d="M10 19v-4.5h4V19"/></svg>',
    tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 6h11M8.5 12h11M8.5 18h11"/><circle cx="4.2" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.2" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.2" cy="18" r="1.1" fill="currentColor" stroke="none"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4.5-1 9.8-9.8a2.1 2.1 0 0 0-3-3L5.5 16 4 20z"/><path d="M13.5 7.5l3 3"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h6v17H6a2 2 0 0 0-2 2z"/><path d="M20 5a2 2 0 0 0-2-2h-6v17h6a2 2 0 0 1 2 2z"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M5.5 6.5l2 2M3 13h3M18.5 6.5l-2 2M21 13h-3"/><path d="M10 19h4a5 5 0 1 0-4 0z"/><path d="M10.5 21.5h3"/></svg>',
    seal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 1.6 2.7-.2.9 2.6 2.3 1.4-.7 2.6.7 2.6-2.3 1.4-.9 2.6-2.7-.2L12 21l-2.2-1.6-2.7.2-.9-2.6-2.3-1.4.7-2.6-.7-2.6 2.3-1.4.9-2.6 2.7.2z"/><path d="M8.5 12l2.3 2.3 4.7-4.8"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3z"/><path d="M12 10v4"/><circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  const HERO_ART = `
<svg viewBox="0 0 460 400" role="presentation" focusable="false" aria-hidden="true">
  <defs>
    <radialGradient id="lumen-glow" cx="50%" cy="34%" r="62%">
      <stop offset="0%" class="art-stop-strong"/>
      <stop offset="55%" class="art-stop-soft"/>
      <stop offset="100%" class="art-stop-clear"/>
    </radialGradient>
  </defs>
  <g class="hero-glow">
    <circle cx="230" cy="140" r="215" fill="url(#lumen-glow)"/>
  </g>
  <polygon class="art-beam" points="206,80 254,80 352,390 108,390"/>
  <path class="art-cord" d="M230 6V52" stroke-width="2" stroke-linecap="round"/>
  <path class="art-accent" d="M196 80L266 80L247 52H213Z"/>
  <circle class="art-accent" cx="230" cy="84" r="7"/>
  <path class="art-accent-stroke" d="M330 112h18M339 103v18" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
  <path class="art-accent-stroke" d="M112 102h12M118 96v12" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
  <g transform="rotate(-3 230 250)">
    <rect class="art-page-back" x="132" y="136" width="212" height="252" rx="6"/>
    <rect class="art-page" x="124" y="128" width="212" height="252" rx="6" stroke-width="1.5"/>
    <line class="art-rule-line" x1="154" y1="128" x2="154" y2="380" stroke-width="1"/>
    <text class="art-formula" x="168" y="172">x² − 5x + 6 = 0</text>
    <circle class="art-step-ring" cx="170" cy="214" r="10" stroke-width="1.5"/>
    <text class="art-step-num" x="170" y="217.5" text-anchor="middle">1</text>
    <rect class="art-rule" x="190" y="209" width="118" height="8" rx="4"/>
    <circle class="art-step-ring" cx="170" cy="254" r="10" stroke-width="1.5"/>
    <text class="art-step-num" x="170" y="257.5" text-anchor="middle">2</text>
    <rect class="art-rule" x="190" y="249" width="96" height="8" rx="4"/>
    <circle class="art-step-ring" cx="170" cy="294" r="10" stroke-width="1.5"/>
    <text class="art-step-num" x="170" y="297.5" text-anchor="middle">3</text>
    <rect class="art-rule" x="190" y="289" width="106" height="8" rx="4"/>
    <text class="art-result" x="168" y="352">x = 2, x = 3</text>
    <rect class="art-accent" x="168" y="362" width="128" height="4" rx="2"/>
  </g>
  <g transform="rotate(7 348 342)">
    <circle class="art-seal-bg" cx="348" cy="342" r="34" stroke-width="2"/>
    <circle class="art-seal-ring" cx="348" cy="342" r="26" stroke-width="1" stroke-dasharray="3 4"/>
    <path class="art-accent-stroke" d="M335 342l9 9 18-20" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

  const NAV_ITEMS = [
    { key: 'home', hash: '#/', icon: 'home', label: 'nav_home' },
    { key: 'tasks', hash: '#/tasks', icon: 'tasks', label: 'nav_tasks' },
    { key: 'train', hash: '#/train', icon: 'train', label: 'nav_train' },
    { key: 'concepts', hash: '#/concepts', icon: 'book', label: 'nav_concepts' },
  ];

  const LANG_NAMES = { ru: 'Русский', uk: 'Українська', en: 'English' };

  const STATUS_META = {
    verified: { key: 'status_verified', cls: 'ok', icon: 'seal' },
    partially_verified: { key: 'status_partially_verified', cls: 'warn', icon: 'check' },
    verification_incomplete: { key: 'status_verification_incomplete', cls: 'warn', icon: 'alert' },
    failed: { key: 'status_failed', cls: 'fail', icon: 'alert' },
    not_solved: { key: 'status_not_solved', cls: 'muted', icon: 'alert' },
  };

  const state = {
    boot: null,
    lang: 'ru',
    theme: 'light',
    route: { name: 'home' },
    catalog: { topic: 'all', query: '' },
    conceptsTopic: 'all',
    solutionDepth: 'detailed',
    custom: null,
  };

  let renderToken = 0;

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* storage is optional */
    }
  }

  function t(key) {
    const table = TEXT[state.lang] || TEXT.ru;
    if (table[key] !== undefined) return table[key];
    if (TEXT.ru[key] !== undefined) return TEXT.ru[key];
    return key;
  }

  function tf(key, vars) {
    let text = t(key);
    for (const [name, value] of Object.entries(vars || {})) {
      text = text.split('{' + name + '}').join(String(value));
    }
    return text;
  }

  function icon(name) {
    const span = document.createElement('span');
    span.className = 'icon';
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = ICONS[name] || '';
    return span;
  }

  function h(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
        else node.setAttribute(key, value === true ? '' : value);
      }
    }
    appendChildren(node, children);
    return node;
  }

  function appendChildren(node, children) {
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
  }

  async function api(path, body) {
    const options = body === undefined
      ? { method: 'GET' }
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
    let response;
    try {
      response = await fetch(path, options);
    } catch (error) {
      throw new Error(t('error_network'));
    }
    let payload = null;
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }
    if (!response.ok) {
      throw new Error((payload && payload.error) ? payload.error : 'HTTP ' + response.status);
    }
    return payload;
  }

  function localized(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    return value[state.lang] || value.ru || value.en || value.uk || '';
  }

  function findExample(id) {
    return (state.boot.examples || []).find((example) => example.id === id) || null;
  }

  function findConcept(id) {
    return (state.boot.concepts || []).find((concept) => concept.id === id) || null;
  }

  function topicLabel(id) {
    const topic = (state.boot.topics || []).find((item) => item.id === id);
    if (!topic) return id;
    return topic.label[state.lang] || topic.label.ru || id;
  }

  function topicChip(id) {
    return h('span', { class: 'chip chip--accent' }, topicLabel(id));
  }

  function formatValue(value) {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'number') return String(value);
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(formatValue).join(', ');
    if (typeof value === 'object') {
      if ('$text' in value) return String(value.$text);
      if ('$symbolic' in value) return String(value.$symbolic);
      if ('$float' in value && value.$float) return String(value.$float.value);
      if ('$domain' in value) return JSON.stringify(value.$domain);
      return JSON.stringify(value);
    }
    return String(value);
  }

  function formatAssignment(values) {
    return Object.entries(values).map(([name, value]) => name + ' = ' + formatValue(value)).join(', ');
  }

  function formatInterval(interval) {
    const lower = interval.lower === null || interval.lower === undefined ? '−∞' : formatValue(interval.lower);
    const upper = interval.upper === null || interval.upper === undefined ? '+∞' : formatValue(interval.upper);
    return (interval.lower_inclusive ? '[' : '(') + lower + '; ' + upper + (interval.upper_inclusive ? ']' : ')');
  }

  function statusMeta(status) {
    return STATUS_META[status] || STATUS_META.not_solved;
  }

  function targetPayload(target, extra) {
    const base = target && target.model ? { model: target.model } : { example_id: target ? target.exampleId : null };
    return Object.assign(base, extra || {});
  }

  function parseRoute() {
    const raw = (window.location.hash || '').replace(/^#/, '') || '/';
    const path = raw.split('?')[0];
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
    if (parts.length === 0) return { name: 'home' };
    if (parts[0] === 'tasks') return { name: 'tasks' };
    if (parts[0] === 'task' && parts[1]) return { name: 'task', id: parts[1] };
    if (parts[0] === 'train') return parts[1] ? { name: 'train', id: parts[1] } : { name: 'train' };
    if (parts[0] === 'concepts') return { name: 'concepts' };
    if (parts[0] === 'concept' && parts[1]) return { name: 'concept', id: parts[1] };
    if (parts[0] === 'custom') return parts[1] ? { name: 'customProblem', id: parts[1] } : { name: 'custom' };
    return { name: 'notfound' };
  }

  function navKeyFor(route) {
    if (route.name === 'task') return 'tasks';
    if (route.name === 'concept') return 'concepts';
    if (route.name === 'custom' || route.name === 'customProblem') return 'tasks';
    if (route.name === 'home' || route.name === 'tasks' || route.name === 'train' || route.name === 'concepts') return route.name;
    return '';
  }

  function setupShell() {
    document.querySelectorAll('.js-lang').forEach((select) => {
      select.replaceChildren(...Object.entries(LANG_NAMES).map(([code, name]) => h('option', { value: code }, name)));
      select.addEventListener('change', () => {
        state.lang = select.value;
        storageSet('lumen.lang', state.lang);
        renderRoute();
      });
    });
    document.querySelectorAll('.js-theme').forEach((button) => button.addEventListener('click', toggleTheme));

    const sideNav = document.getElementById('side-nav');
    sideNav.replaceChildren(...NAV_ITEMS.map((item) => h('a', { class: 'side-nav__item', href: item.hash, 'data-nav': item.key },
      icon(item.icon), h('span', { 'data-nav-label': item.label }))));

    const tabbar = document.getElementById('tabbar');
    tabbar.replaceChildren(...NAV_ITEMS.map((item) => h('a', { class: 'tabbar__item', href: item.hash, 'data-nav': item.key },
      icon(item.icon), h('span', { 'data-nav-label': item.label }))));

    const skip = document.getElementById('skip-link');
    skip.addEventListener('click', (event) => {
      event.preventDefault();
      const main = document.getElementById('main');
      main.focus();
      main.scrollIntoView();
    });
  }

  function updateShell() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('.js-lang').forEach((select) => {
      select.value = state.lang;
      select.setAttribute('aria-label', t('lang_label'));
    });
    document.querySelectorAll('.js-theme').forEach((button) => {
      const dark = state.theme === 'dark';
      button.replaceChildren(icon(dark ? 'sun' : 'moon'));
      const label = t(dark ? 'theme_to_light' : 'theme_to_dark');
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    const skip = document.getElementById('skip-link');
    if (skip) skip.textContent = t('skip');
    const tagline = document.getElementById('brand-tagline');
    if (tagline) tagline.textContent = t('tagline');
    const meta = document.getElementById('sidebar-meta');
    if (meta) meta.textContent = t('sidebar_meta');
    const sideNav = document.getElementById('side-nav');
    if (sideNav) sideNav.setAttribute('aria-label', t('nav_aria'));
    const tabbar = document.getElementById('tabbar');
    if (tabbar) tabbar.setAttribute('aria-label', t('nav_aria'));
    document.querySelectorAll('[data-nav-label]').forEach((node) => {
      node.textContent = t(node.getAttribute('data-nav-label'));
    });
  }

  function setActiveNav(key) {
    document.querySelectorAll('[data-nav]').forEach((link) => {
      if (link.getAttribute('data-nav') === key) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    storageSet('lumen.theme', state.theme);
    document.documentElement.dataset.theme = state.theme;
    updateShell();
  }

  function skeletonLines(count) {
    const widths = [92, 76, 58, 84, 46];
    return h('div', { class: 'skeleton-stack', 'aria-hidden': 'true' },
      Array.from({ length: count }, (_, index) => h('div', { class: 'skeleton skeleton-line', style: 'width:' + widths[index % widths.length] + '%' })));
  }

  function skeletonCard(lines) {
    return h('div', { class: 'card step', 'aria-hidden': 'true' }, skeletonLines(lines));
  }

  function answerSkeleton() {
    return h('div', { class: 'card answer', 'aria-hidden': 'true' },
      h('div', { class: 'skeleton skeleton-line', style: 'width: 24%' }),
      h('div', { class: 'skeleton skeleton-line skeleton-line--lg', style: 'width: 42%; margin-top: 16px' }),
      h('div', { class: 'skeleton skeleton-line', style: 'width: 58%; margin-top: 16px' }),
    );
  }

  function errorCard(error, onRetry) {
    return h('div', { class: 'card message-card message-card--error', role: 'alert' },
      h('span', { class: 'message-card__icon' }, icon('alert')),
      h('div', null,
        h('h3', null, t('error_title')),
        h('p', null, (error && error.message) ? error.message : t('error_network')),
      ),
      h('button', { class: 'button button--ghost', type: 'button', onClick: onRetry }, icon('refresh'), t('retry')),
    );
  }

  function missingBlock(items) {
    return h('div', null,
      h('h5', { class: 'refs-title' }, t('solution_missing_title')),
      h('ul', { class: 'note-list' }, items.map((item) => h('li', null, typeof item === 'string' ? item : formatValue(item)))),
    );
  }

  function conceptRefCard(item) {
    const id = typeof item === 'string' ? item : item.id;
    const known = findConcept(id) || {};
    const title = typeof item === 'string' ? (localized(known.title) || id) : (item.title || localized(known.title) || id);
    const definition = typeof item === 'string' ? localized(known.definition) : (item.definition || '');
    return h('a', { class: 'ref-card', href: '#/concept/' + encodeURIComponent(id) },
      h('span', { class: 'ref-card__title' }, title),
      definition ? h('span', { class: 'ref-card__def' }, definition) : null,
    );
  }

  function refSection(title, items) {
    return h('div', { class: 'concept-refs' },
      h('h5', { class: 'refs-title' }, title),
      h('div', { class: 'ref-grid' }, items.map(conceptRefCard)),
    );
  }

  function fieldBlock(labelKey, text, mono) {
    return h('div', { class: 'field' },
      h('span', { class: 'field__label' }, t(labelKey)),
      mono ? h('pre', { class: 'formula' }, text) : h('p', { class: 'field__text' }, text),
    );
  }

  function fillStepBody(container, step, depth) {
    const detailed = step.detailed || {};
    if (depth === 'short') {
      if (detailed.result) container.append(fieldBlock('field_result', detailed.result));
      return;
    }
    if (detailed.what) container.append(fieldBlock('field_what', detailed.what));
    if (detailed.why) container.append(fieldBlock('field_why', detailed.why));
    if (detailed.formula) container.append(fieldBlock('field_formula', detailed.formula, true));
    if (detailed.substitution) container.append(fieldBlock('field_substitution', detailed.substitution, true));
    if (detailed.result) container.append(fieldBlock('field_result', detailed.result));
    const deep = step.deep || {};
    if (depth === 'deep' && (deep.intro || (deep.micro_steps || []).length)) {
      container.append(h('div', { class: 'deep-box' },
        deep.intro ? h('p', null, deep.intro) : null,
        (deep.micro_steps || []).length ? h('ol', { class: 'micro-steps' }, deep.micro_steps.map((text) => h('li', null, text))) : null,
      ));
    }
    if (detailed.warnings) {
      container.append(h('details', { class: 'step__notes' },
        h('summary', null, t('field_conditions')),
        h('p', null, detailed.warnings),
      ));
    }
  }

  function angleBox(angles, onPick) {
    const list = angles || [];
    if (!list.length) return null;
    const textSlot = h('div', { class: 'angle-text', 'aria-live': 'polite' });
    const segmented = h('div', { class: 'segmented segmented--wrap', role: 'group', 'aria-label': t('angle_label') });
    for (const angle of list) {
      const button = h('button', { type: 'button', 'aria-pressed': 'false' }, t('angle_' + angle));
      button.addEventListener('click', async () => {
        if (button.getAttribute('aria-pressed') === 'true') {
          button.setAttribute('aria-pressed', 'false');
          textSlot.replaceChildren();
          return;
        }
        segmented.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button ? 'true' : 'false'));
        textSlot.replaceChildren(h('p', { class: 'muted' }, t('solution_step_working')));
        try {
          const text = await onPick(angle);
          if (text === null || text === undefined) return;
          textSlot.replaceChildren(text ? h('p', { class: 'field__text' }, text) : h('p', { class: 'muted' }, t('angle_fallback')));
        } catch (error) {
          textSlot.replaceChildren(h('p', { class: 'form-error' }, (error && error.message) || t('solution_step_error')));
        }
      });
      segmented.append(button);
    }
    return h('div', { class: 'angle-box' },
      h('h5', { class: 'refs-title' }, t('angle_label')),
      segmented,
      textSlot,
    );
  }

  function renderScaffold(scaffold, ctx, num) {
    const panel = h('div', { class: 'deep-panel' });
    if (scaffold.step) {
      const body = h('div', { class: 'step__body' });
      fillStepBody(body, scaffold.step, 'deep');
      panel.append(body);
      const angles = angleBox(scaffold.step.angles_available, async (angle) => {
        const response = await api('/api/explain', targetPayload(ctx, { language: state.lang, depth: 'deep', step: num, angle }));
        if (!ctx.alive()) return null;
        const step = (response.payload || {}).step || {};
        return step.angle_text || '';
      });
      if (angles) panel.append(angles);
    }
    if ((scaffold.prerequisites || []).length) panel.append(refSection(t('solution_prereq_title'), scaffold.prerequisites));
    if ((scaffold.related || []).length) panel.append(refSection(t('solution_related_title'), scaffold.related));
    if ((scaffold.missing || []).length) panel.append(missingBlock(scaffold.missing));
    return panel;
  }

  function renderStepCard(step, index, depth, ctx) {
    const num = step.step_id !== null && step.step_id !== undefined ? step.step_id : index + 1;
    const body = h('div', { class: 'step__body' });
    fillStepBody(body, step, depth);
    const article = h('li', { class: 'step card' },
      h('div', { class: 'step__head' },
        h('span', { class: 'step__num', 'aria-hidden': 'true' }, String(num)),
        h('div', null,
          h('h4', { class: 'step__title' }, step.title || tf('solution_step_n', { n: num })),
          step.short ? h('p', { class: 'step__short' }, step.short) : null,
        ),
      ),
      body,
    );
    if (ctx.allowDeep !== false) {
      const panel = h('div', { class: 'step__deep', hidden: true });
      const button = h('button', { class: 'button button--quiet', type: 'button', 'aria-expanded': 'false' }, icon('spark'), t('solution_step_deepen'));
      let loaded = false;
      button.addEventListener('click', async () => {
        const opening = panel.hidden;
        if (!opening) {
          panel.hidden = true;
          button.setAttribute('aria-expanded', 'false');
          button.replaceChildren(icon('spark'), t('solution_step_deepen'));
          return;
        }
        panel.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        button.replaceChildren(icon('spark'), t('solution_step_collapse'));
        if (loaded) return;
        panel.replaceChildren(h('p', { class: 'muted' }, t('solution_step_working')));
        try {
          const response = await api('/api/explain', targetPayload(ctx, { language: state.lang, depth: 'deep', step: num }));
          if (!ctx.alive()) return;
          if (response.kind === 'scaffold') {
            panel.replaceChildren(renderScaffold(response.payload || {}, ctx, num));
            loaded = true;
          } else {
            panel.replaceChildren(h('p', { class: 'form-error' }, t('solution_step_error')));
          }
        } catch (error) {
          if (!ctx.alive()) return;
          panel.replaceChildren(h('p', { class: 'form-error' }, (error && error.message) || t('solution_step_error')));
        }
      });
      article.append(h('div', { class: 'step__actions' }, button), panel);
    }
    return article;
  }

  function depthControl(current, onSelect) {
    const wrap = h('div', { class: 'segmented', role: 'group', 'aria-label': t('depth_label') });
    for (const depth of ['short', 'detailed', 'deep']) {
      wrap.append(h('button', {
        type: 'button',
        'aria-pressed': depth === current ? 'true' : 'false',
        onClick: () => onSelect(depth),
      }, t('depth_' + depth)));
    }
    return wrap;
  }

  function taskRow(example, index, prefix) {
    return h('li', null,
      h('a', { class: 'task-row', href: prefix + encodeURIComponent(example.id) },
        h('span', { class: 'task-row__index', 'aria-hidden': 'true' }, String(index + 1).padStart(2, '0')),
        h('span', null,
          h('span', { class: 'task-row__title' }, example.description),
          h('span', { class: 'task-row__meta' }, topicLabel(example.topic)),
        ),
        h('span', { class: 'task-row__arrow' }, icon('arrowRight')),
      ),
    );
  }

  /* Home */

  function stat(value, label) {
    return h('div', { class: 'stat' },
      h('dt', { class: 'stat__label' }, label),
      h('dd', { class: 'stat__value' }, String(value)),
    );
  }

  function howItem(num, title, text) {
    return h('li', { class: 'how-item' },
      h('span', { class: 'how-item__num', 'aria-hidden': 'true' }, num),
      h('div', null,
        h('h3', { class: 'how-item__title' }, title),
        h('p', { class: 'how-item__text' }, text),
      ),
    );
  }

  function platformCard(modifier, status, title, text) {
    return h('article', { class: 'platform ' + modifier },
      h('p', { class: 'platform__status' }, status),
      h('h3', { class: 'platform__title' }, title),
      h('p', { class: 'platform__text' }, text),
    );
  }

  function renderHome({ view }) {
    const boot = state.boot;
    const knowledge = boot.knowledge;
    const examples = boot.examples.length;
    document.title = 'LUMEN — ' + t('tagline');

    const art = h('div', { class: 'hero__art', 'aria-hidden': 'true' });
    art.innerHTML = HERO_ART;

    const hero = h('section', { class: 'hero' },
      h('div', { class: 'hero__copy' },
        h('p', { class: 'eyebrow' }, t('home_eyebrow')),
        h('h1', { class: 'hero__title' }, t('home_title_a'), h('br'), h('em', null, t('home_title_b'))),
        h('p', { class: 'hero__lead' }, t('home_lead')),
        h('div', { class: 'hero__actions' },
          h('a', { class: 'button button--primary', href: '#/tasks' }, t('home_cta_tasks'), icon('arrowRight')),
          h('a', { class: 'button button--ghost', href: '#/custom' }, t('home_cta_custom')),
          h('a', { class: 'button button--ghost', href: '#/train' }, t('home_cta_train')),
        ),
      ),
      art,
    );

    const subjects = h('section', { class: 'section' },
      h('div', { class: 'section__head' }, h('h2', { class: 'section__title' }, t('home_subjects_title'))),
      h('div', { class: 'subject-grid' },
        h('a', { class: 'subject subject--active card', href: '#/tasks' },
          h('div', { class: 'subject__top' },
            h('h3', { class: 'subject__title' }, t('subject_math_title')),
            h('span', { class: 'badge badge--ok' }, t('available')),
          ),
          h('p', { class: 'subject__desc' }, tf('subject_math_desc', { rules: knowledge.rule_count, tasks: examples })),
          h('span', { class: 'subject__meta' }, t('home_cta_tasks'), icon('arrowRight')),
        ),
        h('article', { class: 'subject subject--soon' },
          h('div', { class: 'subject__top' },
            h('h3', { class: 'subject__title' }, t('subject_physics_title')),
            h('span', { class: 'badge' }, t('soon')),
          ),
          h('p', { class: 'subject__desc' }, t('subject_physics_desc')),
        ),
        h('article', { class: 'subject subject--soon' },
          h('div', { class: 'subject__top' },
            h('h3', { class: 'subject__title' }, t('subject_chemistry_title')),
            h('span', { class: 'badge' }, t('soon')),
          ),
          h('p', { class: 'subject__desc' }, t('subject_chemistry_desc')),
        ),
      ),
    );

    const stats = h('dl', { class: 'stat-band' },
      stat(examples, t('stat_problems')),
      stat(knowledge.rule_count, t('stat_rules')),
      stat(knowledge.concept_count, t('stat_concepts')),
      stat(boot.languages.length, t('stat_langs')),
    );

    const how = h('section', { class: 'section' },
      h('h2', { class: 'section__title' }, t('how_title')),
      h('ol', { class: 'how-list' },
        howItem('01', t('how_1_title'), t('how_1_text')),
        howItem('02', t('how_2_title'), t('how_2_text')),
        howItem('03', t('how_3_title'), t('how_3_text')),
      ),
    );

    const platforms = h('section', { class: 'section' },
      h('h2', { class: 'section__title' }, t('platforms_title')),
      h('div', { class: 'platform-grid' },
        platformCard('platform--now', t('platform_windows_status'), t('platform_windows_title'), t('platform_windows_text')),
        platformCard('platform--next', t('platform_android_status'), t('platform_android_title'), t('platform_android_text')),
        platformCard('platform--core', t('platform_core_status'), t('platform_core_title'), t('platform_core_text')),
      ),
    );

    const footer = h('footer', { class: 'page-footer' },
      h('p', null, tf('footer_note', { version: boot.app.version })),
    );

    view.replaceChildren(h('div', { class: 'screen' }, hero, subjects, stats, how, platforms, footer));
  }

  /* Tasks catalog */

  function chipButton(label, pressed, onSelect) {
    return h('button', {
      class: 'chip-button',
      type: 'button',
      'aria-pressed': pressed ? 'true' : 'false',
      onClick: onSelect,
    }, label);
  }

  function renderTasks({ view }) {
    const boot = state.boot;
    document.title = 'LUMEN — ' + t('tasks_title');

    const searchInput = h('input', {
      type: 'search',
      id: 'task-search',
      autocomplete: 'off',
      placeholder: t('tasks_search_placeholder'),
      value: state.catalog.query,
      onInput: (event) => {
        state.catalog.query = event.target.value;
        drawList();
      },
    });
    searchInput.setAttribute('aria-label', t('tasks_search_label'));

    const chips = h('div', { class: 'chip-row', role: 'group', 'aria-label': t('tasks_title') });
    const listSlot = h('div');
    const shown = h('p', { class: 'result-count', 'aria-live': 'polite' });

    function drawChips() {
      chips.replaceChildren(
        chipButton(t('tasks_all'), state.catalog.topic === 'all', () => {
          state.catalog.topic = 'all';
          drawChips();
          drawList();
        }),
        ...boot.topics.map((topic) => chipButton(
          topic.label[state.lang] + ' · ' + topic.count,
          state.catalog.topic === topic.id,
          () => {
            state.catalog.topic = topic.id;
            drawChips();
            drawList();
          },
        )),
      );
    }

    function drawList() {
      const query = state.catalog.query.trim().toLowerCase();
      const items = boot.examples.filter((example) => {
        if (state.catalog.topic !== 'all' && example.topic !== state.catalog.topic) return false;
        if (!query) return true;
        const haystack = (example.description + ' ' + example.id).toLowerCase();
        return query.split(/\s+/).every((word) => haystack.includes(word));
      });
      shown.textContent = tf('tasks_shown', { shown: items.length, total: boot.examples.length });
      if (items.length === 0) {
        listSlot.replaceChildren(h('div', { class: 'empty card' },
          h('p', null, t('tasks_empty')),
          h('button', {
            class: 'button button--ghost',
            type: 'button',
            onClick: () => {
              state.catalog.query = '';
              state.catalog.topic = 'all';
              searchInput.value = '';
              drawChips();
              drawList();
              searchInput.focus();
            },
          }, t('tasks_reset')),
        ));
        return;
      }
      listSlot.replaceChildren(h('ol', { class: 'task-list' },
        items.map((example, index) => taskRow(example, index, '#/task/'))));
    }

    drawChips();
    drawList();

    view.replaceChildren(h('div', { class: 'screen' },
      h('header', { class: 'page-head' },
        h('h2', { class: 'page-title' }, t('tasks_title')),
        h('p', { class: 'page-lead' }, tf('tasks_lead', { count: boot.examples.length })),
        h('div', { class: 'page-head__actions' },
          h('a', { class: 'button button--primary', href: '#/custom' }, icon('plus'), t('tasks_custom_cta')),
        ),
      ),
      h('div', { class: 'toolbar' }, h('div', { class: 'search' }, icon('search'), searchInput)),
      chips,
      shown,
      listSlot,
    ));
  }

  /* Solution screen */

  function renderStatement(example) {
    const statement = example.statement || {};
    const blocks = [];
    if ((statement.knowns || []).length) {
      blocks.push(h('div', { class: 'statement__block' },
        h('h3', null, t('solution_given')),
        h('ul', { class: 'known-list' }, statement.knowns.map((known) =>
          h('li', { class: 'known-chip' }, known.symbol + ' = ' + formatValue(known.value) + (known.unit ? ' ' + known.unit : '')))),
      ));
    }
    if ((statement.equations || []).length) {
      blocks.push(h('div', { class: 'statement__block statement__block--wide' },
        h('h3', null, t('solution_equations')),
        h('ul', { class: 'equation-list' }, statement.equations.map((equation) => h('li', null, equation))),
      ));
    }
    const wanted = ((statement.requested_outputs && statement.requested_outputs.length)
      ? statement.requested_outputs
      : (statement.unknowns || []).map((unknown) => unknown.symbol));
    if (wanted.length) {
      blocks.push(h('div', { class: 'statement__block' },
        h('h3', null, t('solution_find')),
        h('ul', { class: 'known-list' }, wanted.map((item) =>
          h('li', { class: 'known-chip known-chip--find' }, typeof item === 'string' ? item : (item.symbol || formatValue(item))))),
      ));
    }
    return h('section', { class: 'statement card' }, blocks);
  }

  function drawAnswer(slot, solve, example) {
    const status = solve.verification_status;
    const meta = statusMeta(status);
    const candidate = solve.candidate || {};
    const report = solve.verification || {};

    const values = [];
    if (status !== 'not_solved') {
      const unknown = ((example.statement && example.statement.unknowns) || [])[0];
      const unknownSymbol = (unknown && unknown.symbol) || 'x';
      for (const solution of candidate.solutions || []) {
        if (solution && solution.values) values.push(formatAssignment(solution.values));
      }
      const intervals = candidate.intervals && Array.isArray(candidate.intervals.intervals) ? candidate.intervals.intervals : [];
      if (intervals.length) values.push(unknownSymbol + ' ∈ ' + intervals.map(formatInterval).join(' ∪ '));
    }

    const checks = report.checks || [];
    const passed = checks.filter((check) => check.passed).length;
    const levels = (report.levels || []).map((level) => {
      const letter = String(level.level !== undefined ? level.level : '?').toUpperCase();
      const cls = level.passed ? 'ok' : (level.performed === false ? 'skip' : 'fail');
      return h('span', { class: 'level-pill level-pill--' + cls, title: letter }, letter);
    });

    const card = h('section', { class: 'answer card answer--' + meta.cls },
      h('div', { class: 'answer__head' },
        h('h3', { class: 'answer__label' }, t('solution_answer')),
        h('span', { class: 'seal seal--' + meta.cls }, icon(meta.icon), t(meta.key)),
      ),
      status === 'not_solved'
        ? h('p', { class: 'answer__values answer__values--muted' }, t('solution_not_solved_text'))
        : h('p', { class: 'answer__values' }, values.length ? values.join('; ') : '—'),
    );

    if (status === 'not_solved') {
      const reason = solve.solver_error || candidate.failure_reason;
      if (reason) {
        card.append(h('p', { class: 'answer__meta' }, tf('solution_failure_reason', { reason: typeof reason === 'string' ? reason : formatValue(reason) })));
      }
    } else {
      card.append(h('div', { class: 'answer__meta' },
        h('span', null, checks.length ? tf('solution_checks', { passed: passed, total: checks.length }) : t('solution_checks_none')),
        levels.length ? h('span', { class: 'level-pills', 'aria-hidden': 'true' }, levels) : null,
      ));
    }
    slot.replaceChildren(card);
  }

  async function renderSolutionView({ view, alive }, source) {
    document.title = 'LUMEN — ' + source.title;

    const answerSlot = h('div', { class: 'answer-slot', 'aria-live': 'polite' }, answerSkeleton());
    const stepsSlot = h('div', { class: 'steps-slot' });
    const root = h('div', { class: 'screen' },
      h('header', { class: 'page-head' },
        h('a', { class: 'back-link', href: source.backHref || '#/tasks' }, icon('arrowLeft'), source.backLabel || t('solution_back')),
        h('div', { class: 'task-heading' },
          topicChip(source.topic),
          h('h2', { class: 'page-title' }, source.title),
        ),
      ),
      renderStatement(source),
      answerSlot,
      stepsSlot,
    );
    view.replaceChildren(root);

    let solve;
    try {
      solve = await api('/api/solve', targetPayload(source));
    } catch (error) {
      if (!alive()) return;
      answerSlot.replaceChildren(errorCard(error, () => renderRoute()));
      return;
    }
    if (!alive()) return;
    drawAnswer(answerSlot, solve, source);

    const solved = solve.verification_status !== 'not_solved';
    const trainCta = source.exampleId
      ? h('a', { class: 'button button--primary', href: '#/train/' + encodeURIComponent(source.exampleId) }, icon('train'), t('solution_train_cta'))
      : null;
    let explainSeq = 0;
    const ctx = { exampleId: source.exampleId || null, model: source.model || null, alive };

    function drawExplanation(response) {
      const payload = response.payload || {};
      const steps = payload.steps || [];
      const area = h('div', { class: 'steps-area' });

      if (solved) {
        area.append(h('div', { class: 'steps-head' },
          h('h3', { class: 'section-title-sm' }, t('solution_steps_title')),
          depthControl(state.solutionDepth, (depth) => {
            if (state.solutionDepth === depth) return;
            state.solutionDepth = depth;
            loadExplanation(true);
          }),
        ));
      }

      if (steps.length) {
        area.append(h('ol', { class: 'steps' },
          steps.map((step, index) => renderStepCard(step, index, solved ? state.solutionDepth : 'detailed', ctx))));
      }
      if (!solved) {
        if (source.model) area.append(h('p', { class: 'feedback feedback--warn' }, t('custom_not_solved_note')));
        if (payload.summary) area.append(h('p', { class: 'page-lead' }, payload.summary));
        if (!steps.length) area.append(h('p', { class: 'muted' }, t('solution_not_solved_text')));
      }
      if ((payload.missing || []).length) area.append(missingBlock(payload.missing));
      if (solved && trainCta) area.append(h('div', { class: 'screen-actions' }, trainCta));
      stepsSlot.replaceChildren(area);
    }

    async function loadExplanation(withSkeleton) {
      const seq = ++explainSeq;
      if (withSkeleton) stepsSlot.replaceChildren(skeletonCard(4));
      try {
        const response = await api('/api/explain', targetPayload(source, { language: state.lang, depth: solved ? state.solutionDepth : 'detailed' }));
        if (!alive() || seq !== explainSeq) return;
        drawExplanation(response);
      } catch (error) {
        if (!alive() || seq !== explainSeq) return;
        stepsSlot.replaceChildren(errorCard(error, () => loadExplanation(true)));
      }
    }

    if (!solved) {
      stepsSlot.replaceChildren(skeletonCard(2));
    }
    await loadExplanation(false);
  }

  async function renderTaskScreen(env, id) {
    const example = findExample(id);
    if (!example) {
      renderNotFound({ view: env.view }, t('not_found_text'));
      return;
    }
    await renderSolutionView(env, {
      exampleId: id,
      model: null,
      title: example.description,
      topic: example.topic,
      statement: example.statement,
      backHref: '#/tasks',
      backLabel: t('solution_back'),
    });
  }

  /* Custom problem (#/custom) */

  const CUSTOM_STORAGE_KEY = 'lumen.custom.problems.v1';

  function loadCustomProblems() {
    const raw = storageGet(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => item && typeof item === 'object' && item.model);
    } catch (error) {
      return [];
    }
  }

  function saveCustomProblems(items) {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      /* storage unavailable: keep in-memory only */
    }
  }

  function customTitle(name) {
    return (name || '').trim() || t('custom_saved_untitled');
  }

  function statementFromModel(model) {
    return {
      knowns: model.knowns.map((known) => ({ symbol: known.symbol, value: known.value, unit: known.unit || null })),
      equations: model.equations.map((equation) => (typeof equation === 'string' ? equation : (equation && equation.text) || '')),
      inequalities: model.inequalities.slice(),
      requested_outputs: model.unknowns.map((unknown) => unknown.symbol),
      unknowns: model.unknowns.map((unknown) => ({ symbol: unknown.symbol })),
    };
  }

  function customIssueText(code, params) {
    return tf('custom_issue_' + code, params || {});
  }

  function validateCustomForm(form) {
    const issues = [];
    const seen = new Set();
    const knowns = form.knowns.filter((known) => known.symbol.trim() || String(known.value).trim());
    knowns.forEach((known, index) => {
      const symbol = known.symbol.trim();
      if (!symbol) {
        issues.push(customIssueText('symbol', { row: index + 1 }));
        return;
      }
      if (seen.has(symbol)) {
        issues.push(customIssueText('duplicate', { symbol }));
        return;
      }
      seen.add(symbol);
      const raw = String(known.value).trim().replace(',', '.');
      if (!raw) {
        issues.push(customIssueText('value', { symbol }));
        return;
      }
      if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(raw)) {
        issues.push(customIssueText('value_number', { symbol }));
      }
    });
    const equations = form.equations.split('\n').map((line) => line.trim()).filter(Boolean);
    const inequalities = form.inequalities.split('\n').map((line) => line.trim()).filter(Boolean);
    const unknowns = form.find.split(/[\s,;]+/).map((item) => item.trim()).filter(Boolean);
    if (!knowns.length && !equations.length && !inequalities.length) {
      issues.push(customIssueText('empty'));
    }
    if (!unknowns.length && (equations.length || inequalities.length)) {
      issues.push(customIssueText('unknowns'));
    }
    return { knowns, equations, inequalities, unknowns, issues };
  }

  function buildCustomModel(form, title, topicId) {
    return {
      schema_version: '1',
      problem_id: 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      domain: 'mathematics',
      topic: topicId,
      level: 'school',
      language: state.lang,
      knowns: form.knowns.map((known) => ({
        symbol: known.symbol.trim(),
        value: Number(String(known.value).trim().replace(',', '.')),
        unit: (known.unit || '').trim() || null,
      })),
      unknowns: form.unknowns.map((symbol) => ({ symbol })),
      equations: form.equations.slice(),
      inequalities: form.inequalities.slice(),
    };
  }

  function previewChipRow(label, items) {
    return h('div', { class: 'statement__block' },
      h('h5', { class: 'refs-title' }, label),
      h('ul', { class: 'known-list' }, items.length
        ? items.map((item) => h('li', { class: 'known-chip' }, item))
        : [h('li', { class: 'known-chip known-chip--find' }, t('custom_preview_none'))]),
    );
  }

  function renderCustomPreview(slot, form, topicId) {
    const parsed = validateCustomForm(form);
    const knowns = parsed.knowns.map((known) => {
      const raw = String(known.value).trim().replace(',', '.');
      const unit = (known.unit || '').trim();
      return known.symbol.trim() + ' = ' + (raw || '—') + (unit ? ' ' + unit : '');
    });
    const card = h('section', { class: 'card custom-preview' },
      h('h3', { class: 'section-title-sm' }, t('custom_preview_title')),
      parsed.knowns.length || parsed.equations.length || parsed.inequalities.length
        ? h('div', { class: 'statement custom-preview__body' },
            previewChipRow(t('custom_preview_given'), knowns),
            parsed.unknowns.length ? previewChipRow(t('custom_preview_find'), parsed.unknowns) : null,
            parsed.equations.length ? previewChipRow(t('custom_preview_equations'), parsed.equations) : null,
            parsed.inequalities.length ? previewChipRow(t('custom_preview_inequalities'), parsed.inequalities) : null,
          )
        : h('p', { class: 'muted' }, t('custom_preview_empty')),
    );
    slot.replaceChildren(card);
  }

  function downloadCustomExport(items) {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = h('a', { href: url, download: 'lumen-my-problems.json' });
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderCustomSaved(slot, onOpen) {
    const items = loadCustomProblems();
    const list = h('div', { class: 'custom-saved__list' });
    if (!items.length) {
      list.append(h('p', { class: 'muted' }, t('custom_saved_empty')));
    } else {
      items.forEach((item, index) => {
        list.append(h('div', { class: 'custom-saved__row' },
          h('button', {
            class: 'custom-saved__open',
            type: 'button',
            onClick: () => onOpen(item),
          }, customTitle(item.title)),
          h('span', { class: 'custom-saved__meta' }, item.model.topic),
          h('button', {
            class: 'button button--quiet',
            type: 'button',
            title: t('custom_saved_delete'),
            'aria-label': t('custom_saved_delete'),
            onClick: () => {
              if (!window.confirm(tf('custom_saved_delete_confirm', { name: customTitle(item.title) }))) return;
              items.splice(index, 1);
              saveCustomProblems(items);
              renderCustomSaved(slot, onOpen);
            },
          }, icon('close'), t('custom_saved_delete')),
        ));
      });
    }
    const fileInput = h('input', {
      type: 'file',
      accept: 'application/json,.json',
      class: 'visually-hidden-input',
    });
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const incoming = Array.isArray(parsed) ? parsed : [parsed];
          const valid = incoming.filter((item) => item && typeof item === 'object' && item.model);
          if (!valid.length) throw new Error('empty');
          const existing = loadCustomProblems();
          saveCustomProblems(existing.concat(valid));
          renderCustomSaved(slot, onOpen);
        } catch (error) {
          window.alert(t('custom_saved_import_error'));
        }
      };
      reader.readAsText(file);
    });
    const card = h('section', { class: 'card custom-saved' },
      h('div', { class: 'custom-saved__head' },
        h('h3', { class: 'section-title-sm' }, t('custom_saved_title')),
        h('div', { class: 'form-row' },
          h('button', {
            class: 'button button--quiet',
            type: 'button',
            title: t('custom_saved_export_title'),
            onClick: () => {
              const items = loadCustomProblems();
              if (items.length) downloadCustomExport(items);
            },
          }, t('custom_saved_export')),
          h('button', {
            class: 'button button--quiet',
            type: 'button',
            title: t('custom_saved_import_title'),
            onClick: () => fileInput.click(),
          }, t('custom_saved_import')),
        ),
      ),
      list,
      fileInput,
    );
    slot.replaceChildren(card);
  }

  function renderCustomScreen({ view, alive }) {
    const boot = state.boot;
    document.title = 'LUMEN — ' + t('custom_title');
    const mathTopics = boot.topics.filter((topic) => topic.input_schema);

    const form = {
      title: '',
      topic: (state.custom && state.custom.topic) || (mathTopics[0] ? mathTopics[0].id : 'algebra'),
      knowns: [{ symbol: '', value: '', unit: '' }],
      find: '',
      equations: '',
      inequalities: '',
    };

    const titleInput = h('input', {
      type: 'text',
      id: 'custom-title',
      autocomplete: 'off',
      placeholder: t('custom_title_placeholder'),
      value: form.title,
      onInput: (event) => {
        form.title = event.target.value;
        drawPreview();
      },
    });
    titleInput.setAttribute('aria-label', t('custom_title_label'));

    const topicSelect = h('select', {
      id: 'custom-topic',
      class: 'lang-select',
      onChange: (event) => {
        form.topic = event.target.value;
        drawTopicInfo();
        refreshDatalist();
        drawPreview();
      },
    }, mathTopics.map((topic) => h('option', { value: topic.id, selected: topic.id === form.topic }, topic.label[state.lang])));
    topicSelect.setAttribute('aria-label', t('custom_topic'));

    const givenRows = h('div', { class: 'custom-given__rows' });

    function addKnownRow(known) {
      if (!form.knowns.includes(known)) form.knowns.push(known);
      const row = h('div', { class: 'custom-given__row' });
      const symbolInput = h('input', {
        type: 'text',
        inputmode: 'text',
        autocomplete: 'off',
        list: 'custom-symbols',
        placeholder: 'a',
        value: known.symbol,
        onInput: (event) => {
          known.symbol = event.target.value;
          drawPreview();
        },
      });
      symbolInput.setAttribute('aria-label', t('custom_symbol'));
      const valueInput = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '3',
        value: known.value,
        onInput: (event) => {
          known.value = event.target.value;
          drawPreview();
        },
      });
      valueInput.setAttribute('aria-label', t('custom_value'));
      const unitInput = h('input', {
        type: 'text',
        autocomplete: 'off',
        placeholder: 'м',
        value: known.unit,
        onInput: (event) => {
          known.unit = event.target.value;
          drawPreview();
        },
      });
      unitInput.setAttribute('aria-label', t('custom_unit'));
      const removeButton = h('button', {
        class: 'button button--quiet',
        type: 'button',
        title: t('custom_remove'),
        'aria-label': t('custom_remove'),
        onClick: () => {
          row.remove();
          form.knowns = form.knowns.filter((item) => item !== known);
          drawPreview();
        },
      }, icon('close'));
      row.append(symbolInput, valueInput);
      const topic = currentTopic();
      if (topic && topic.input_schema.supports_units) row.append(unitInput);
      row.append(removeButton);
      givenRows.append(row);
    }

    const findInput = h('input', {
      type: 'text',
      autocomplete: 'off',
      placeholder: t('custom_find_placeholder'),
      value: form.find,
      onInput: (event) => {
        form.find = event.target.value;
        drawPreview();
      },
    });
    findInput.setAttribute('aria-label', t('custom_find'));

    const equationsInput = h('textarea', {
      id: 'custom-equations',
      rows: '3',
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: t('custom_equations_placeholder'),
      onInput: (event) => {
        form.equations = event.target.value;
        drawPreview();
      },
    });
    equationsInput.setAttribute('aria-label', t('custom_equations'));

    const inequalitiesInput = h('textarea', {
      id: 'custom-inequalities',
      rows: '2',
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: t('custom_inequalities_placeholder'),
      onInput: (event) => {
        form.inequalities = event.target.value;
        drawPreview();
      },
    });
    inequalitiesInput.setAttribute('aria-label', t('custom_inequalities'));

    const topicInfoSlot = h('div');
    const previewSlot = h('div', { class: 'custom-preview-slot' });
    const formError = h('p', { class: 'form-error', role: 'alert' });
    const savedSlot = h('div');
    const actions = h('div', { class: 'form-row custom-actions' });

    function currentTopic() {
      return mathTopics.find((topic) => topic.id === form.topic) || mathTopics[0];
    }

    function drawTopicInfo() {
      const topic = currentTopic();
      if (!topic) {
        topicInfoSlot.replaceChildren();
        return;
      }
      const schema = topic.input_schema;
      const quantities = schema.quantities.map((quantity) =>
        h('li', { class: 'known-chip', title: quantity.description || '' },
          quantity.symbol + (quantity.description ? ' — ' + quantity.description : '')));
      const rules = schema.rules.map((rule) => h('li', { class: 'rule-chip' }, rule.expression || rule.id));
      topicInfoSlot.replaceChildren(h('section', { class: 'card custom-topic-info' },
        h('h3', { class: 'section-title-sm' }, t('custom_topic_supports') + ' — ' + topic.label[state.lang]),
        h('div', { class: 'custom-topic-info__grid' },
          h('div', null,
            h('h5', { class: 'refs-title' }, t('custom_symbols_title')),
            quantities.length
              ? h('ul', { class: 'known-list known-list--wrap' }, quantities)
              : h('p', { class: 'muted' }, t('custom_topic_rules_empty')),
          ),
          rules.length
            ? h('div', null,
                h('h5', { class: 'refs-title' }, t('solution_equations')),
                h('ul', { class: 'rule-chip-list' }, rules))
            : null,
        ),
      ));
    }

    function drawPreview() {
      renderCustomPreview(previewSlot, form, form.topic);
    }

    function drawActions(check) {
      actions.replaceChildren(
        h('button', {
          class: 'button button--primary',
          type: 'button',
          onClick: () => submitCustom(true),
        }, icon('check'), t('custom_solve')),
        h('button', {
          class: 'button button--ghost',
          type: 'button',
          onClick: () => submitCustom(false),
        }, t('custom_check')),
      );
    }

    function presetButtons() {
      const topic = currentTopic();
      if (!topic) return [];
      return boot.examples
        .filter((example) => example.topic === topic.id)
        .slice(0, 6)
        .map((example) => chipButton(example.description.length > 42 ? example.description.slice(0, 41) + '…' : example.description, false, () => {
          fillFromExample(example.id);
        }));
    }

    function fillFromExample(id) {
      const example = findExample(id);
      if (!example) return;
      form.title = example.description;
      titleInput.value = form.title;
      form.find = ((example.statement.requested_outputs || []).length
        ? example.statement.requested_outputs
        : (example.statement.unknowns || []).map((unknown) => unknown.symbol)).join(', ');
      findInput.value = form.find;
      form.knowns = (example.statement.knowns || []).map((known) => ({
        symbol: known.symbol || '',
        value: String(known.value != null ? known.value : ''),
        unit: known.unit || '',
      }));
      if (!form.knowns.length) form.knowns = [{ symbol: '', value: '', unit: '' }];
      givenRows.replaceChildren();
      form.knowns.forEach(addKnownRow);
      form.equations = (example.statement.equations || []).join('\n');
      equationsInput.value = form.equations;
      form.inequalities = (example.statement.inequalities || []).join('\n');
      inequalitiesInput.value = form.inequalities;
      drawPreview();
    }

    function submitCustom(checkOnly) {
      const parsed = validateCustomForm(form);
      const topic = currentTopic();
      if (parsed.issues.length) {
        formError.replaceChildren(h('strong', null, t('custom_check_issues') + ' '));
        parsed.issues.forEach((issue, index) => {
          if (index) formError.append(' ');
          formError.append(issue);
        });
        return;
      }
      formError.replaceChildren();
      const model = buildCustomModel(parsed, form.title, topic.id);

      if (checkOnly) {
        api('/api/model/check', { model }).then((result) => {
          const issues = (result.issues || []).map((issue) => issue.message || String(issue));
          const warnings = (result.warnings || []).map((warning) => String(warning));
          if (issues.length) {
            formError.replaceChildren(h('strong', null, t('custom_check_issues') + ' '));
            issues.forEach((issue, index) => {
              if (index) formError.append(' ');
              formError.append(issue);
            });
            return;
          }
          const ok = h('p', { class: 'feedback feedback--ok' }, t('custom_check_ok'));
          if (warnings.length) {
            ok.append(h('span', { class: 'form-note' }, warnings.join(' · ')));
          }
          formError.replaceChildren(ok);
        }).catch((error) => {
          formError.replaceChildren(h('span', null, (error && error.message) || t('error_network')));
        });
        return;
      }

      if (!parsed.unknowns.length) {
        formError.replaceChildren(h('span', null, t('custom_issue_unknowns')));
        return;
      }

      state.custom = { model, title: customTitle(form.title), topic: form.topic };
      const items = loadCustomProblems();
      const existingIndex = items.findIndex((item) => item.model.problem_id === model.problem_id);
      const entry = { title: state.custom.title, topic: form.topic, model };
      if (existingIndex >= 0) items[existingIndex] = entry; else items.push(entry);
      saveCustomProblems(items);
      window.location.hash = '#/custom/' + encodeURIComponent(model.problem_id);
    }

    addKnownRow(form.knowns[0]);
    drawTopicInfo();
    drawPreview();
    renderCustomSaved(savedSlot, (item) => {
      state.custom = { model: item.model, title: customTitle(item.title), topic: item.model.topic };
      window.location.hash = '#/custom/' + encodeURIComponent(item.model.problem_id);
    });

    const symbolDatalist = h('datalist', { id: 'custom-symbols' });
    const presetsSlot = h('div', { class: 'chip-row' });
    const drawPresets = () => presetsSlot.replaceChildren(presetButtons());
    const refreshDatalist = () => {
      const topic = currentTopic();
      symbolDatalist.replaceChildren((topic ? topic.input_schema.quantities : []).map((quantity) =>
        h('option', { value: quantity.symbol }, quantity.description || '')));
      drawPresets();
    };
    refreshDatalist();

    view.replaceChildren(h('div', { class: 'screen' },
      h('header', { class: 'page-head' },
        h('h2', { class: 'page-title' }, t('custom_title')),
        h('p', { class: 'page-lead' }, t('custom_lead')),
      ),
      h('form', {
        class: 'custom-form',
        onSubmit: (event) => {
          event.preventDefault();
          submitCustom(true);
        },
      },
        h('div', { class: 'card custom-form__card' },
          h('div', { class: 'form-grid' },
            h('div', { class: 'input-field' },
              h('label', { for: 'custom-title' }, t('custom_title_label')),
              titleInput,
            ),
            h('div', { class: 'input-field' },
              h('label', { for: 'custom-topic' }, t('custom_topic')),
              topicSelect,
            ),
          ),
          h('fieldset', { class: 'custom-fieldset' },
            h('legend', null, t('custom_given')),
            h('p', { class: 'muted' }, t('custom_given_hint')),
            symbolDatalist,
            givenRows,
            h('button', {
              class: 'button button--quiet',
              type: 'button',
              onClick: () => addKnownRow({ symbol: '', value: '', unit: '' }),
            }, icon('plus'), t('custom_add_known')),
          ),
          h('div', { class: 'input-field' },
            h('label', { for: 'custom-find' }, t('custom_find')),
            findInput,
            h('p', { class: 'muted' }, t('custom_find_hint')),
          ),
          h('div', { class: 'form-grid' },
            h('div', { class: 'input-field' },
              h('label', { for: 'custom-equations' }, t('custom_equations')),
              equationsInput,
              h('p', { class: 'muted' }, t('custom_equations_hint')),
            ),
            h('div', { class: 'input-field' },
              h('label', { for: 'custom-inequalities' }, t('custom_inequalities')),
              inequalitiesInput,
              h('p', { class: 'muted' }, t('custom_inequalities_hint')),
            ),
          ),
          formError,
          actions,
        ),
        previewSlot,
        topicInfoSlot,
        h('section', { class: 'card custom-presets' },
          h('h3', { class: 'section-title-sm' }, t('custom_presets_title')),
          h('p', { class: 'muted' }, t('custom_presets_hint')),
          presetsSlot,
        ),
      ),
      savedSlot,
    ));
  }

  async function renderCustomProblemScreen(env, id) {
    const saved = loadCustomProblems().find((item) => item.model.problem_id === id)
      || (state.custom && state.custom.model && state.custom.model.problem_id === id ? state.custom : null);
    if (!saved) {
      renderNotFound({ view: env.view }, t('not_found_text'));
      return;
    }
    const model = saved.model;
    await renderSolutionView(env, {
      exampleId: null,
      model,
      title: customTitle(saved.title),
      topic: model.topic,
      statement: statementFromModel(model),
      backHref: '#/custom',
      backLabel: t('custom_back'),
    });
  }

  /* Training */

  function renderTrainPicker({ view }) {
    document.title = 'LUMEN — ' + t('train_title');
    const examples = state.boot.examples.filter((example) => example.expected_status !== 'not_solved');
    view.replaceChildren(h('div', { class: 'screen' },
      h('header', { class: 'page-head' },
        h('h2', { class: 'page-title' }, t('train_title')),
        h('p', { class: 'page-lead' }, t('train_lead')),
      ),
      h('h3', { class: 'section-title-sm' }, t('train_pick_title')),
      h('p', { class: 'page-lead train-pick-lead' }, t('train_pick_lead')),
      h('ol', { class: 'task-list' }, examples.map((example, index) => taskRow(example, index, '#/train/'))),
    ));
  }

  function drawTrain(slot, train, env) {
    const total = train.steps.length;

    if (train.solution) {
      const steps = train.solution.steps || [];
      slot.replaceChildren(h('div', { class: 'card train-card' },
        h('div', { class: 'steps-head' },
          h('h3', { class: 'section-title-sm' }, t('train_solution_title')),
          h('button', {
            class: 'button button--quiet',
            type: 'button',
            onClick: () => {
              train.solution = null;
              env.refresh();
            },
          }, t('train_hide_solution')),
        ),
        steps.length
          ? h('ol', { class: 'steps' }, steps.map((step, index) => renderStepCard(step, index, 'detailed', { exampleId: train.exampleId, alive: env.alive, allowDeep: false })))
          : h('p', { class: 'muted' }, t('train_not_solved')),
      ));
      return;
    }

    const step = train.steps[train.index];
    const stepId = step.step_id !== null && step.step_id !== undefined ? step.step_id : train.index + 1;
    const card = h('div', { class: 'card train-card' });
    const progressLabel = tf('train_step_of', { n: train.index + 1, total });
    const percent = Math.round((train.index / total) * 100);
    card.append(h('div', { class: 'train-progress' },
      h('span', null, progressLabel),
      h('div', {
        class: 'progress',
        role: 'progressbar',
        'aria-valuemin': '0',
        'aria-valuemax': String(total),
        'aria-valuenow': String(train.index + 1),
        'aria-label': progressLabel,
      }, h('div', { class: 'progress__bar', style: 'width:' + percent + '%' })),
    ));
    card.append(h('p', { class: 'train-prompt' }, t('train_prompt')));

    for (const hint of train.hints) {
      card.append(h('div', { class: 'hint' },
        h('span', { class: 'hint__label' }, tf('train_hint_label', { level: hint.level })),
        hint.title ? h('strong', null, hint.title) : null,
        h('p', { class: 'hint__text' }, hint.text || ''),
        hint.formula ? h('pre', { class: 'formula' }, hint.formula) : null,
      ));
    }

    if (!train.feedback) {
      const hintsFull = train.hints.length >= train.hintMax;
      const hintButton = h('button', {
        class: 'button button--ghost',
        type: 'button',
        disabled: train.hintBusy || hintsFull,
        onClick: async () => {
          if (train.hintBusy || train.hints.length >= train.hintMax) return;
          train.hintBusy = true;
          env.refresh();
          try {
            const level = train.hints.length + 1;
            const response = await api('/api/tutorial', { example_id: train.exampleId, language: state.lang, step: stepId, action: 'hint', level: level });
            if (!env.alive()) return;
            train.hintBusy = false;
            if (response.kind === 'hint' && response.payload) train.hints.push(response.payload);
            env.refresh();
          } catch (error) {
            if (!env.alive()) return;
            train.hintBusy = false;
            train.formError = (error && error.message) || t('solution_step_error');
            env.refresh();
          }
        },
      }, icon('spark'), train.hintBusy ? t('loading') : (hintsFull ? t('train_hints_done') : tf('train_hint_btn', { level: train.hints.length + 1, max: train.hintMax })));
      card.append(h('div', { class: 'train-actions' }, hintButton));

      const answerInput = h('input', {
        id: 'train-answer',
        type: 'text',
        autocomplete: 'off',
        spellcheck: 'false',
        placeholder: t('train_answer_placeholder'),
        value: train.draft.answer,
        onInput: (event) => { train.draft.answer = event.target.value; },
      });
      const ruleInput = h('input', {
        id: 'train-rule',
        type: 'text',
        autocomplete: 'off',
        spellcheck: 'false',
        placeholder: t('train_rule_placeholder'),
        value: train.draft.rule,
        onInput: (event) => { train.draft.rule = event.target.value; },
      });
      const exprInput = h('input', {
        id: 'train-expr',
        type: 'text',
        autocomplete: 'off',
        spellcheck: 'false',
        placeholder: t('train_expr_placeholder'),
        value: train.draft.expression,
        onInput: (event) => { train.draft.expression = event.target.value; },
      });
      const formError = h('p', { class: 'form-error', role: 'alert' }, train.formError || '');
      const submit = h('button', { class: 'button button--primary', type: 'submit', disabled: train.checkBusy },
        train.checkBusy ? t('train_checking') : t('train_check'));

      const form = h('form', {
        noValidate: true,
        onSubmit: async (event) => {
          event.preventDefault();
          const answer = train.draft.answer.trim();
          const rule = train.draft.rule.trim();
          const expression = train.draft.expression.trim();
          if (!answer && !rule && !expression) {
            formError.textContent = t('train_need_input');
            answerInput.focus();
            return;
          }
          formError.textContent = '';
          train.formError = '';
          train.checkBusy = true;
          env.refresh();
          try {
            const response = await api('/api/tutorial', {
              example_id: train.exampleId,
              language: state.lang,
              step: stepId,
              action: 'check',
              answer: answer || undefined,
              rule: rule || undefined,
              expression: expression || undefined,
            });
            if (!env.alive()) return;
            train.checkBusy = false;
            if (response.kind === 'feedback' && response.payload) train.feedback = response.payload;
            else if (response.kind === 'not_solved') train.feedback = { accepted: false, message: t('train_not_solved') };
            env.refresh();
          } catch (error) {
            if (!env.alive()) return;
            train.checkBusy = false;
            train.formError = (error && error.message) || t('solution_step_error');
            env.refresh();
          }
        },
      },
        h('div', { class: 'form-grid' },
          h('div', { class: 'input-field' }, h('label', { for: 'train-answer' }, t('train_answer_label')), answerInput),
          h('div', { class: 'input-field' }, h('label', { for: 'train-rule' }, t('train_rule_label')), ruleInput),
          h('div', { class: 'input-field' }, h('label', { for: 'train-expr' }, t('train_expr_label')), exprInput),
        ),
        h('div', { class: 'form-row' }, submit),
        formError,
      );
      card.append(form);
    } else {
      const feedback = train.feedback;
      const accepted = Boolean(feedback.accepted);
      const box = h('div', { class: 'feedback ' + (accepted ? 'feedback--ok' : 'feedback--no'), role: 'status' },
        h('h4', { class: 'feedback__title' }, icon(accepted ? 'check' : 'alert'), accepted ? t('train_accepted_title') : t('train_rejected_title')),
      );
      if (feedback.message) box.append(h('p', { class: 'feedback__message' }, feedback.message));
      if (!accepted && feedback.mistake) {
        box.append(h('p', { class: 'feedback__mistake' }, h('strong', null, t('train_mistake') + ': '), feedback.mistake));
      }
      if (feedback.explanation) {
        const body = h('div', { class: 'step__body' });
        fillStepBody(body, feedback.explanation, 'detailed');
        if (body.childNodes.length) box.append(body);
      }
      if ((feedback.prerequisites || []).length) box.append(refSection(t('solution_prereq_title'), feedback.prerequisites));
      if (!accepted && (feedback.missing || []).length) box.append(missingBlock(feedback.missing));

      if (accepted) {
        if (train.index + 1 < total) {
          box.append(h('div', { class: 'feedback-actions' },
            h('button', {
              class: 'button button--primary',
              type: 'button',
              onClick: () => {
                train.index += 1;
                train.hints = [];
                train.feedback = null;
                train.formError = '';
                train.draft = { answer: '', rule: '', expression: '' };
                env.refresh();
              },
            }, t('train_next_step'), icon('arrowRight'))));
        } else {
          box.append(h('div', { class: 'feedback-actions' },
            h('a', { class: 'button button--primary', href: '#/task/' + encodeURIComponent(train.exampleId) }, icon('check'), t('train_finish'))));
        }
      }
      card.append(box);
    }

    const revealButton = h('button', {
      class: 'button button--quiet',
      type: 'button',
      disabled: train.solutionBusy,
      onClick: async () => {
        if (train.solutionBusy) return;
        train.solutionBusy = true;
        env.refresh();
        try {
          const response = await api('/api/tutorial', { example_id: train.exampleId, language: state.lang, action: 'solution' });
          if (!env.alive()) return;
          train.solutionBusy = false;
          if (response.kind === 'solution') train.solution = response.payload;
          env.refresh();
        } catch (error) {
          if (!env.alive()) return;
          train.solutionBusy = false;
          train.formError = (error && error.message) || t('solution_step_error');
          env.refresh();
        }
      },
    }, icon('book'), train.solutionBusy ? t('train_reveal_loading') : t('train_reveal'));
    card.append(h('div', { class: 'train-reveal' }, revealButton));

    slot.replaceChildren(card);
  }

  async function renderTrainScreen({ view, alive }, id) {
    if (!id) {
      renderTrainPicker({ view });
      return;
    }
    const example = findExample(id);
    if (!example) {
      renderNotFound({ view }, t('not_found_text'));
      return;
    }
    document.title = 'LUMEN — ' + t('train_title');

    const slot = h('div', { class: 'train-slot', 'aria-live': 'polite' }, h('div', { class: 'card train-card' }, skeletonLines(4)));
    const root = h('div', { class: 'screen' },
      h('header', { class: 'page-head' },
        h('a', { class: 'back-link', href: '#/task/' + encodeURIComponent(id) }, icon('arrowLeft'), t('train_back_to_task')),
        h('div', { class: 'task-heading' },
          topicChip(example.topic),
          h('h2', { class: 'page-title' }, example.description),
        ),
      ),
      slot,
    );
    view.replaceChildren(root);

    let solve;
    try {
      solve = await api('/api/solve', { example_id: id });
    } catch (error) {
      if (!alive()) return;
      slot.replaceChildren(errorCard(error, () => renderRoute()));
      return;
    }
    if (!alive()) return;

    const steps = (solve.candidate && solve.candidate.steps) || [];
    if (solve.verification_status === 'not_solved' || steps.length === 0) {
      slot.replaceChildren(h('div', { class: 'card train-card' },
        h('p', null, t('train_not_solved')),
        h('a', { class: 'button button--ghost', href: '#/task/' + encodeURIComponent(id) }, icon('arrowLeft'), t('train_back_to_task')),
      ));
      return;
    }

    const train = {
      exampleId: id,
      steps: steps,
      index: 0,
      hints: [],
      hintMax: 3,
      hintBusy: false,
      checkBusy: false,
      feedback: null,
      formError: '',
      draft: { answer: '', rule: '', expression: '' },
      solution: null,
      solutionBusy: false,
    };
    const env = {
      alive: alive,
      refresh: () => {
        if (alive()) drawTrain(slot, train, env);
      },
    };
    drawTrain(slot, train, env);
  }

  /* Concepts */

  function renderConcepts({ view }) {
    const boot = state.boot;
    document.title = 'LUMEN — ' + t('concepts_title');
    const topics = boot.topics.filter((topic) => boot.concepts.some((concept) => concept.topic === topic.id));
    const chips = h('div', { class: 'chip-row', role: 'group', 'aria-label': t('concepts_title') });
    const gridSlot = h('div');

    function drawGrid() {
      const items = boot.concepts.filter((concept) => state.conceptsTopic === 'all' || concept.topic === state.conceptsTopic);
      if (!items.length) {
        gridSlot.replaceChildren(h('div', { class: 'empty card' }, h('p', null, t('concepts_empty'))));
        return;
      }
      gridSlot.replaceChildren(h('div', { class: 'concept-grid' }, items.map((concept) =>
        h('a', { class: 'concept-card card', href: '#/concept/' + encodeURIComponent(concept.id) },
          h('span', { class: 'concept-card__topic' }, topicLabel(concept.topic)),
          h('h3', { class: 'concept-card__title' }, localized(concept.title)),
          h('p', { class: 'concept-card__def' }, localized(concept.definition)),
        ))));
    }

    function drawChips() {
      chips.replaceChildren(
        chipButton(t('concepts_all'), state.conceptsTopic === 'all', () => {
          state.conceptsTopic = 'all';
          drawChips();
          drawGrid();
        }),
        ...topics.map((topic) => chipButton(
          topic.label[state.lang] + ' · ' + boot.concepts.filter((concept) => concept.topic === topic.id).length,
          state.conceptsTopic === topic.id,
          () => {
            state.conceptsTopic = topic.id;
            drawChips();
            drawGrid();
          },
        )),
      );
    }

    drawChips();
    drawGrid();

    view.replaceChildren(h('div', { class: 'screen' },
      h('header', { class: 'page-head' },
        h('h2', { class: 'page-title' }, t('concepts_title')),
        h('p', { class: 'page-lead' }, t('concepts_lead')),
      ),
      chips,
      gridSlot,
    ));
  }

  function ruleText(rule) {
    if (typeof rule === 'string') return rule;
    if (rule && typeof rule === 'object') return rule.rule_id || rule.id || rule.name || JSON.stringify(rule);
    return String(rule);
  }

  async function renderConceptScreen({ view, alive }, id) {
    const back = h('a', { class: 'back-link', href: '#/concepts' }, icon('arrowLeft'), t('concept_back'));
    const slot = h('div', null, skeletonCard(4));
    view.replaceChildren(h('div', { class: 'screen' }, back, slot));
    document.title = 'LUMEN — ' + t('concepts_title');

    let response;
    try {
      response = await api('/api/explain', { concept: id, language: state.lang, depth: 'detailed' });
    } catch (error) {
      if (alive()) slot.replaceChildren(errorCard(error, () => renderRoute()));
      return;
    }
    if (!alive()) return;

    const concept = response.payload || {};
    if (concept.title) document.title = 'LUMEN — ' + concept.title;

    const content = h('div', { class: 'screen' },
      back,
      h('header', { class: 'concept-hero' },
        concept.topic ? topicChip(concept.topic) : null,
        h('h2', { class: 'page-title' }, concept.title || id),
        h('p', { class: 'concept-hero__definition' }, concept.definition || ''),
      ),
    );

    const angles = angleBox(concept.angles_available, async (angle) => {
      const res = await api('/api/explain', { concept: id, language: state.lang, depth: 'detailed', angle });
      if (!alive()) return null;
      const payload = res.payload || {};
      return payload.angle_text || '';
    });
    if (angles) content.append(h('section', { class: 'concept-section' }, angles));

    if ((concept.examples || []).length) {
      content.append(h('section', { class: 'concept-section' },
        h('h3', null, t('concept_examples_title')),
        h('ul', { class: 'example-list' }, concept.examples.map((example) => h('li', { class: 'formula' }, localized(example)))),
      ));
    }
    if ((concept.prerequisites || []).length) {
      content.append(h('section', { class: 'concept-section' },
        h('h3', null, t('concept_prereq_title')),
        h('div', { class: 'ref-grid' }, concept.prerequisites.map(conceptRefCard)),
      ));
    }
    if ((concept.related || []).length) {
      content.append(h('section', { class: 'concept-section' },
        h('h3', null, t('concept_related_title')),
        h('div', { class: 'ref-grid' }, concept.related.map(conceptRefCard)),
      ));
    }
    if ((concept.used_by_rules || []).length) {
      content.append(h('section', { class: 'concept-section' },
        h('h3', null, t('concept_rules_title')),
        h('ul', { class: 'rule-chips' }, concept.used_by_rules.map((rule) => h('li', { class: 'rule-chip' }, ruleText(rule)))),
      ));
    }
    if ((concept.missing || []).length) {
      content.append(h('section', { class: 'concept-section' },
        h('h3', null, t('concept_notes_title')),
        h('ul', { class: 'note-list' }, concept.missing.map((item) => h('li', null, item))),
      ));
    }

    view.replaceChildren(content);
  }

  function renderNotFound({ view }, message) {
    document.title = 'LUMEN — ' + t('not_found_title');
    view.replaceChildren(h('div', { class: 'screen' },
      h('header', { class: 'page-head' },
        h('h2', { class: 'page-title' }, t('not_found_title')),
        h('p', { class: 'page-lead' }, message || t('not_found_text')),
      ),
      h('a', { class: 'button button--primary', href: '#/' }, icon('home'), t('not_found_home')),
    ));
  }

  /* Router */

  function renderRoute() {
    const token = ++renderToken;
    const view = document.getElementById('view');
    const route = parseRoute();
    state.route = route;
    updateShell();
    setActiveNav(navKeyFor(route));
    const main = document.getElementById('main');
    if (main) main.scrollTop = 0;
    window.scrollTo(0, 0);

    const ctx = {
      view: view,
      token: token,
      alive: () => token === renderToken,
    };

    switch (route.name) {
      case 'home':
        renderHome(ctx);
        break;
      case 'tasks':
        renderTasks(ctx);
        break;
      case 'task':
        renderTaskScreen(ctx, route.id);
        break;
      case 'custom':
        renderCustomScreen(ctx);
        break;
      case 'customProblem':
        renderCustomProblemScreen(ctx, route.id);
        break;
      case 'train':
        renderTrainScreen(ctx, route.id);
        break;
      case 'concepts':
        renderConcepts(ctx);
        break;
      case 'concept':
        renderConceptScreen(ctx, route.id);
        break;
      default:
        renderNotFound(ctx);
    }
  }

  function renderFatal(error) {
    const view = document.getElementById('view');
    if (!view) return;
    view.replaceChildren(h('div', { class: 'screen' },
      errorCard(error || new Error(t('error_network')), () => window.location.reload()),
    ));
  }

  async function init() {
    try {
      const savedLang = storageGet('lumen.lang');
      if (savedLang && TEXT[savedLang]) state.lang = savedLang;
      const savedTheme = storageGet('lumen.theme');
      const initialTheme = document.documentElement.dataset.theme;
      state.theme = savedTheme === 'dark' || savedTheme === 'light'
        ? savedTheme
        : (initialTheme === 'dark' ? 'dark' : 'light');
    } catch (error) {
      state.lang = 'ru';
    }

    setupShell();
    updateShell();

    window.addEventListener('hashchange', () => renderRoute());

    try {
      state.boot = await api('/api/bootstrap');
    } catch (error) {
      renderFatal(error);
      return;
    }
    renderRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
