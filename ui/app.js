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
      nav_help: 'Справка',
      help_button: 'Справка по этому разделу',
      help_title: 'Справка',
      help_lead: 'Короткие и понятные инструкции по всем разделам LUMEN: как вводить формулы, читать чертежи, тренироваться и проверять решения.',
      help_eyebrow: 'Руководство пользователя · офлайн',
      help_context_hint: 'Справка по текущему разделу всегда под рукой — кнопка «?» в шапке экрана.',
      help_section_tooltip: 'Справка по этому разделу',
      help_section_short: 'Справка',
      help_how_link: 'Как это работает?',
      help_toc_title: 'Оглавление',
      help_breadcrumbs_aria: 'Хлебные крошки справки',
      help_pager_aria: 'Навигация по разделам справки',
      help_back_to_hub: 'Вернуться в справку',
      help_see_also: 'См. также',
      help_prev_section: 'Предыдущий раздел',
      help_next_section: 'Следующий раздел',
      help_section_badge: 'Основной раздел',
      help_nested_subjects: 'Вложенные руководства по предметам',
      help_search_label: 'Поиск по справке',
      help_search_placeholder: 'Например: дробь, физика, закрыть приложение',
      help_search_empty: 'По этому запросу ничего не найдено.',
      help_error_title: 'Не удалось загрузить справку',
      help_error_desc: 'Проверьте локальные файлы приложения и попробуйте открыть раздел снова.',
      help_retry: 'Повторить',
      help_not_found_title: 'Раздел справки не найден',
      help_not_found_desc: 'Похоже, эта ссылка устарела. Откройте оглавление справки, чтобы выбрать нужную статью.',
      home_mode_open: 'Открыть',
      lang_label: 'Язык',
      theme_to_dark: 'Включить тёмную тему',
      theme_to_light: 'Включить светлую тему',
      studio_title: 'Оформление рабочего стола',
      studio_subtitle: '3 стиля вёрстки и 6 контрастных цветовых тем — сохраняются на устройстве',
      art_label: 'Иллюстрация по предмету',
      art_show_tooltip: 'Показать иллюстрацию',
      art_hide_tooltip: 'Скрыть иллюстрацию',
      art_next_tooltip: 'Нажмите, чтобы сменить иллюстрацию',
      art_toggle_title: 'Иллюстрация в боковой панели',
      art_toggle_desc: 'Художественные SVG-гравюры, сменяющиеся под текущий предмет.',
      style_picker_label: 'Стиль дизайна',
      style_notebook: 'Тетрадь',
      style_notebook_desc: 'Тёплые карточки, мягкие тени и учебный ритм.',
      style_drafting: 'Чертёж',
      style_drafting_desc: 'Миллиметровка, чёткие углы и метки привязки.',
      style_editorial: 'Атлас',
      style_editorial_desc: 'Журнальные линейки, акцентная типографика без рамок.',
      theme_picker_label: 'Цветовая тема',
      theme_mode_light: 'Светлая',
      theme_mode_dark: 'Тёмная',
      theme_parchment: 'Пергамент',
      theme_blueprint: 'Синька',
      theme_botanical: 'Лаборатория',
      theme_study: 'Кабинет',
      theme_slate: 'Обсерватория',
      theme_chalkboard: 'Меловая доска',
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
      lamp_aria: 'Качающаяся лампа LUMEN над листом с уравнением',
      lamp_nudge: 'Качнуть лампу',
      lamp_dim: 'Приглушить свет',
      lamp_bright: 'Полный свет',
      close_confirm: 'Закрыть LUMEN и остановить локальный сервер?',
      exit_button: 'Закрыть LUMEN',
      exit_dialog_title: 'Закрыть LUMEN?',
      exit_cancel: 'Отмена',
      exit_confirm: 'Закрыть',
      exit_stopping: 'Останавливаем локальный сервер…',
      exit_stopped: 'Сервер остановлен. Эту вкладку можно закрыть.',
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
      solution_inequalities: 'Неравенства',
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
      nav_help: 'Довідка',
      help_button: 'Довідка про цей розділ',
      help_title: 'Довідка',
      help_lead: 'Короткі й зрозумілі інструкції для всіх розділів LUMEN: як вводити формули, читати креслення, тренуватися та перевіряти розв’язки.',
      help_eyebrow: 'Посібник користувача · офлайн',
      help_context_hint: 'Довідка для поточного розділу завжди під рукою — кнопка «?» у шапці екрана.',
      help_section_tooltip: 'Довідка для цього розділу',
      help_section_short: 'Довідка',
      help_how_link: 'Як це працює?',
      help_toc_title: 'Зміст',
      help_breadcrumbs_aria: 'Навігаційний ланцюжок довідки',
      help_pager_aria: 'Навігація розділами довідки',
      help_back_to_hub: 'Повернутися до довідки',
      help_see_also: 'Див. також',
      help_prev_section: 'Попередній розділ',
      help_next_section: 'Наступний розділ',
      help_section_badge: 'Основний розділ',
      help_nested_subjects: 'Вкладені посібники за предметами',
      help_search_label: 'Пошук у довідці',
      help_search_placeholder: 'Наприклад: дріб, фізика, закрити застосунок',
      help_search_empty: 'За цим запитом нічого не знайдено.',
      help_error_title: 'Не вдалося завантажити довідку',
      help_error_desc: 'Перевірте локальні файли застосунку та спробуйте відкрити розділ знову.',
      help_retry: 'Повторити',
      help_not_found_title: 'Розділ довідки не знайдено',
      help_not_found_desc: 'Схоже, це посилання застаріло. Відкрийте зміст довідки, щоб обрати потрібну статтю.',
      home_mode_open: 'Відкрити',
      lang_label: 'Мова',
      theme_to_dark: 'Увімкнути темну тему',
      theme_to_light: 'Увімкнути світлу тему',
      studio_title: 'Оформлення робочого столу',
      studio_subtitle: '3 стилі верстки та 6 контрастних тем — зберігаються на пристрої',
      art_label: 'Ілюстрація за предметом',
      art_show_tooltip: 'Показати ілюстрацію',
      art_hide_tooltip: 'Сховати ілюстрацію',
      art_next_tooltip: 'Натисніть, щоб змінити ілюстрацію',
      art_toggle_title: 'Ілюстрація в бічній панелі',
      art_toggle_desc: 'Художні SVG-гравюри, що змінюються під поточний предмет.',
      style_picker_label: 'Стиль дизайну',
      style_notebook: 'Зошит',
      style_notebook_desc: 'Теплі картки, м’які тіні та навчальний ритм.',
      style_drafting: 'Креслення',
      style_drafting_desc: 'Міліметрівка, чіткі кути та мітки прив’язки.',
      style_editorial: 'Атлас',
      style_editorial_desc: 'Журнальні лінійки, акцентна типографіка без рамок.',
      theme_picker_label: 'Колірна тема',
      theme_mode_light: 'Світла',
      theme_mode_dark: 'Темна',
      theme_parchment: 'Пергамент',
      theme_blueprint: 'Синька',
      theme_botanical: 'Лабораторія',
      theme_study: 'Кабінет',
      theme_slate: 'Обсерваторія',
      theme_chalkboard: 'Крейдяна дошка',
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
      lamp_aria: 'Лампа LUMEN, що гойдається над аркушем із рівнянням',
      lamp_nudge: 'Гойднути лампу',
      lamp_dim: 'Приглушити світло',
      lamp_bright: 'Повне світло',
      close_confirm: 'Закрити LUMEN і зупинити локальний сервер?',
      exit_button: 'Закрити LUMEN',
      exit_dialog_title: 'Закрити LUMEN?',
      exit_cancel: 'Скасувати',
      exit_confirm: 'Закрити',
      exit_stopping: 'Зупиняємо локальний сервер…',
      exit_stopped: 'Сервер зупинено. Цю вкладку можна закрити.',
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
      solution_inequalities: 'Нерівності',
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
      nav_help: 'Help',
      help_button: 'Help for this section',
      help_title: 'Help',
      help_lead: 'Clear guides for every section of LUMEN: entering formulas, reading diagrams, practicing steps, and verifying solutions.',
      help_eyebrow: 'User guide · offline',
      help_context_hint: 'Help for the current section is always one click away — the ? button in the header.',
      help_section_tooltip: 'Help for this section',
      help_section_short: 'Help',
      help_how_link: 'How does this work?',
      help_toc_title: 'Contents',
      help_breadcrumbs_aria: 'Help breadcrumbs',
      help_pager_aria: 'Help section pager',
      help_back_to_hub: 'Back to Help',
      help_see_also: 'See also',
      help_prev_section: 'Previous section',
      help_next_section: 'Next section',
      help_section_badge: 'Core section',
      help_nested_subjects: 'Nested subject guides',
      help_search_label: 'Search help',
      help_search_placeholder: 'Try: fraction, physics, close app',
      help_search_empty: 'Nothing matched your search.',
      help_error_title: 'Could not load help',
      help_error_desc: 'Check the local app files and try loading this section again.',
      help_retry: 'Retry',
      help_not_found_title: 'Help section not found',
      help_not_found_desc: 'That link may be outdated. Return to the help index to choose an article.',
      home_mode_open: 'Open',
      lang_label: 'Language',
      theme_to_dark: 'Switch to dark theme',
      theme_to_light: 'Switch to light theme',
      studio_title: 'Desk appearance',
      studio_subtitle: '3 layout styles and 6 high-contrast color themes — saved locally',
      art_label: 'Subject illustration',
      art_show_tooltip: 'Show illustration',
      art_hide_tooltip: 'Hide illustration',
      art_next_tooltip: 'Click to switch illustration',
      art_toggle_title: 'Sidebar illustration',
      art_toggle_desc: 'Artistic SVG plates that rotate to match the active subject.',
      style_picker_label: 'Design style',
      style_notebook: 'Notebook',
      style_notebook_desc: 'Warm rounded sheets, soft elevation, textbook rhythm.',
      style_drafting: 'Drafting',
      style_drafting_desc: 'Graph paper grid, crisp corners, registration marks.',
      style_editorial: 'Atlas',
      style_editorial_desc: 'Editorial rules, bold serif headings, open layout.',
      theme_picker_label: 'Color theme',
      theme_mode_light: 'Light',
      theme_mode_dark: 'Dark',
      theme_parchment: 'Parchment',
      theme_blueprint: 'Blueprint',
      theme_botanical: 'Laboratory',
      theme_study: 'Study',
      theme_slate: 'Observatory',
      theme_chalkboard: 'Chalkboard',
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
      lamp_aria: 'Swinging LUMEN desk lamp over an equation sheet',
      lamp_nudge: 'Swing lamp',
      lamp_dim: 'Dim light',
      lamp_bright: 'Full light',
      close_confirm: 'Close LUMEN and stop the local server?',
      exit_button: 'Close LUMEN',
      exit_dialog_title: 'Close LUMEN?',
      exit_cancel: 'Cancel',
      exit_confirm: 'Close',
      exit_stopping: 'Stopping the local server…',
      exit_stopped: 'Server stopped. You can close this tab.',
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
      solution_inequalities: 'Inequalities',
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
      custom_unit_placeholder: 'м',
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
      custom_eyebrow: 'Рабочий лист · ввод на языке предмета',
      custom_ready: 'Готово к решению',
      custom_needs_fix: 'Нужно исправить',
      custom_checking: 'Проверяю…',
      custom_solving: 'Решаю…',
      custom_keypad_title: 'Математическая клавиатура',
      custom_keypad_show: 'Клавиатура',
      custom_keypad_hide: 'Скрыть',
      custom_key_index: 'Подстрочный индекс',
      custom_key_fraction: 'Дробь',
      custom_key_sqrt: 'Квадратный корень',
      custom_key_power: 'Степень',
      custom_key_backspace: 'Удалить символ',
      custom_tpl_pythagoras: 'Пифагор',
      custom_add_row: 'Добавить строку',
      custom_knowns_empty: 'Пока нет величин — добавьте строку или возьмите готовый пример.',
      custom_typeset_label: 'Как это увидит решатель',
      custom_check_err_title: 'Найдите и исправьте ({count}):',
      custom_error_line: 'Строка {line}: {message}',
      custom_save_btn: 'Сохранить',
      custom_saved_toast: 'Задача сохранена в «Моих задачах».',
      custom_yes_delete: 'Удалить',
      custom_cancel: 'Отмена',
      custom_warn_known_find: 'Символ «{symbol}» указан и в «Дано», и в «Найти».',
      mode_formulas: 'Формулы',
      mode_templates: 'Шаблоны',
      templates_title: 'Шаблоны задач',
      templates_eyebrow: 'Рабочий лист',
      templates_lead: '40 готовых расчётных шаблонов по математике, физике и химии: меняйте исходные данные — формулы, график и ответ пересчитываются на месте.',
      mode_similar: 'Похожие задачи',
      similar_title: 'Похожие задачи',
      similar_eyebrow: 'Библиотека задач',
      similar_lead: 'Готовые задачи по темам. Меняйте параметры — условие, ответ и шаги пересчитаются.',
      similar_search_label: 'Поиск по задачам',
      similar_search_placeholder: 'Например: процент, дробь, площадь',
      similar_all_topics: 'Все темы',
      similar_empty: 'Ничего не найдено. Измените запрос или выберите другую тему.',
      similar_count: 'Задач: {count}',
      similar_variants: 'Вариантов: {count}',
      similar_difficulty: 'Сложность: {level} из 5',
      similar_solve: 'Решить',
      similar_back: 'К задачам',
      similar_params_title: 'Параметры задачи',
      similar_params_lead: 'Меняйте значения — условие, ответ и шаги пересчитаются.',
      similar_decrease: 'Уменьшить',
      similar_increase: 'Увеличить',
      similar_open_custom: 'Открыть как свою задачу',
      similar_save_custom: 'В «Мои задачи»',
      similar_saved: 'Задача сохранена в «Мои задачи».',
      similar_save_error: 'Не удалось сохранить задачу в браузере.',
      similar_load_error: 'Не удалось загрузить библиотеку задач.',
      similar_retry: 'Повторить',
      similar_statement_title: 'Условие',
      similar_topic_filter: 'Тема',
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
      custom_unit_placeholder: 'м',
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
      custom_eyebrow: 'Робочий аркуш · ввід мовою предмета',
      custom_ready: 'Готово до розв’язування',
      custom_needs_fix: 'Потрібно виправити',
      custom_checking: 'Перевіряю…',
      custom_solving: 'Розв’язую…',
      custom_keypad_title: 'Математична клавіатура',
      custom_keypad_show: 'Клавіатура',
      custom_keypad_hide: 'Сховати',
      custom_key_index: 'Підрядковий індекс',
      custom_key_fraction: 'Дріб',
      custom_key_sqrt: 'Квадратний корінь',
      custom_key_power: 'Степінь',
      custom_key_backspace: 'Видалити символ',
      custom_tpl_pythagoras: 'Піфагор',
      custom_add_row: 'Додати рядок',
      custom_knowns_empty: 'Поки немає величин — додайте рядок або візьміть готовий приклад.',
      custom_typeset_label: 'Як це побачить розв’язувач',
      custom_check_err_title: 'Знайдіть і виправте ({count}):',
      custom_error_line: 'Рядок {line}: {message}',
      custom_save_btn: 'Зберегти',
      custom_saved_toast: 'Задачу збережено в «Моїх задачах».',
      custom_yes_delete: 'Видалити',
      custom_cancel: 'Скасувати',
      custom_warn_known_find: 'Символ «{symbol}» вказано і в «Дано», і в «Знайти».',
      mode_formulas: 'Формули',
      mode_templates: 'Шаблони',
      templates_title: 'Шаблони задач',
      templates_eyebrow: 'Робочий аркуш',
      templates_lead: '40 готових розрахункових шаблонів з математики, фізики та хімії: змінюйте вихідні дані — формули, графік і відповідь перераховуються на місці.',
      mode_similar: 'Схожі задачі',
      similar_title: 'Схожі задачі',
      similar_eyebrow: 'Бібліотека задач',
      similar_lead: 'Готові задачі за темами. Змінюйте параметри — умова, відповідь і кроки перерахуються.',
      similar_search_label: 'Пошук за задачами',
      similar_search_placeholder: 'Наприклад: відсоток, дріб, площа',
      similar_all_topics: 'Усі теми',
      similar_empty: 'Нічого не знайдено. Змініть запит або виберіть іншу тему.',
      similar_count: 'Задач: {count}',
      similar_variants: 'Варіантів: {count}',
      similar_difficulty: 'Складність: {level} з 5',
      similar_solve: 'Розв’язати',
      similar_back: 'До задач',
      similar_params_title: 'Параметри задачі',
      similar_params_lead: 'Змінюйте значення — умова, відповідь і кроки перерахуються.',
      similar_decrease: 'Зменшити',
      similar_increase: 'Збільшити',
      similar_open_custom: 'Відкрити як свою задачу',
      similar_save_custom: 'У «Мої задачі»',
      similar_saved: 'Задачу збережено в «Мої задачі».',
      similar_save_error: 'Не вдалося зберегти задачу в браузері.',
      similar_load_error: 'Не вдалося завантажити бібліотеку задач.',
      similar_retry: 'Повторити',
      similar_statement_title: 'Умова',
      similar_topic_filter: 'Тема',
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
      custom_unit_placeholder: 'm',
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
      custom_eyebrow: 'Worksheet · input in the language of the subject',
      custom_ready: 'Ready to solve',
      custom_needs_fix: 'Needs fixing',
      custom_checking: 'Checking…',
      custom_solving: 'Solving…',
      custom_keypad_title: 'Math keypad',
      custom_keypad_show: 'Keypad',
      custom_keypad_hide: 'Hide',
      custom_key_index: 'Subscript index',
      custom_key_fraction: 'Fraction',
      custom_key_sqrt: 'Square root',
      custom_key_power: 'Power',
      custom_key_backspace: 'Delete character',
      custom_tpl_pythagoras: 'Pythagoras',
      custom_add_row: 'Add row',
      custom_knowns_empty: 'No quantities yet — add a row or pick a ready example.',
      custom_typeset_label: 'How the solver reads it',
      custom_check_err_title: 'Fix these ({count}):',
      custom_error_line: 'Line {line}: {message}',
      custom_save_btn: 'Save',
      custom_saved_toast: 'Saved to My problems.',
      custom_yes_delete: 'Delete',
      custom_cancel: 'Cancel',
      custom_warn_known_find: 'Symbol "{symbol}" is listed in both Given and Find.',
      mode_formulas: 'Formulas',
      mode_templates: 'Templates',
      templates_title: 'Task templates',
      templates_eyebrow: 'Worksheet',
      templates_lead: '40 ready-made calculation templates for maths, physics and chemistry: change the inputs and the formulas, plot and answer recompute instantly.',
      mode_similar: 'Similar problems',
      similar_title: 'Similar problems',
      similar_eyebrow: 'Problem library',
      similar_lead: 'Ready-made problems by topic. Change the parameters — statement, answer and steps are recalculated.',
      similar_search_label: 'Search problems',
      similar_search_placeholder: 'For example: percent, fraction, area',
      similar_all_topics: 'All topics',
      similar_empty: 'Nothing found. Change the query or pick another topic.',
      similar_count: 'Problems: {count}',
      similar_variants: 'Variants: {count}',
      similar_difficulty: 'Difficulty: {level} of 5',
      similar_solve: 'Solve',
      similar_back: 'Back to problems',
      similar_params_title: 'Problem parameters',
      similar_params_lead: 'Change the values — statement, answer and steps are recalculated.',
      similar_decrease: 'Decrease',
      similar_increase: 'Increase',
      similar_open_custom: 'Open as my own problem',
      similar_save_custom: 'To My problems',
      similar_saved: 'Saved to My problems.',
      similar_save_error: 'Could not save the problem in the browser.',
      similar_load_error: 'Could not load the problem library.',
      similar_retry: 'Retry',
      similar_statement_title: 'Statement',
      similar_topic_filter: 'Topic',
    },
  };

  const SCENE_TEXT = {
    ru: {
      mode_scenes: 'Сцены-шаблоны',
      scenes_title: 'Сцены-шаблоны',
      scenes_eyebrow: 'Геометрия на рисунке',
      scenes_lead: 'Выберите чертёж, отметьте что дано и что найти — LUMEN нарисует подписи и решит задачу с проверкой.',
      scenes_back: 'К сценам',
      scenes_count: 'Сценариев: {count}',
      scenes_given: 'Дано',
      scenes_find: 'Найти',
      scenes_target_label: 'Что найти',
      scenes_given_hint: 'Измените значения — рисунок и решение пересчитаются.',
      scenes_solve: 'Решить',
      scenes_value_error: 'Введите положительное число для {symbol}',
      scenes_not_found: 'Сцена не найдена.',
      scenes_empty: 'Сцен пока нет.',
      scenes_subject_planimetry: 'Планиметрия',
      scenes_subject_stereometry: 'Стереометрия',
      scenes_aria: 'Чертёж сцены: {title}',
      scenes_open: 'Открыть сцену',
      scenes_notes: 'Правила сцены',
      scenes_value_unknown: '?',
    },
    uk: {
      mode_scenes: 'Сцени-шаблони',
      scenes_title: 'Сцени-шаблони',
      scenes_eyebrow: 'Геометрія на рисунку',
      scenes_lead: 'Виберіть креслення, позначте що дано і що знайти — LUMEN намалює підписи і розв’яже задачу з перевіркою.',
      scenes_back: 'До сцен',
      scenes_count: 'Сценаріїв: {count}',
      scenes_given: 'Дано',
      scenes_find: 'Знайти',
      scenes_target_label: 'Що знайти',
      scenes_given_hint: 'Змініть значення — рисунок і розв’язок перерахуються.',
      scenes_solve: 'Розв’язати',
      scenes_value_error: 'Введіть додатне число для {symbol}',
      scenes_not_found: 'Сцену не знайдено.',
      scenes_empty: 'Сцен поки немає.',
      scenes_subject_planimetry: 'Планіметрія',
      scenes_subject_stereometry: 'Стереометрія',
      scenes_aria: 'Креслення сцени: {title}',
      scenes_open: 'Відкрити сцену',
      scenes_notes: 'Правила сцени',
      scenes_value_unknown: '?',
    },
    en: {
      mode_scenes: 'Scene templates',
      scenes_title: 'Scene templates',
      scenes_eyebrow: 'Geometry on a drawing',
      scenes_lead: 'Pick a drawing, mark what is given and what to find — LUMEN labels the figure and solves the problem with verification.',
      scenes_back: 'Back to scenes',
      scenes_count: 'Scenarios: {count}',
      scenes_given: 'Given',
      scenes_find: 'Find',
      scenes_target_label: 'What to find',
      scenes_given_hint: 'Change the values — the drawing and the solution are recalculated.',
      scenes_solve: 'Solve',
      scenes_value_error: 'Enter a positive number for {symbol}',
      scenes_not_found: 'Scene not found.',
      scenes_empty: 'No scenes yet.',
      scenes_subject_planimetry: 'Planimetry',
      scenes_subject_stereometry: 'Stereometry',
      scenes_aria: 'Scene drawing: {title}',
      scenes_open: 'Open scene',
      scenes_notes: 'Scene rules',
      scenes_value_unknown: '?',
    },
  };
  Object.assign(TEXT.ru, CUSTOM_TEXT.ru);
  Object.assign(TEXT.uk, CUSTOM_TEXT.uk);
  Object.assign(TEXT.en, CUSTOM_TEXT.en);
  Object.assign(TEXT.ru, SCENE_TEXT.ru);
  Object.assign(TEXT.uk, SCENE_TEXT.uk);
  Object.assign(TEXT.en, SCENE_TEXT.en);

  const ICONS = {
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.7 2.7 0 0 1 5.2.9c0 1.8-2.5 2.1-2.5 3.9"/><circle cx="12" cy="17.1" r="1.05" fill="currentColor" stroke="none"/></svg>',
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
    power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v8"/><path d="M6.8 6.6a7.5 7.5 0 1 0 10.4 0"/></svg>',
    listChecks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/></svg>',
    penLine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.4 18.6a2 2 0 0 1-.9.5l-2.9.9a.5.5 0 0 1-.6-.6l.9-2.9a2 2 0 0 1 .5-.9z"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/></svg>',
    squarePen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3l-9 9a2 2 0 0 1-.9.5l-2.9.9a.5.5 0 0 1-.6-.6l.9-2.9a2 2 0 0 1 .5-.9z"/></svg>',
    sigma: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/></svg>',
    atom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2-2 .1-7.4-4.5-11.9-4.5-4.5-9.9-6.5-11.9-4.5-2 2 0 7.4 4.5 11.9 4.5 4.5 9.9 6.5 11.9 4.5z"/><path d="M15.7 15.7c4.5-4.5 6.5-9.9 4.5-11.9-2-2-7.4-.1-11.9 4.5-4.5 4.5-6.5 9.9-4.5 11.9 2 2 7.4.1 11.9-4.5z"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.5a2 2 0 0 1-.2.9l-5.1 10.2a1 1 0 0 0 .9 1.4h12.8a1 1 0 0 0 .9-1.4l-5.1-10.2a2 2 0 0 1-.2-.9V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    chevronUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
    externalLink: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    listTree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12h-8M21 6H8M21 18h-8"/><path d="M3 6v4c0 1.1.9 2 2 2h3"/><path d="M3 10v6c0 1.1.9 2 2 2h3"/></svg>',
  };

  let activeLamp = null;

  const LAMP_MOTES = [
    { x: 132, y: 120, r: 1.6, delay: '0s', dur: '5.2s' },
    { x: 196, y: 102, r: 1.2, delay: '1.1s', dur: '6.1s' },
    { x: 162, y: 158, r: 1.4, delay: '2.4s', dur: '4.8s' },
    { x: 214, y: 146, r: 1.1, delay: '0.6s', dur: '5.8s' },
    { x: 118, y: 178, r: 1.3, delay: '3.2s', dur: '6.4s' },
    { x: 178, y: 92, r: 1.0, delay: '1.8s', dur: '5.0s' },
  ];

  const HERO_LAMP_SVG = `
<svg viewBox="0 0 340 318" role="img" focusable="false" data-l="svg">
  <defs>
    <radialGradient id="lumen-swing-glow" cx="50%" cy="44%" r="58%">
      <stop offset="0%" data-l="glow0" class="lamp-stop-strong"/>
      <stop offset="50%" data-l="glow1" class="lamp-stop-soft"/>
      <stop offset="100%" class="lamp-stop-clear"/>
    </radialGradient>
    <linearGradient id="lumen-swing-cone" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" data-l="cone0" class="lamp-stop-strong"/>
      <stop offset="58%" data-l="cone1" class="lamp-stop-soft"/>
      <stop offset="100%" class="lamp-stop-clear"/>
    </linearGradient>
    <radialGradient id="lumen-bulb-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" data-l="halo0" class="lamp-stop-accent"/>
      <stop offset="45%" data-l="halo1" class="lamp-stop-strong"/>
      <stop offset="100%" class="lamp-stop-clear"/>
    </radialGradient>
    <clipPath id="lumen-beam-clip"><polygon data-l="clip" points=""/></clipPath>
  </defs>
  <ellipse data-l="pool" cy="168" rx="148" ry="128" fill="url(#lumen-swing-glow)"/>
  <ellipse data-l="sweep" cy="264" ry="22" class="lamp-sweep"/>
  <g data-l="shadow">
    <rect data-l="shadowRect" x="76" y="84" width="188" height="194" class="lamp-shadow"/>
  </g>
  <g data-l="sheet">
    <rect data-l="sheetRect" x="76" y="82" width="188" height="196" class="lamp-sheet"/>
    <g class="lamp-drafting">
      <line x1="76" y1="98" x2="264" y2="98" class="lamp-grid-major" stroke-width="0.7"/>
      <line x1="76" y1="146" x2="264" y2="146" class="lamp-grid" stroke-width="0.6"/>
      <line x1="76" y1="194" x2="264" y2="194" class="lamp-grid" stroke-width="0.6"/>
      <path d="M72 88v-10h10M258 78h10v10M72 272v10h10M258 282h10v-10" fill="none" class="lamp-bracket" stroke-width="1.2" opacity="0.7"/>
    </g>
    <line x1="94" y1="130" x2="246" y2="130" class="lamp-rule" stroke-width="0.9"/>
    <text x="170" y="116" text-anchor="middle" class="lamp-formula">x² − 5x + 6 = 0</text>
    <circle cx="106" cy="156" r="9" class="lamp-step-ring"/>
    <text x="106" y="159.5" text-anchor="middle" class="lamp-step-num">1</text>
    <rect data-l="step1" x="124" y="151" width="108" height="9" class="lamp-step-line"/>
    <circle cx="106" cy="186" r="9" class="lamp-step-ring"/>
    <text x="106" y="189.5" text-anchor="middle" class="lamp-step-num">2</text>
    <rect data-l="step2" x="124" y="181" width="84" height="9" class="lamp-step-line"/>
    <path d="M124 222 Q170 198 216 222" fill="none" class="lamp-parabola" stroke-width="1.7" stroke-dasharray="3 2" opacity="0.85"/>
    <circle cx="146" cy="212" r="2.7" class="lamp-point"/>
    <circle cx="194" cy="212" r="2.7" class="lamp-point"/>
    <rect data-l="sweep2" x="76" y="82" width="188" height="196" fill="url(#lumen-swing-glow)" pointer-events="none"/>
    <text x="100" y="252" class="lamp-result">x = 2, x = 3</text>
    <line x1="98" y1="258" x2="210" y2="258" class="lamp-underline" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <polygon data-l="beam" fill="url(#lumen-swing-cone)" pointer-events="none"/>
  <g data-l="motes" clip-path="url(#lumen-beam-clip)" pointer-events="none">
    ${LAMP_MOTES.map((m) => `<circle cx="${m.x}" cy="${m.y}" r="${m.r}" class="lamp-mote" style="animation-delay:${m.delay};animation-duration:${m.dur}"/>`).join('')}
  </g>
  <g data-l="lamp">
    <rect x="161" y="0" width="18" height="4" rx="2" class="lamp-brass"/>
    <line x1="170" y1="4" x2="170" y2="22" class="lamp-cord" stroke-width="2.4"/>
    <rect x="163" y="20" width="14" height="5" rx="2" class="lamp-brass"/>
    <path d="M138 44h64l-12-20h-40z" class="lamp-shade"/>
    <line x1="141" y1="42" x2="199" y2="42" class="lamp-shade-rim" stroke-width="1.2" opacity="0.6"/>
    <circle data-l="bulbHalo" cx="170" cy="47" r="22" fill="url(#lumen-bulb-halo)"/>
    <circle data-l="bulb" cx="170" cy="46" r="6.5" class="lamp-bulb" stroke-width="1"/>
  </g>
  <g transform="translate(262, 236)">
    <circle r="26" class="lamp-seal-bg" stroke-width="1.5"/>
    <circle r="21" class="lamp-seal-ring" stroke-width="1" stroke-dasharray="3 2"/>
    <path d="M-8 1l5.5 5.5L9 -6" fill="none" class="lamp-seal-check" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

  function mountHeroLamp() {
    const stage = h('div', { class: 'lamp__stage' });
    stage.innerHTML = HERO_LAMP_SVG;
    const svg = stage.firstElementChild;
    const part = (name) => svg.querySelector('[data-l="' + name + '"]');
    const refs = {
      glow: svg.querySelector('#lumen-swing-glow'),
      glow0: part('glow0'),
      glow1: part('glow1'),
      cone0: part('cone0'),
      cone1: part('cone1'),
      halo0: part('halo0'),
      halo1: part('halo1'),
      clip: part('clip'),
      pool: part('pool'),
      sweep: part('sweep'),
      shadow: part('shadow'),
      shadowRect: part('shadowRect'),
      sheet: part('sheet'),
      sheetRect: part('sheetRect'),
      sweep2: part('sweep2'),
      step1: part('step1'),
      step2: part('step2'),
      beam: part('beam'),
      motes: part('motes'),
      lamp: part('lamp'),
      bulbHalo: part('bulbHalo'),
      bulb: part('bulb'),
    };
    const moteNodes = Array.from(svg.querySelectorAll('.lamp-mote'));
    const physics = { extraAngle: 0, extraVel: 0, t: 0 };
    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let angle = 0;
    let dimmed = false;
    let designStyle = state.style;
    let last = 0;

    function render(angleDeg) {
      angle = angleDeg;
      const rad = (angleDeg * Math.PI) / 180;
      const bulbX = 170 - Math.sin(rad) * 46;
      const bulbY = Math.cos(rad) * 46;
      const beamShiftX = -Math.sin(rad) * 195 + (designStyle === 'drafting' ? 8 : designStyle === 'editorial' ? 2 : 0);
      const poolCx = 170 + beamShiftX * 0.68;
      const shadowShiftX = -beamShiftX * 0.08;
      const intensityBase = dimmed ? 0.36 : 1;
      const angleFactor = 1 - Math.abs(angleDeg) / 60;
      const beamOpacity = (0.48 + 0.14 * Math.sin(rad * 3)) * intensityBase * angleFactor;
      const rotation = designStyle === 'drafting' ? -1.5 : designStyle === 'editorial' ? 0 : -3.5;
      const points = (bulbX - 24) + ',' + bulbY + ' ' + (bulbX + 24) + ',' + bulbY + ' ' + (170 + beamShiftX + 135) + ',276 ' + (170 + beamShiftX - 135) + ',276';

      refs.glow.setAttribute('cx', Math.max(12, Math.min(88, (poolCx / 340) * 100)) + '%');
      refs.glow0.setAttribute('stop-opacity', intensityBase);
      refs.glow1.setAttribute('stop-opacity', intensityBase * 0.85);
      refs.cone0.setAttribute('stop-opacity', beamOpacity);
      refs.cone1.setAttribute('stop-opacity', beamOpacity * 0.5);
      refs.halo0.setAttribute('stop-opacity', intensityBase);
      refs.halo1.setAttribute('stop-opacity', 0.75 * intensityBase);
      refs.clip.setAttribute('points', points);
      refs.beam.setAttribute('points', points);
      refs.pool.setAttribute('cx', poolCx);
      refs.sweep.setAttribute('cx', poolCx);
      refs.sweep.setAttribute('rx', 116 + Math.abs(angleDeg) * 1.4);
      refs.sweep.setAttribute('opacity', 0.75 * intensityBase);
      refs.shadow.setAttribute('transform', 'translate(' + shadowShiftX + ', 8) rotate(' + rotation + ' 170 178)');
      refs.sheet.setAttribute('transform', 'rotate(' + rotation + ' 170 178)');
      refs.sweep2.setAttribute('opacity', dimmed ? 0.14 : 0.32);
      refs.motes.setAttribute('display', dimmed ? 'none' : 'inline');
      moteNodes.forEach((node, index) => node.setAttribute('cx', LAMP_MOTES[index].x + beamShiftX * 0.25));
      refs.lamp.setAttribute('transform', 'rotate(' + angleDeg + ' 170 0)');
      refs.bulbHalo.classList.toggle('lamp-filament-breathe', !dimmed);
      refs.bulb.classList.toggle('is-dim', dimmed);
      dimLabel.textContent = dimmed ? t('lamp_bright') : t('lamp_dim');
    }

    function applyStyle(style) {
      designStyle = style;
      const rx = style === 'drafting' ? 2 : style === 'editorial' ? 0 : 14;
      const stepRx = style === 'drafting' ? 1 : 4.5;
      [refs.shadowRect, refs.sheetRect, refs.sweep2].forEach((node) => node.setAttribute('rx', rx));
      [refs.step1, refs.step2].forEach((node) => node.setAttribute('rx', stepRx));
      svg.setAttribute('data-mode', style);
      render(angle);
    }

    const nudgeBtn = h('button', { class: 'button button--ghost button--sm', type: 'button', onClick: () => {
      if (!reducedMotion) physics.extraVel += (angle >= 0 ? -1.2 : 1.2) * 24;
    } }, t('lamp_nudge'));

    const dimLabel = h('span', null, t('lamp_dim'));
    const dimBtn = h('button', { class: 'button button--ghost button--sm', type: 'button', 'aria-pressed': 'false', onClick: () => {
      dimmed = !dimmed;
      dimBtn.setAttribute('aria-pressed', String(dimmed));
      render(angle);
    } }, icon('spark'), dimLabel);

    svg.setAttribute('aria-label', t('lamp_aria'));
    svg.addEventListener('click', () => {
      if (!reducedMotion) physics.extraVel += (angle >= 0 ? -1 : 1) * 24;
      location.hash = '#/task/alg.quadratic_equation';
    });
    stage.addEventListener('pointerenter', () => {
      if (!reducedMotion && Math.abs(physics.extraVel) < 4) {
        physics.extraVel += (angle >= 0 ? -1 : 1) * 14;
      }
    });

    function tick(now) {
      if (!svg.isConnected) {
        if (activeLamp === api) activeLamp = null;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      physics.t += dt;
      const acc = -8.5 * physics.extraAngle - 1.6 * physics.extraVel;
      physics.extraVel += acc * dt;
      physics.extraAngle += physics.extraVel * dt;
      const baseSway = Math.sin(physics.t * 1.42) * 4.8 + Math.sin(physics.t * 0.61) * 0.9;
      render(Math.max(-22, Math.min(22, baseSway + physics.extraAngle)));
      requestAnimationFrame(tick);
    }

    const api = { applyStyle: applyStyle };
    activeLamp = api;
    applyStyle(state.style);
    if (reducedMotion) {
      render(0);
    } else {
      last = performance.now();
      requestAnimationFrame(tick);
    }

    return h('div', { class: 'hero__art' },
      h('div', { class: 'lamp' },
        stage,
        h('div', { class: 'lamp__controls' }, nudgeBtn, dimBtn),
      ),
    );
  }

  const NAV_ITEMS = [
    { key: 'home', hash: '#/', icon: 'home', label: 'nav_home' },
    { key: 'tasks', hash: '#/tasks', icon: 'tasks', label: 'nav_tasks' },
    { key: 'train', hash: '#/train', icon: 'train', label: 'nav_train' },
    { key: 'concepts', hash: '#/concepts', icon: 'book', label: 'nav_concepts' },
  ];

  const LANG_NAMES = { ru: 'Русский', uk: 'Українська', en: 'English' };

  const THEME_OPTIONS = [
    { id: 'parchment', label: 'theme_parchment', dark: false, bg: '#F4EEE2', accent: '#96470A' },
    { id: 'blueprint', label: 'theme_blueprint', dark: false, bg: '#EEF3F8', accent: '#13508C' },
    { id: 'botanical', label: 'theme_botanical', dark: false, bg: '#EFF4F1', accent: '#186446' },
    { id: 'study', label: 'theme_study', dark: true, bg: '#14110C', accent: '#EFB15C' },
    { id: 'slate', label: 'theme_slate', dark: true, bg: '#0D141F', accent: '#6DC3F5' },
    { id: 'chalkboard', label: 'theme_chalkboard', dark: true, bg: '#101A15', accent: '#82D6A7' },
  ];
  const THEME_IDS = THEME_OPTIONS.map((option) => option.id);
  const THEME_SWITCH = {
    parchment: 'study',
    study: 'parchment',
    blueprint: 'slate',
    slate: 'blueprint',
    botanical: 'chalkboard',
    chalkboard: 'botanical',
  };
  const STYLE_OPTIONS = [
    { id: 'notebook', label: 'style_notebook', desc: 'style_notebook_desc' },
    { id: 'drafting', label: 'style_drafting', desc: 'style_drafting_desc' },
    { id: 'editorial', label: 'style_editorial', desc: 'style_editorial_desc' },
  ];
  const STYLE_IDS = STYLE_OPTIONS.map((option) => option.id);

  function isDarkTheme(theme) {
    return theme === 'study' || theme === 'slate' || theme === 'chalkboard';
  }

  function normalizeTheme(raw) {
    if (raw === 'dark') return 'study';
    if (raw === 'light') return 'parchment';
    return THEME_IDS.indexOf(raw) >= 0 ? raw : '';
  }

  function normalizeStyle(raw) {
    return STYLE_IDS.indexOf(raw) >= 0 ? raw : '';
  }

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
    theme: 'parchment',
    style: 'notebook',
    artEnabled: readInitialArtEnabled(),
    route: { name: 'home' },
    catalog: { topic: 'all', query: '' },
    conceptsTopic: 'all',
    solutionDepth: 'detailed',
    custom: null,
    problemLibrary: null,
    problemLibraryPromise: null,
    problemFilter: { topic: 'all', query: '' },
    customDraft: null,
    customFormDraft: null,
    helpData: null,
    helpPromise: null,
    mathcadHost: null,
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

  const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
  const TECHNICAL_SYMBOL = /_|[0-9]|^[A-Z]|^(alpha|beta|gamma|eta|lambda|mu|nu|pi|rho|Phi|dm)$/;

  function symbolDisplayMap() {
    return (state.boot && state.boot.symbol_display) || {};
  }

  function isTechnicalSymbol(symbol) {
    return TECHNICAL_SYMBOL.test(symbol);
  }

  function subscriptDigits(digits) {
    return String(digits)
      .split('')
      .map((digit) => SUBSCRIPT_DIGITS[Number(digit)] || digit)
      .join('');
  }

  function prettySymbol(symbol) {
    const raw = String(symbol == null ? '' : symbol).trim();
    if (!raw) return '';
    const map = symbolDisplayMap();
    if (Object.prototype.hasOwnProperty.call(map, raw)) return map[raw];
    const indexed = raw.match(/^([A-Za-z]+)([0-9]+)$/);
    if (indexed) return indexed[1] + subscriptDigits(indexed[2]);
    return raw;
  }

  function prettySymbols(text) {
    let out = String(text == null ? '' : text);
    if (!out) return '';
    const map = symbolDisplayMap();
    const keys = Object.keys(map)
      .filter(isTechnicalSymbol)
      .sort((a, b) => b.length - a.length);
    for (const key of keys) {
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp('(^|[^A-Za-z0-9_])' + escaped + '(?![A-Za-z0-9_])', 'g');
      out = out.replace(re, (whole, before) => before + map[key]);
    }
    return out;
  }

  const FORMULA_TEXT = {
    ru: {
      formula_decimal_extra: 'Лишняя десятичная точка, символ {pos}',
      formula_decimal_digit: 'Ожидалась цифра рядом с точкой, символ {pos}',
      formula_bad_char: 'Недопустимый символ «{ch}», символ {pos}',
      formula_after_func: 'После «{token}» ожидается «(», символ {pos}',
      formula_unclosed_func: 'Пропущена закрывающая скобка «)» для {token}(...), символ {pos}',
      formula_empty_parens: 'Пустые скобки «()», символ {pos}',
      formula_missing_close: 'Не закрыта скобка «(», ожидалась «)», символ {pos}',
      formula_extra_close: 'Лишняя скобка «)», символ {pos}',
      formula_unfinished: 'Незавершённое выражение, символ {pos}',
      formula_unexpected: 'Неожиданный элемент, символ {pos}',
      formula_double_cmp: 'Двойной знак сравнения «{token}», символ {pos}',
      formula_trailing: 'Лишний фрагмент в формуле, символ {pos}',
      formula_eq_expected: 'В поле «Уравнения» ожидается знак «=», символ {pos}',
      formula_ineq_expected: 'В поле «Неравенства» ожидается <, >, ≤ или ≥, символ {pos}',
      formula_eq_missing: 'В уравнении не хватает знака «=», символ {pos}',
      formula_ineq_missing: 'В неравенстве не хватает знака <, >, ≤ или ≥, символ {pos}',
    },
    uk: {
      formula_decimal_extra: 'Зайва десяткова точка, символ {pos}',
      formula_decimal_digit: 'Очікувалася цифра поруч із точкою, символ {pos}',
      formula_bad_char: 'Недопустимий символ «{ch}», символ {pos}',
      formula_after_func: 'Після «{token}» очікується «(», символ {pos}',
      formula_unclosed_func: 'Пропущена закривна дужка «)» для {token}(...), символ {pos}',
      formula_empty_parens: 'Порожні дужки «()», символ {pos}',
      formula_missing_close: 'Не закрита дужка «(», очікувалася «)», символ {pos}',
      formula_extra_close: 'Зайва дужка «)», символ {pos}',
      formula_unfinished: 'Незавершений вираз, символ {pos}',
      formula_unexpected: 'Неочікуваний елемент, символ {pos}',
      formula_double_cmp: 'Подвійний знак порівняння «{token}», символ {pos}',
      formula_trailing: 'Зайвий фрагмент у формулі, символ {pos}',
      formula_eq_expected: 'У полі «Рівняння» очікується знак «=», символ {pos}',
      formula_ineq_expected: 'У полі «Нерівності» очікується <, >, ≤ або ≥, символ {pos}',
      formula_eq_missing: 'У рівнянні бракує знака «=», символ {pos}',
      formula_ineq_missing: 'У нерівності бракує знака <, >, ≤ або ≥, символ {pos}',
    },
    en: {
      formula_decimal_extra: 'Extra decimal point, symbol {pos}',
      formula_decimal_digit: 'Expected a digit next to the point, symbol {pos}',
      formula_bad_char: 'Invalid character “{ch}”, symbol {pos}',
      formula_after_func: 'Expected “(” after “{token}”, symbol {pos}',
      formula_unclosed_func: 'Missing closing bracket “)” for {token}(...), symbol {pos}',
      formula_empty_parens: 'Empty brackets “()”, symbol {pos}',
      formula_missing_close: 'Unclosed bracket “(”, expected “)”, symbol {pos}',
      formula_extra_close: 'Extra closing bracket “)”, symbol {pos}',
      formula_unfinished: 'Incomplete expression, symbol {pos}',
      formula_unexpected: 'Unexpected element, symbol {pos}',
      formula_double_cmp: 'Double comparison sign “{token}”, symbol {pos}',
      formula_trailing: 'Extra fragment in the formula, symbol {pos}',
      formula_eq_expected: 'An “=” sign is expected in the Equations field, symbol {pos}',
      formula_ineq_expected: '<, >, ≤ or ≥ is expected in the Inequalities field, symbol {pos}',
      formula_eq_missing: 'The equation is missing an “=” sign, symbol {pos}',
      formula_ineq_missing: 'The inequality is missing <, >, ≤ or ≥, symbol {pos}',
    },
  };

  function formulaMessage(key, vars) {
    const table = FORMULA_TEXT[state.lang] || FORMULA_TEXT.ru;
    let text = table[key] || FORMULA_TEXT.ru[key] || key;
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

  function formatInterval(interval) {
    const lower = interval.lower === null || interval.lower === undefined ? '−∞' : formatValue(interval.lower);
    const upper = interval.upper === null || interval.upper === undefined ? '+∞' : formatValue(interval.upper);
    return (interval.lower_inclusive ? '[' : '(') + lower + '; ' + upper + (interval.upper_inclusive ? ']' : ')');
  }

  /* Math formula rendering (ported from AI Studio mathFormula.ts and MathFormula.tsx) */

  const MATH_FUNCTIONS = new Set(['sqrt', 'abs', 'sin', 'cos', 'tan', 'ln', 'lg', 'log', 'exp']);
  const MATH_CMP = { '=': '=', '<': '<', '>': '>', '<=': '≤', '>=': '≥', '!=': '≠' };
  const MATH_SUP_DIGITS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const MATH_SUP_DIGITS_REV = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const MATH_SUB_MAP = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '₊': '+', '₋': '-', '₌': '=', '₍': '(', '₎': ')',
    'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₔ': 'e', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't',
    'ᵢ': 'i', 'ᵣ': 'r', 'ᵤ': 'u', 'ᵥ': 'v', 'ⱼ': 'j',
  };
  const MATH_SUB_CLASS = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₔₕₖₗₘₙₚₛₜᵢᵣᵤᵥⱼ';
  const MATH_GREEK = '\\u0391-\\u03C9';
  const MATH_IDENT_RE = new RegExp('[a-zA-Zа-яА-ЯёЁіїєІЇЄ' + MATH_GREEK + ']');
  const MATH_IDENT_RUN = new RegExp('[a-zA-Zа-яА-ЯёЁіїєІЇЄ' + MATH_GREEK + '0-9_' + MATH_SUB_CLASS + '′\']');
  const MATH_FRACTION_GLYPHS = {
    '½': [1, 2], '⅓': [1, 3], '⅔': [2, 3], '¼': [1, 4], '¾': [3, 4],
    '⅕': [1, 5], '⅖': [2, 5], '⅗': [3, 5], '⅘': [4, 5], '⅙': [1, 6], '⅚': [5, 6],
    '⅐': [1, 7], '⅛': [1, 8], '⅜': [3, 8], '⅝': [5, 8], '⅞': [7, 8], '⅑': [1, 9], '⅒': [1, 10],
  };
  const MATH_UNITS_RAW = [
    'kg*m/s^2', 'kg*m/s', 'kg*m^2/s^2', 'kg*m^2/s^3', 'J/(kg*K)', 'J/(mol*K)', 'W/(m*K)',
    'kg/m^3', 'kg/m^2', 'g/cm^3', 'g/mol', 'kg/mol', 'g/L', 'kg/L', 'mg/mL', 'mg/L',
    'm/s^2', 'm/s^3', 'm/s', 'km/h', 'km/s', 'cm/s', 'mm/s', 'm^2', 'm^3', 'cm^2', 'cm^3', 'mm^2', 'mm^3', 'dm^3',
    'kJ/kg', 'kJ/mol', 'J/mol', 'J/kg', 'C/mol', 'C/kg', 'N/m', 'N*m', 'N*s', 'N/C', 'V/m', 'V*s', 'W/m^2',
    'mol/L', 'mol/m^3', 'mol/kg', 'L/mol', 'Pa*s', 'A*h',
    'kPa', 'MPa', 'GPa', 'kJ', 'kW', 'kWh', 'kHz', 'MHz', 'mL', 'mmol', 'kg', 'mol', 'Pa', 'Hz', 'Wb', 'eV', 'keV', 'MeV', 'GeV',
    'rad', 'min', 'km', 'cm', 'mm', 'dm', 'mg', 'ms', 'ns',
    'кг*м/с^2', 'кг*м/с', 'Дж/(кг*К)', 'Дж/(моль*К)', 'Вт/(м*К)', 'кг/м^3', 'кг/м^2', 'г/см^3', 'г/моль', 'кг/моль', 'мг/л', 'мг/мл',
    'м/с^2', 'м/с^3', 'м/с', 'км/ч', 'км/с', 'см/с', 'м^2', 'м^3', 'см^2', 'см^3', 'дм^3',
    'кДж/кг', 'кДж/моль', 'Дж/моль', 'Дж/кг', 'Кл/моль', 'Кл/кг', 'Н/м', 'Н*м', 'Н*с', 'Н/Кл', 'В/м', 'В*с', 'Вт/м^2',
    'моль/л', 'моль/м^3', 'моль/кг', 'л/моль', 'Па*с', 'А*ч',
    'кПа', 'МПа', 'ГПа', 'кДж', 'кВт', 'кВт*ч', 'кГц', 'МГц', 'мл', 'ммоль', 'кг', 'моль', 'Па', 'Гц', 'Вб', 'эВ', 'кэВ', 'МэВ', 'ГэВ',
    'км', 'см', 'мм', 'дм', 'мг', 'мин', 'Ом',
  ];
  const MATH_UNITS = Array.from(new Set(MATH_UNITS_RAW)).sort((a, b) => b.length - a.length);
  const MATH_UNIT_SET = new Set(MATH_UNITS);
  const MATH_UNIT_LEFT_BLOCK = new RegExp('[A-Za-z0-9_' + MATH_GREEK + 'а-яА-ЯёЁіїєІЇЄ^/]');
  const MATH_UNIT_RIGHT_BLOCK = new RegExp('[A-Za-z0-9_' + MATH_GREEK + 'а-яА-ЯёЁіїєІЇЄ^]');

  function normalizeFormulaInput(raw) {
    let out = String(raw)
      .replace(/−/g, '-')
      .replace(/×/g, '*')
      .replace(/·/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, 'pi')
      .replace(/√\(/g, 'sqrt(')
      .replace(new RegExp('√([a-zA-Z0-9_' + MATH_GREEK + ']+)', 'g'), 'sqrt($1)')
      .replace(/≤/g, '<=')
      .replace(/≥/g, '>=')
      .replace(/≠/g, '!=');
    out = out.replace(/[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => {
      let neg = false;
      let digits = '';
      for (const ch of run) {
        if (ch === '⁻') neg = true;
        else if (ch === '⁺') continue;
        else digits += MATH_SUP_DIGITS[ch];
      }
      const text = (neg ? '-' : '') + digits;
      return text.length === 1 ? '^' + text : '^(' + text + ')';
    });
    out = out.replace(new RegExp('([A-Za-z' + MATH_GREEK + '])½', 'g'), '$1_(1/2)');
    out = out.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/g, (ch) => {
      const pair = MATH_FRACTION_GLYPHS[ch];
      return '(' + pair[0] + '/' + pair[1] + ')';
    });
    return out.replace(/,/g, '.');
  }

  function unitDisplay(value) {
    return value
      .replace(/\^([0-9-]+)/g, (all, digits) => digits.split('').map((ch) => MATH_SUP_DIGITS_REV[ch] || ch).join(''))
      .replace(/\*/g, '·');
  }

  function matchMathUnit(src, i) {
    for (const unit of MATH_UNITS) {
      if (!src.startsWith(unit, i)) continue;
      const prev = i > 0 ? src[i - 1] : '';
      const next = src[i + unit.length] || '';
      if (prev && MATH_UNIT_LEFT_BLOCK.test(prev)) continue;
      if (next && MATH_UNIT_RIGHT_BLOCK.test(next)) continue;
      return unit;
    }
    return null;
  }

  function tokenizeFormula(src) {
    const tokens = [];
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      const pos = i + 1;
      const two = src.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '!=') {
        tokens.push({ type: 'cmp', value: two, pos });
        i += 2;
        continue;
      }
      if (ch === '=' || ch === '<' || ch === '>') {
        tokens.push({ type: 'cmp', value: ch, pos });
        i++;
        continue;
      }
      if (ch === '(') {
        tokens.push({ type: 'lparen', pos });
        i++;
        continue;
      }
      if (ch === ')') {
        tokens.push({ type: 'rparen', pos });
        i++;
        continue;
      }
      if ('+-*/^%±°:'.includes(ch)) {
        tokens.push({ type: 'op', value: ch, pos });
        i++;
        continue;
      }
      if (MATH_IDENT_RE.test(ch)) {
        const unit = matchMathUnit(src, i);
        if (unit) {
          tokens.push({ type: 'unit', value: unit, pos });
          i += unit.length;
          continue;
        }
      }
      if (/[0-9.]/.test(ch)) {
        let j = i;
        let dots = 0;
        while (j < src.length && /[0-9.]/.test(src[j])) {
          if (src[j] === '.') dots++;
          j++;
        }
        if (dots > 1) {
          return { tokens: [], error: { message: formulaMessage('formula_decimal_extra', { pos }), position: pos, token: src.slice(i, j) } };
        }
        const numVal = src.slice(i, j);
        if (numVal === '.') {
          return { tokens: [], error: { message: formulaMessage('formula_decimal_digit', { pos }), position: pos, token: '.' } };
        }
        tokens.push({ type: 'num', value: numVal, pos });
        i = j;
        continue;
      }
      if (MATH_IDENT_RE.test(ch)) {
        let j = i;
        while (j < src.length && MATH_IDENT_RUN.test(src[j])) j++;
        const value = src.slice(i, j);
        if (value.endsWith('_') && src[j] === '(') {
          let depth = 0;
          let k = j;
          for (; k < src.length; k++) {
            if (src[k] === '(') depth++;
            else if (src[k] === ')') {
              depth--;
              if (depth === 0) break;
            }
          }
          if (depth === 0 && k < src.length) {
            tokens.push({ type: 'ident', value: value.slice(0, -1), subRaw: src.slice(j + 1, k), pos });
            i = k + 1;
            continue;
          }
        }
        tokens.push({ type: 'ident', value, pos });
        i = j;
        continue;
      }
      return { tokens: [], error: { message: formulaMessage('formula_bad_char', { ch, pos }), position: pos, token: ch } };
    }
    tokens.push({ type: 'eof', pos: src.length + 1 });
    return { tokens, error: null };
  }

  function splitSubscript(raw, subRaw) {
    if (subRaw !== undefined && subRaw !== null && subRaw !== '') return { name: raw, sub: subRaw };
    const subIdx = raw.search(new RegExp('[' + MATH_SUB_CLASS + ']'));
    if (subIdx > 0) {
      let mapped = '';
      let ok = true;
      for (const ch of raw.slice(subIdx)) {
        if (MATH_SUB_MAP[ch] === undefined) {
          ok = false;
          break;
        }
        mapped += MATH_SUB_MAP[ch];
      }
      if (ok) return { name: raw.slice(0, subIdx), sub: mapped };
    }
    const mUnderscore = raw.match(new RegExp('^([a-zA-Zа-яА-ЯёЁіїєІЇЄ' + MATH_GREEK + ']+)_([a-zA-Z0-9' + MATH_GREEK + ']+)$'));
    if (mUnderscore) return { name: mUnderscore[1], sub: mUnderscore[2] };
    const mPrime = raw.match(new RegExp('^([a-zA-Z' + MATH_GREEK + ']+)(′+|\'+)$'));
    if (mPrime) return { name: mPrime[1], sub: '′' };
    const mTrailingNum = raw.match(new RegExp('^([a-zA-Z' + MATH_GREEK + '])([0-9]+)$'));
    if (mTrailingNum) return { name: mTrailingNum[1], sub: mTrailingNum[2] };
    return { name: raw };
  }

  function insertImplicitMul(tokens) {
    const out = [];
    for (let i = 0; i < tokens.length; i++) {
      const cur = tokens[i];
      out.push(cur);
      const next = tokens[i + 1];
      if (!next || next.type === 'eof') continue;
      const curIsFunc = cur.type === 'ident' && MATH_FUNCTIONS.has(cur.value.toLowerCase());
      const curCanEnd = cur.type === 'num' || cur.type === 'rparen' || cur.type === 'unit' || (cur.type === 'ident' && !curIsFunc);
      const nextCanStart = next.type === 'ident' || next.type === 'lparen' || next.type === 'num' || next.type === 'unit';
      if (curIsFunc && (next.type === 'lparen' || next.type === 'ident' || next.type === 'num')) continue;
      if (cur.type === 'num' && tokens[i - 1] && tokens[i - 1].type === 'op' && tokens[i - 1].value === '^' && tokens[i - 2] && tokens[i - 2].type === 'ident' && MATH_FUNCTIONS.has(tokens[i - 2].value.toLowerCase())) continue;
      if (curCanEnd && nextCanStart && !(cur.type === 'num' && next.type === 'num')) {
        out.push({ type: 'op', value: '*', implicit: true, pos: next.pos });
      }
    }
    return out;
  }

  function isMathError(value) {
    return !!value && typeof value === 'object' && typeof value.message === 'string';
  }

  function parseMathFormula(rawInput, expectCompare) {
    const src = normalizeFormulaInput(rawInput).trim();
    if (!src) return { ast: null, error: null, symbols: [] };

    const lex = tokenizeFormula(src);
    if (lex.error) return { ast: null, error: lex.error, symbols: [] };

    const tokens = insertImplicitMul(lex.tokens);
    let idx = 0;
    const symSet = new Set();
    const peek = () => tokens[idx];
    const consume = () => tokens[idx++];

    const parsePrimary = () => {
      const tok = peek();
      if (tok.type === 'num') {
        consume();
        return { kind: 'num', value: tok.value };
      }
      if (tok.type === 'unit') {
        consume();
        return { kind: 'unit', value: tok.value };
      }
      if (tok.type === 'ident') {
        consume();
        const lower = tok.value.toLowerCase();
        if (lower === 'pi') return { kind: 'const', name: 'pi' };
        if (MATH_FUNCTIONS.has(lower)) {
          const next = peek();
          if (next.type === 'lparen') {
            consume();
            const inner = parseAdd();
            if (isMathError(inner)) return inner;
            const close = peek();
            if (close.type !== 'rparen') {
              return { message: formulaMessage('formula_unclosed_func', { token: tok.value, pos: close.pos }), position: close.pos };
            }
            consume();
            return { kind: 'func', name: lower, arg: inner };
          }
          if (next.type === 'op' && next.value === '^') {
            consume();
            const exp = parsePower();
            if (isMathError(exp)) return exp;
            const argTok = peek();
            if (argTok.type !== 'ident' && argTok.type !== 'num' && argTok.type !== 'lparen') {
              return { message: formulaMessage('formula_after_func', { token: tok.value, pos: argTok.pos }), position: argTok.pos, token: tok.value };
            }
            const arg = parseUnary();
            if (isMathError(arg)) return arg;
            return { kind: 'func', name: lower, arg, pow: exp };
          }
          if (next.type === 'ident' || next.type === 'num') {
            const arg = parseUnary();
            if (isMathError(arg)) return arg;
            return { kind: 'func', name: lower, arg, bare: true };
          }
          return { message: formulaMessage('formula_after_func', { token: tok.value, pos: next.pos }), position: next.pos, token: tok.value };
        }
        const subParts = splitSubscript(tok.value, tok.subRaw);
        symSet.add(subParts.sub ? subParts.name + '_' + subParts.sub : subParts.name);
        return { kind: 'sym', name: subParts.name, sub: subParts.sub };
      }
      if (tok.type === 'lparen') {
        const openPos = tok.pos;
        consume();
        if (peek().type === 'rparen') return { message: formulaMessage('formula_empty_parens', { pos: openPos }), position: openPos };
        const inner = parseAdd();
        if (isMathError(inner)) return inner;
        const close = peek();
        if (close.type !== 'rparen') {
          return { message: formulaMessage('formula_missing_close', { pos: close.pos }), position: close.pos };
        }
        consume();
        return inner;
      }
      if (tok.type === 'rparen') return { message: formulaMessage('formula_extra_close', { pos: tok.pos }), position: tok.pos };
      if (tok.type === 'eof') return { message: formulaMessage('formula_unfinished', { pos: tok.pos }), position: tok.pos };
      return { message: formulaMessage('formula_unexpected', { pos: tok.pos }), position: tok.pos };
    };

    const parseUnary = () => {
      const tok = peek();
      if (tok.type === 'op' && (tok.value === '-' || tok.value === '+')) {
        consume();
        const arg = parseUnary();
        if (isMathError(arg)) return arg;
        return { kind: 'unary', op: tok.value, arg };
      }
      return parsePrimary();
    };

    const parsePower = () => {
      const base = parseUnary();
      if (isMathError(base)) return base;
      const tok = peek();
      if (tok.type === 'op' && tok.value === '^') {
        consume();
        const exp = parsePower();
        if (isMathError(exp)) return exp;
        return { kind: 'binary', op: '^', left: base, right: exp };
      }
      return base;
    };

    const parseImplicit = () => {
      let left = parsePower();
      if (isMathError(left)) return left;
      while (peek().type === 'op' && peek().value === '*' && peek().implicit) {
        consume();
        const right = parsePower();
        if (isMathError(right)) return right;
        left = { kind: 'binary', op: '*', left, right };
      }
      return left;
    };

    const parseMul = () => {
      let left = parseImplicit();
      if (isMathError(left)) return left;
      while (peek().type === 'op' && /^[*/]$/.test(peek().value) && !peek.implicit) {
        const opTok = consume();
        const fractionProduct = opTok.value === '*' && left.kind === 'binary' && left.op === '/';
        const right = fractionProduct ? parseMul() : parseImplicit();
        if (isMathError(right)) return right;
        left = { kind: 'binary', op: opTok.value, left, right };
      }
      return left;
    };

    const parsePercent = () => {
      let node = parseMul();
      if (isMathError(node)) return node;
      while (peek().type === 'op' && (peek().value === '%' || peek().value === '°')) {
        const opTok = consume();
        node = { kind: opTok.value === '%' ? 'pct' : 'deg', arg: node };
      }
      return node;
    };

    const parseAdd = () => {
      let left = parsePercent();
      if (isMathError(left)) return left;
      while (peek().type === 'op' && /^[+\-±:]$/.test(peek().value)) {
        const opTok = consume();
        const right = parsePercent();
        if (isMathError(right)) return right;
        left = { kind: 'binary', op: opTok.value, left, right };
      }
      return left;
    };

    const left = parseAdd();
    if (isMathError(left)) return { ast: null, error: left, symbols: Array.from(symSet) };

    let root = left;
    const cmpTok = peek();
    if (cmpTok.type === 'cmp') {
      consume();
      const right = parseAdd();
      if (isMathError(right)) return { ast: null, error: right, symbols: Array.from(symSet) };
      root = { kind: 'compare', op: cmpTok.value, left, right };
    }

    const endTok = peek();
    if (endTok.type !== 'eof') {
      if (endTok.type === 'rparen') {
        return { ast: null, error: { message: formulaMessage('formula_extra_close', { pos: endTok.pos }), position: endTok.pos }, symbols: Array.from(symSet) };
      }
      if (endTok.type === 'cmp') {
        return { ast: null, error: { message: formulaMessage('formula_double_cmp', { token: endTok.value, pos: endTok.pos }), position: endTok.pos }, symbols: Array.from(symSet) };
      }
      return { ast: null, error: { message: formulaMessage('formula_trailing', { pos: endTok.pos }), position: endTok.pos }, symbols: Array.from(symSet) };
    }

    if (expectCompare === 'eq' && root.kind === 'compare' && root.op !== '=') {
      return { ast: root, error: { message: formulaMessage('formula_eq_expected', { pos: cmpTok.pos }), position: cmpTok.pos }, symbols: Array.from(symSet) };
    }
    if (expectCompare === 'ineq' && root.kind === 'compare' && root.op === '=') {
      return { ast: root, error: { message: formulaMessage('formula_ineq_expected', { pos: cmpTok.pos }), position: cmpTok.pos }, symbols: Array.from(symSet) };
    }
    if (expectCompare === 'eq' && root.kind !== 'compare') {
      return { ast: root, error: { message: formulaMessage('formula_eq_missing', { pos: endTok.pos }), position: Math.max(1, src.length) }, symbols: Array.from(symSet) };
    }
    if (expectCompare === 'ineq' && root.kind !== 'compare') {
      return { ast: root, error: { message: formulaMessage('formula_ineq_missing', { pos: endTok.pos }), position: Math.max(1, src.length) }, symbols: Array.from(symSet) };
    }
    return { ast: root, error: null, symbols: Array.from(symSet) };
  }

  function needsMathParens(parent, child, side) {
    if (parent.kind === 'binary' && parent.op === '^') {
      if (side === 'left') return child.kind === 'binary' || child.kind === 'unary';
      return false;
    }
    if (parent.kind === 'binary' && parent.op === '*') {
      return child.kind === 'binary' && (child.op === '+' || child.op === '-' || child.op === '±');
    }
    if (parent.kind === 'binary' && parent.op === ':') {
      return child.kind === 'binary' && (child.op === '+' || child.op === '-' || child.op === '±');
    }
    if (parent.kind === 'binary' && (parent.op === '-' || parent.op === '±') && side === 'right') {
      return child.kind === 'binary' && (child.op === '+' || child.op === '-' || child.op === '±');
    }
    if (parent.kind === 'unary') {
      return child.kind === 'binary' && (child.op === '+' || child.op === '-' || child.op === '±');
    }
    return false;
  }

  function mathRadicalSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 11 22');
    svg.setAttribute('class', 'math-sqrt__sign');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M1 12.5 L3.8 19.5 L10 2.2');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.5');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(path);
    return svg;
  }

  function renderMathNode(node) {
    if (node.kind === 'num') return h('span', { class: 'math-num' }, node.value);
    if (node.kind === 'const') return h('span', { class: 'math-const' }, 'π');
    if (node.kind === 'unit') return h('span', { class: 'math-unit' }, unitDisplay(node.value));
    if (node.kind === 'pct') {
      return h('span', { class: 'math-pct' }, renderMathNode(node.arg), h('span', { class: 'math-pct__sign' }, '%'));
    }
    if (node.kind === 'deg') {
      return h('span', { class: 'math-pct' }, renderMathNode(node.arg), h('span', { class: 'math-pct__sign' }, '°'));
    }
    if (node.kind === 'sym') {
      return h('span', { class: 'math-sym' }, node.name,
        node.sub ? h('sub', { class: 'math-sub' }, node.sub) : null);
    }
    if (node.kind === 'unary') {
      const inner = renderMathNode(node.arg);
      return h('span', { class: 'math-unary' },
        h('span', { class: 'math-unary__op' }, node.op === '-' ? '−' : '+'),
        needsMathParens(node, node.arg, 'right') ? ['(', inner, ')'] : inner,
      );
    }
    if (node.kind === 'func') {
      const inner = renderMathNode(node.arg);
      if (node.name === 'sqrt') {
        return h('span', { class: 'math-sqrt' }, mathRadicalSvg(), h('span', { class: 'math-sqrt__body' }, inner));
      }
      if (node.name === 'abs') {
        return h('span', { class: 'math-abs' }, h('span', { class: 'math-bar' }, '|'), inner, h('span', { class: 'math-bar' }, '|'));
      }
      const nameNode = node.pow
        ? h('span', { class: 'math-func__name' }, node.name, h('sup', { class: 'math-sup' }, renderMathNode(node.pow)))
        : h('span', { class: 'math-func__name' }, node.name);
      if (node.bare || node.pow) {
        const wrap = node.arg.kind === 'binary' || node.arg.kind === 'unary' || node.arg.kind === 'pct' || node.arg.kind === 'deg';
        return h('span', { class: 'math-func' + (wrap ? '' : ' math-func--bare') }, nameNode, wrap ? '(' : null, inner, wrap ? ')' : null);
      }
      return h('span', { class: 'math-func' }, nameNode, '(', inner, ')');
    }
    if (node.kind === 'compare') {
      return h('span', { class: 'math-compare' },
        h('span', { class: 'math-compare__side' }, renderMathNode(node.left)),
        h('span', { class: 'math-cmp' }, MATH_CMP[node.op] || node.op),
        h('span', { class: 'math-compare__side' }, renderMathNode(node.right)),
      );
    }
    if (node.kind === 'binary') {
      if (node.op === '/') {
        return h('span', { class: 'math-frac' },
          h('span', { class: 'math-frac__num' }, renderMathNode(node.left)),
          h('span', { class: 'math-frac__den' }, renderMathNode(node.right)),
        );
      }
      const leftPart = needsMathParens(node, node.left, 'left') ? ['(', renderMathNode(node.left), ')'] : renderMathNode(node.left);
      const rightPart = needsMathParens(node, node.right, 'right') ? ['(', renderMathNode(node.right), ')'] : renderMathNode(node.right);
      if (node.op === '^') {
        return h('span', { class: 'math-pow' }, leftPart, h('sup', { class: 'math-sup' }, renderMathNode(node.right)));
      }
      if (node.op === '*') {
        const hideDot = node.right.kind === 'unit' ||
          (node.left.kind === 'num' && (node.right.kind === 'sym' || node.right.kind === 'const' || node.right.kind === 'func'));
        return [leftPart, hideDot ? h('span', { class: 'math-mul-gap' }) : h('span', { class: 'math-op math-op--mul' }, '·'), rightPart];
      }
      return [leftPart, h('span', { class: 'math-op' }, node.op === '-' ? '−' : (node.op === '+' ? '+' : node.op)), rightPart];
    }
    return null;
  }

  function splitMathChain(text) {
    const parts = [];
    let depth = 0;
    let start = 0;
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      if (depth === 0) {
        let sep = null;
        const two = text.slice(i, i + 2);
        if (two === '<=' || two === '>=' || two === '!=') sep = two;
        else if (ch === '→' || ch === '⇒' || ch === '⇔') sep = ch;
        else if ((ch === ',' || ch === ';') && /\s/.test(text[i + 1] || '')) sep = ch;
        else if (ch === '=' || ch === '<' || ch === '>' || ch === '≤' || ch === '≥' || ch === '≠') sep = ch;
        if (sep) {
          if (i > start) parts.push({ type: 'text', text: text.slice(start, i) });
          parts.push({ type: 'sep', text: sep });
          i += sep.length;
          start = i;
          continue;
        }
      }
      i++;
    }
    if (start < text.length) parts.push({ type: 'text', text: text.slice(start) });
    return parts;
  }

  function renderFormulaChain(trimmed) {
    const parts = splitMathChain(trimmed);
    if (!parts.length || parts[0].type === 'sep' || parts[parts.length - 1].type === 'sep') return null;
    const seps = parts.filter((part) => part.type === 'sep');
    if (!seps.length) return null;
    const hasChainMark = seps.some((part) => part.text !== '=');
    if (!hasChainMark && seps.length < 2) return null;
    const nodes = [];
    for (const part of parts) {
      if (part.type === 'sep') {
        nodes.push(part.text === '→' || part.text === '⇒' || part.text === '⇔'
          ? h('span', { class: 'math-chain__arrow' }, part.text)
          : h('span', { class: 'math-cmp' }, MATH_CMP[part.text] || part.text));
        continue;
      }
      const text = part.text.trim();
      if (!text) return null;
      const parsed = parseMathFormula(text, false);
      if (!parsed.ast) return null;
      nodes.push(h('span', { class: 'math-chain__part' }, renderMathNode(parsed.ast)));
    }
    return h('span', { class: 'math-chain' }, nodes);
  }

  function mathFormula(source, size, className) {
    if (source === null || source === undefined) return null;
    const trimmed = String(source).trim();
    if (!trimmed) return null;
    const sizeClass = size === 'xl' ? 'math-formula--xl' : size === 'lg' ? 'math-formula--lg' : size === 'sm' ? 'math-formula--sm' : 'math-formula--md';
    const classes = 'math-formula ' + sizeClass + (className ? ' ' + className : '');
    const parsed = parseMathFormula(trimmed);
    if (!parsed.ast) {
      const chain = renderFormulaChain(trimmed);
      if (chain) return h('span', { class: classes }, chain);
      const fallback = trimmed
        .replace(/\*/g, ' · ')
        .replace(/-/g, '−')
        .replace(/pi/gi, 'π')
        .replace(/<=/g, '≤')
        .replace(/>=/g, '≥');
      return h('span', { class: classes + ' math-formula--fallback' }, fallback);
    }
    return h('span', { class: classes }, renderMathNode(parsed.ast));
  }

  const MATH_PROSE_CHUNK = new RegExp('^[0-9A-Za-z' + MATH_GREEK + '\\u00B2\\u00B3\\u00B9\\u2070-\\u209F_.,+\\-−*·×÷/^=<>≤≥:→√∛%°()\\[\\]|′\'±½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]+$');
  const MATH_PROSE_STRONG = /[=→≤≥≠]|<=|>=|!=|[<>]/;
  const MATH_PROSE_SIGNAL = /[=+\-−*·×÷\/^<>≤≥:→√∛%±_]|[\u00B2\u00B3\u00B9\u2070-\u209F]|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/;

  function classifyMathProseChunk(core) {
    if (!core) return null;
    if (MATH_UNIT_SET.has(normalizeFormulaInput(core).trim())) return { kind: 'unit', core, hasWordLike: false };
    if (!MATH_PROSE_CHUNK.test(core)) return null;
    if (/^[+\-−*·×÷=<>≤≥:→\/^%±°]+$/.test(core)) return { kind: 'op', core, hasWordLike: false };
    if (/^[0-9]+([.,][0-9]+)?$/.test(core)) return { kind: 'num', core, hasWordLike: false };
    const idents = core.match(new RegExp('[A-Za-z' + MATH_GREEK + '][A-Za-z0-9_' + MATH_GREEK + ']*', 'g')) || [];
    let hasWordLike = false;
    for (const id of idents) {
      if (id.length < 2 || id.includes('_') || id.includes('′') || MATH_FUNCTIONS.has(id.toLowerCase())) continue;
      if (new RegExp('[' + MATH_GREEK + ']').test(id)) continue;
      hasWordLike = true;
      break;
    }
    return { kind: 'math', core, hasWordLike };
  }

  function buildMathProseNode(source) {
    const node = mathFormula(source, undefined, 'math-inline');
    if (!node) return null;
    if (/\bmath-formula--fallback\b/.test(node.className || '')) return null;
    if (state.lang !== 'en' && /\d,\d/.test(source) && typeof node.querySelectorAll === 'function') {
      node.querySelectorAll('.math-num').forEach((numNode) => {
        if (numNode.textContent && numNode.textContent.includes('.')) {
          numNode.textContent = numNode.textContent.replace(/(\d)\.(\d)/g, '$1,$2');
        }
      });
    }
    return node;
  }

  function mathText(text) {
    if (text === null || text === undefined) return '';
    const str = String(text);
    if (!str) return '';
    const descriptors = [];
    const chunkRe = /\S+/g;
    let match;
    while ((match = chunkRe.exec(str))) {
      const raw = match[0];
      let lead = 0;
      let trail = 0;
      while (lead < raw.length && /[«»"„“”]/.test(raw[lead])) lead++;
      while (trail < raw.length - lead && /[.,;:!?…»"”]/.test(raw[raw.length - 1 - trail])) trail++;
      const core = raw.slice(lead, raw.length - trail);
      descriptors.push({
        lead,
        trail,
        coreStart: match.index + lead,
        coreEnd: match.index + raw.length - trail,
        info: classifyMathProseChunk(core),
      });
    }
    const out = [];
    let cursor = 0;
    let pending = [];
    let prevHadTrail = false;
    const flushPending = () => {
      if (!pending.length) return;
      const first = pending[0];
      const last = pending[pending.length - 1];
      const source = str.slice(first.coreStart, last.coreEnd);
      let hasOpChunk = false;
      let hasMathChunk = false;
      let hasWordLike = false;
      for (const chunk of pending) {
        if (chunk.kind === 'op') hasOpChunk = true;
        if (chunk.kind === 'math' || chunk.kind === 'unit') hasMathChunk = true;
        if (chunk.hasWordLike) hasWordLike = true;
      }
      const signal = hasOpChunk || MATH_PROSE_SIGNAL.test(source) || new RegExp('[' + MATH_GREEK + ']').test(source);
      const strong = MATH_PROSE_STRONG.test(source);
      const eligible = signal && (hasMathChunk || hasOpChunk) && (!hasWordLike || strong);
      if (eligible) {
        const node = buildMathProseNode(source);
        if (node) {
          if (first.coreStart > cursor) out.push(str.slice(cursor, first.coreStart));
          out.push(node);
          cursor = last.coreEnd;
        }
      }
      pending = [];
    };
    for (let k = 0; k < descriptors.length; k++) {
      const d = descriptors[k];
      if (!d.info) {
        flushPending();
        prevHadTrail = false;
        continue;
      }
      if (d.info.hasWordLike) {
        const prevPushed = pending.length ? pending[pending.length - 1] : null;
        const nextD = descriptors[k + 1] || null;
        const nextIsOp = !!(nextD && nextD.lead === 0 && nextD.trail === 0 && nextD.info && nextD.info.kind === 'op');
        const allowed = !!((prevPushed && prevPushed.kind === 'op') || nextIsOp);
        if (!allowed) {
          flushPending();
          prevHadTrail = d.trail > 0;
          continue;
        }
      }
      if (d.lead > 0 || prevHadTrail) flushPending();
      pending.push({ kind: d.info.kind, hasWordLike: d.info.hasWordLike, coreStart: d.coreStart, coreEnd: d.coreEnd });
      prevHadTrail = d.trail > 0;
    }
    flushPending();
    if (cursor < str.length) out.push(str.slice(cursor));
    return out;
  }

  const KEYPAD_VAR_ROW = [
    { label: 'x', insert: 'x', tone: 'var' },
    { label: 'y', insert: 'y', tone: 'var' },
    { label: 'a', insert: 'a', tone: 'var' },
    { label: 'b', insert: 'b', tone: 'var' },
    { label: 'c', insert: 'c', tone: 'var' },
    { label: '_', insert: '_', tone: 'fn', aria: 'index' },
    { label: 'π', insert: 'pi', tone: 'fn' },
  ];
  const KEYPAD_FN_ROW = [
    { label: '(', insert: '(', tone: 'fn' },
    { label: ')', insert: ')', tone: 'fn' },
    { label: 'a/b', insert: '()/()', cursorBack: 4, tone: 'fn', aria: 'fraction' },
    { label: '√', insert: 'sqrt()', cursorBack: 1, tone: 'fn', aria: 'sqrt' },
    { label: '^', insert: '^', tone: 'op', aria: 'power' },
    { label: '≤', insert: '<=', tone: 'op' },
    { label: '≥', insert: '>=', tone: 'op' },
  ];
  const KEYPAD_NUM_ROWS = [
    [
      { label: '7', insert: '7', tone: 'num' },
      { label: '8', insert: '8', tone: 'num' },
      { label: '9', insert: '9', tone: 'num' },
      { label: '÷', insert: '/', tone: 'op' },
      { label: '+', insert: '+', tone: 'op' },
    ],
    [
      { label: '4', insert: '4', tone: 'num' },
      { label: '5', insert: '5', tone: 'num' },
      { label: '6', insert: '6', tone: 'num' },
      { label: '×', insert: '*', tone: 'op' },
      { label: '−', insert: '-', tone: 'op' },
    ],
    [
      { label: '1', insert: '1', tone: 'num' },
      { label: '2', insert: '2', tone: 'num' },
      { label: '3', insert: '3', tone: 'num' },
      { label: '0', insert: '0', tone: 'num' },
      { label: ',', insert: '.', tone: 'num' },
    ],
  ];

  const CUSTOM_TEMPLATES = {
    quad: {
      find: 'x',
      equations: 'x^2 - 5*x + 6 = 0',
      inequalities: '',
      knowns: [],
    },
    ineq: {
      find: 'x',
      equations: '',
      inequalities: '3*x - 6 > 0',
      knowns: [],
    },
    pythagoras: {
      find: 'c',
      equations: 'c^2 = a^2 + b^2',
      inequalities: '',
      knowns: [
        { symbol: 'a', value: '3', unit: '' },
        { symbol: 'b', value: '4', unit: '' },
      ],
    },
  };

  function insertAtCursor(el, text, cursorBack) {
    if (!el) return;
    const start = el.selectionStart === null || el.selectionStart === undefined ? el.value.length : el.selectionStart;
    const end = el.selectionEnd === null || el.selectionEnd === undefined ? start : el.selectionEnd;
    let pos = start;
    if (cursorBack && start === end && start >= cursorBack) pos = start - cursorBack;
    el.value = el.value.slice(0, pos) + text + el.value.slice(end);
    const caret = pos + text.length;
    try { el.setSelectionRange(caret, caret); } catch (error) { /* поле без поддержки выделения */ }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  }

  function backspaceAtCursor(el) {
    if (!el) return;
    const start = el.selectionStart === null || el.selectionStart === undefined ? el.value.length : el.selectionStart;
    const end = el.selectionEnd === null || el.selectionEnd === undefined ? start : el.selectionEnd;
    if (start === end && start === 0) return;
    const from = start === end ? start - 1 : start;
    el.value = el.value.slice(0, from) + el.value.slice(end);
    try { el.setSelectionRange(from, from); } catch (error) { /* поле без поддержки выделения */ }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  }

  function keypadKey(def, onInsert, onBackspace) {
    return h('button', {
      class: 'keypad__key keypad__key--' + (def.tone || 'num') + (def.span ? ' keypad__key--span' + def.span : ''),
      type: 'button',
      'aria-label': def.aria ? t('custom_key_' + def.aria) : def.label,
      onMouseDown: (event) => event.preventDefault(),
      onClick: () => (def.backspace ? onBackspace() : onInsert(def.insert, def.cursorBack)),
    }, def.label);
  }

  function mathKeypad(onInsert, onBackspace, onApplyTemplate, onClose) {
    const tplChip = (label, id) => h('button', {
      class: 'keypad__tpl',
      type: 'button',
      onMouseDown: (event) => event.preventDefault(),
      onClick: () => onApplyTemplate(id),
    }, label);
    const rows = [];
    rows.push(h('div', { class: 'keypad__row keypad__row--seven' }, KEYPAD_VAR_ROW.map((def) => keypadKey(def, onInsert, onBackspace))));
    rows.push(h('div', { class: 'keypad__row keypad__row--seven' }, KEYPAD_FN_ROW.map((def) => keypadKey(def, onInsert, onBackspace))));
    KEYPAD_NUM_ROWS.forEach((row) => rows.push(h('div', { class: 'keypad__row keypad__row--five' }, row.map((def) => keypadKey(def, onInsert, onBackspace)))));
    rows.push(h('div', { class: 'keypad__row keypad__row--five' },
      h('button', {
        class: 'keypad__key keypad__key--eq keypad__key--span3',
        type: 'button',
        'aria-label': '=',
        onMouseDown: (event) => event.preventDefault(),
        onClick: () => onInsert(' = '),
      }, '='),
      h('button', {
        class: 'keypad__key keypad__key--num keypad__key--span2',
        type: 'button',
        'aria-label': t('custom_key_backspace'),
        onMouseDown: (event) => event.preventDefault(),
        onClick: () => onBackspace(),
      }, '⌫'),
    ));
    return h('div', { class: 'keypad', role: 'group', 'aria-label': t('custom_keypad_title') },
      h('div', { class: 'keypad__head' },
        h('span', { class: 'keypad__label' }, t('custom_keypad_title')),
        onClose ? h('button', {
          class: 'keypad__close',
          type: 'button',
          'aria-label': t('custom_keypad_hide'),
          onClick: onClose,
        }, icon('close')) : null,
      ),
      h('div', { class: 'keypad__tpls' },
        tplChip('x² − 5x + 6 = 0', 'quad'),
        tplChip(t('custom_tpl_pythagoras'), 'pythagoras'),
        tplChip('3x − 6 > 0', 'ineq'),
      ),
      rows,
    );
  }

  function statusMeta(status) {
    return STATUS_META[status] || STATUS_META.not_solved;
  }

  function targetPayload(target, extra) {
    let base;
    if (target && target.model) {
      base = { model: target.model };
    } else if (target && target.problemId) {
      base = { problem_id: target.problemId, params: target.params || {} };
    } else if (target && target.scene) {
      base = { scene_id: target.scene.sceneId, findable: target.scene.findableId };
      if (target.scene.given) base.given = target.scene.given;
      if (target.scene.equations !== undefined) base.equations = target.scene.equations;
    } else {
      base = { example_id: target ? target.exampleId : null };
    }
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
    if (parts[0] === 'templates') return { name: 'templates' };
    if (parts[0] === 'problems') return parts[1] ? { name: 'problem', id: parts[1] } : { name: 'problems' };
    if (parts[0] === 'scenes') return parts[1] ? { name: 'scene', id: parts[1] } : { name: 'scenes' };
    if (parts[0] === 'scene' && parts[1]) return { name: 'scene', id: parts[1] };
    if (parts[0] === 'help') return parts[1] ? { name: 'helpSection', id: parts[1] } : { name: 'help' };
    return { name: 'notfound' };
  }

  function navKeyFor(route) {
    if (route.name === 'task') return 'tasks';
    if (route.name === 'concept') return 'concepts';
    if (route.name === 'custom' || route.name === 'customProblem') return 'tasks';
    if (route.name === 'templates') return 'tasks';
    if (route.name === 'problems' || route.name === 'problem') return 'tasks';
    if (route.name === 'scenes' || route.name === 'scene') return 'tasks';
    if (route.name === 'help' || route.name === 'helpSection') return 'help';
    if (route.name === 'home' || route.name === 'tasks' || route.name === 'train' || route.name === 'concepts') return route.name;
    return '';
  }

  const HELP_SUBJECT_SECTIONS = { mathematics: 'custom-math', physics: 'custom-physics', chemistry: 'custom-chemistry' };

  function customSubject() {
    const topicId = state.custom && state.custom.topic ? state.custom.topic : '';
    const topics = state.boot && state.boot.topics ? state.boot.topics : [];
    const topic = topics.find((item) => item.id === topicId);
    return topic && topic.domain ? topic.domain : '';
  }

  function customHelpSection() {
    return HELP_SUBJECT_SECTIONS[customSubject()] || 'custom';
  }

  function helpSectionForRoute(route) {
    const name = route && route.name;
    if (name === 'home') return 'basics';
    if (name === 'tasks' || name === 'task') return 'tasks';
    if (name === 'train') return 'train';
    if (name === 'concepts' || name === 'concept') return 'concepts';
    if (name === 'scenes' || name === 'scene') return 'scenes';
    if (name === 'custom') return customHelpSection();
    if (name === 'templates') return 'custom';
    if (name === 'problems' || name === 'problem' || name === 'customProblem') return 'custom';
    return '';
  }

  function helpHrefForRoute(route) {
    const section = helpSectionForRoute(route);
    return section ? '#/help/' + encodeURIComponent(section) : '#/help';
  }

  const activePickers = new Set();
  document.addEventListener('click', (event) => {
    for (const picker of Array.from(activePickers)) {
      if (!picker.wrap.contains(event.target)) picker.close(false);
    }
  });

  function enhanceSelect(select) {
    let labelEl = select.id ? document.querySelector('label[for="' + select.id + '"]') : null;
    const valueEl = h('span', { class: 'lang-picker__value' });
    const baseClass = (select.className || '').replace(/\bjs-lang\b/, '').trim();
    const button = h('button', {
      type: 'button',
      class: baseClass + ' lang-picker__btn',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
    }, valueEl, icon('chevronDown'));
    const menu = h('ul', { class: 'lang-picker__menu', role: 'listbox', hidden: true, tabindex: '-1' });
    const wrap = h('div', { class: 'lang-picker' }, button, menu);
    const controller = { wrap, close: () => {} };
    let open = false;

    const optionItems = () => Array.from(menu.querySelectorAll('.lang-picker__option'));

    const sync = () => {
      const options = Array.from(select.options);
      menu.replaceChildren(...options.map((option) => h('li', {
        class: 'lang-picker__option',
        role: 'option',
        'data-value': option.value,
        tabindex: '-1',
        onClick: () => choose(option.value),
      }, option.textContent)));
      const current = options.find((option) => option.value === select.value) || options[0];
      valueEl.textContent = current ? current.textContent : '';
      const aria = select.getAttribute('aria-label');
      if (aria) button.setAttribute('aria-label', aria);
      else if (labelEl && labelEl.textContent) button.setAttribute('aria-label', labelEl.textContent);
      if (labelEl) {
        if (!button.id) button.id = select.id + '-picker';
        labelEl.htmlFor = button.id;
      }
      optionItems().forEach((item) => {
        item.setAttribute('aria-selected', current && item.dataset.value === current.value ? 'true' : 'false');
      });
    };

    const close = (refocus) => {
      if (!open) return;
      open = false;
      activePickers.delete(controller);
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (refocus) button.focus();
    };

    const openMenu = (focusSelected) => {
      if (open) return;
      open = true;
      activePickers.add(controller);
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      if (focusSelected) {
        const current = menu.querySelector('[aria-selected="true"]') || menu.firstElementChild;
        if (current) current.focus();
      }
    };

    const choose = (value) => {
      const changed = select.value !== value;
      select.value = value;
      close(true);
      if (changed) select.dispatchEvent(new Event('change', { bubbles: true }));
    };

    controller.close = close;

    button.addEventListener('click', () => {
      if (open) close(false);
      else openMenu(false);
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMenu(true);
      } else if (event.key === 'Escape') {
        close(false);
      }
    });
    menu.addEventListener('keydown', (event) => {
      const list = optionItems();
      const index = list.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const next = list[(index + step + list.length) % list.length];
        if (next) next.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        if (list[0]) list[0].focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        if (list.length) list[list.length - 1].focus();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (index >= 0) choose(list[index].dataset.value);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      } else if (event.key === 'Tab') {
        close(false);
      }
    });

    select.parentNode.insertBefore(wrap, select);
    wrap.insertBefore(select, button);
    select.hidden = true;
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.__syncPicker = sync;
    sync();
    return controller;
  }

  function setupShell() {
    document.querySelectorAll('.js-lang').forEach((select) => {
      select.replaceChildren(...Object.entries(LANG_NAMES).map(([code, name]) => h('option', { value: code }, name)));
      select.addEventListener('change', () => {
        state.lang = select.value;
        storageSet('lumen.lang', state.lang);
        renderRoute();
      });
      enhanceSelect(select);
    });
    document.querySelectorAll('.js-theme').forEach((button) => button.addEventListener('click', toggleTheme));
    document.querySelectorAll('.js-art').forEach((button) => button.addEventListener('click', toggleArt));
    document.querySelectorAll('.js-exit').forEach((button) => button.addEventListener('click', openExitDialog));

    const sideNav = document.getElementById('side-nav');
    sideNav.replaceChildren(
      ...NAV_ITEMS.map((item) => h('a', { class: 'side-nav__item', href: item.hash, 'data-nav': item.key },
        icon(item.icon), h('span', { 'data-nav-label': item.label }))),
      h('a', { class: 'side-nav__item', href: '#/help', 'data-nav': 'help' },
        icon('help'), h('span', { 'data-nav-label': 'nav_help' })),
    );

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
      if (select.__syncPicker) select.__syncPicker();
    });
    document.querySelectorAll('.js-theme').forEach((button) => {
      const dark = isDarkTheme(state.theme);
      button.replaceChildren(icon(dark ? 'sun' : 'moon'));
      const label = t(dark ? 'theme_to_light' : 'theme_to_dark');
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    document.querySelectorAll('.js-exit').forEach((button) => {
      button.replaceChildren(icon('power'));
      const label = t('exit_button');
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    document.querySelectorAll('.js-help').forEach((link) => {
      link.replaceChildren(icon('help'));
      const label = t('help_section_tooltip');
      link.setAttribute('aria-label', label);
      link.title = label;
      link.setAttribute('href', helpHrefForRoute(state.route));
      if (state.route && (state.route.name === 'help' || state.route.name === 'helpSection')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    updateThemeStudio();
    updateArtUi();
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

  function applyAppearance() {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.dataset.style = state.style;
  }

  function updateThemeStudio() {
    document.querySelectorAll('[data-theme-option]').forEach((button) => {
      const active = button.getAttribute('data-theme-option') === state.theme;
      button.setAttribute('aria-checked', active ? 'true' : 'false');
      button.classList.toggle('is-active', active);
    });
    document.querySelectorAll('[data-style-option]').forEach((button) => {
      const active = button.getAttribute('data-style-option') === state.style;
      button.setAttribute('aria-checked', active ? 'true' : 'false');
      button.classList.toggle('is-active', active);
      const mark = button.querySelector('.studio-style__mark');
      if (mark) mark.replaceChildren(active ? icon('check') : '');
    });
  }

  /* Subject art plates */

  const ART_ROTATE_MS = 10000;
  const artMounts = [];

  function readInitialArtEnabled() {
    try {
      const saved = storageGet('lumen.artEnabled');
      if (saved === '0' || saved === 'false') return false;
    } catch (error) { /* storage is optional */ }
    return true;
  }

  function artPool(subject) {
    const api = window.LumenArtPlates;
    if (!api) return [];
    if (subject === 'all') return api.ALL_ROTATION || [];
    return (api.PLATES_BY_SUBJECT && api.PLATES_BY_SUBJECT[subject]) || api.ALL_ROTATION || [];
  }

  function artPickTitle(plate, lang) {
    const title = plate && plate.title ? plate.title : null;
    if (!title) return '';
    return title[lang] || title.ru || title.en || '';
  }

  function artSubjectLabel(subject) {
    if (subject === 'mathematics') return t('subject_math_title');
    if (subject === 'physics') return t('subject_physics_title');
    if (subject === 'chemistry') return t('subject_chemistry_title');
    return '';
  }

  function topicDomain(id) {
    const topics = (state.boot && state.boot.topics) || [];
    const found = topics.find((topic) => topic.id === id);
    return found && found.domain ? found.domain : '';
  }

  function problemDomain(problem) {
    if (!problem) return '';
    const model = problem.model || {};
    if (model.domain) return model.domain;
    if (problem._package && problem._package.domain) return problem._package.domain;
    return topicDomain(problemTopic(problem));
  }

  function activeArtSubject() {
    const route = state.route || { name: 'home' };
    const name = route.name;
    if (name === 'scene' || name === 'scenes') return 'mathematics';
    if (name === 'problem' && route.id) {
      const found = (state.problemLibrary || []).find((item) => item.id === route.id);
      if (found) {
        const domain = problemDomain(found);
        if (domain) return domain;
      }
      const raw = String(route.id);
      if (raw.includes('.phys.')) return 'physics';
      if (raw.includes('.chem.')) return 'chemistry';
      if (raw.includes('.frac.') || raw.includes('.math.')) return 'mathematics';
    }
    if (name === 'customProblem' && route.id) {
      const saved = (loadCustomProblems() || []).find((item) => item.model && item.model.problem_id === route.id)
        || (state.custom && state.custom.model && state.custom.model.problem_id === route.id ? state.custom : null);
      if (saved && saved.model) {
        const domain = saved.model.domain || topicDomain(saved.model.topic);
        if (domain) return domain;
      }
    }
    if (name === 'problems') {
      const topic = (state.problemFilter && state.problemFilter.topic) || 'all';
      if (topic !== 'all') {
        const domain = topicDomain(topic);
        if (domain) return domain;
      }
    }
    if (name === 'tasks') {
      const topic = (state.catalog && state.catalog.topic) || 'all';
      if (topic !== 'all') {
        const domain = topicDomain(topic);
        if (domain) return domain;
      }
    }
    if (name === 'concepts') {
      const topic = state.conceptsTopic || 'all';
      if (topic !== 'all') {
        const domain = topicDomain(topic);
        if (domain) return domain;
      }
    }
    if (name === 'task' && route.id) {
      const example = findExample(route.id);
      if (example && example.topic) {
        const domain = topicDomain(example.topic);
        if (domain) return domain;
      }
    }
    if (name === 'concept') {
      const concept = route.id ? findConcept(route.id) : null;
      if (concept && concept.topic) {
        const domain = topicDomain(concept.topic);
        if (domain) return domain;
      }
      if (route.id) {
        const raw = String(route.id);
        if (raw.startsWith('physics.') || raw.includes('.physics.')) return 'physics';
        if (raw.startsWith('chemistry.') || raw.includes('.chemistry.')) return 'chemistry';
        if (raw.startsWith('mathematics.') || raw.includes('.mathematics.')) return 'mathematics';
      }
    }
    if (name === 'custom') {
      const domain = customSubject();
      if (domain) return domain;
    }
    return 'all';
  }

  function clearArtTimer(ctrl) {
    if (ctrl.timer) {
      window.clearTimeout(ctrl.timer);
      ctrl.timer = null;
    }
  }

  function scheduleArtTimer(ctrl, poolLength) {
    clearArtTimer(ctrl);
    if (!state.artEnabled || poolLength <= 1) return;
    ctrl.timer = window.setTimeout(() => {
      ctrl.timer = null;
      if (!state.artEnabled) return;
      const pool = artPool(ctrl.subject || activeArtSubject());
      if (!pool.length) return;
      ctrl.index = (ctrl.index + 1) % pool.length;
      renderArtMount(ctrl, pool);
      scheduleArtTimer(ctrl, pool.length);
    }, ART_ROTATE_MS);
  }

  function stepArt(ctrl, delta) {
    const subject = ctrl.subject || activeArtSubject();
    const pool = artPool(subject);
    if (!pool.length) return;
    ctrl.index = ((ctrl.index + delta) % pool.length + pool.length) % pool.length;
    renderArtMount(ctrl, pool);
    scheduleArtTimer(ctrl, pool.length);
  }

  function ensureArtMounts() {
    if (artMounts.length) return;
    const sidebar = document.getElementById('sidebar-art');
    if (sidebar) artMounts.push({ container: sidebar, variant: 'sidebar', index: 0, subject: null, built: null, timer: null });
    const footer = document.getElementById('art-footer');
    if (footer) artMounts.push({ container: footer, variant: 'footer', index: 0, subject: null, built: null, timer: null });
  }

  function renderArtRestore(ctrl) {
    ctrl.container.replaceChildren(
      h('div', { class: 'art-restore-wrap' },
        h('button', {
          type: 'button',
          class: 'art-restore js-art-restore',
          title: t('art_show_tooltip'),
          'aria-label': t('art_show_tooltip'),
          onClick: toggleArt,
        }, icon('eye'), h('span', null, t('art_show_tooltip'))))
    );
  }

  function renderArtMount(ctrl, pool) {
    const api = window.LumenArtPlates;
    if (!api || !pool.length) return;
    const plate = pool[ctrl.index];
    const lang = state.lang;
    const title = artPickTitle(plate, lang);
    const subjectLabel = artSubjectLabel(plate.subject);
    const uid = api.nextUid('lp');
    const progressPct = pool.length ? ((ctrl.index + 1) / pool.length) * 100 : 100;

    const svg = api.createPlateSvg(plate, uid);
    svg.setAttribute('class', 'art-plate__svg art-fade-in');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', title);

    const prevButton = h('button', {
      type: 'button',
      class: 'art-plate__step' + (ctrl.variant === 'footer' ? ' art-plate__step--footer' : ''),
      'aria-label': t('art_label'),
      title: t('art_label'),
      onClick: (event) => {
        event.stopPropagation();
        stepArt(ctrl, -1);
      },
    }, icon('chevronLeft'));

    const nextButton = h('button', {
      type: 'button',
      class: 'art-plate__step' + (ctrl.variant === 'footer' ? ' art-plate__step--footer' : ''),
      'aria-label': t('art_next_tooltip'),
      title: t('art_next_tooltip'),
      onClick: (event) => {
        event.stopPropagation();
        stepArt(ctrl, 1);
      },
    }, icon('chevronRight'));

    const nav = h('div', { class: 'art-plate__nav', 'aria-label': t('art_label') },
      prevButton,
      h('span', { class: 'art-plate__counter' + (ctrl.variant === 'footer' ? ' art-plate__counter--footer' : '') }, (ctrl.index + 1) + ' / ' + pool.length),
      nextButton);

    const thumb = h('button', {
      type: 'button',
      class: 'art-plate__thumb art-plate__thumb--' + ctrl.variant,
      title: t('art_next_tooltip'),
      'aria-label': title + ' — ' + t('art_next_tooltip'),
      onClick: () => stepArt(ctrl, 1),
    }, svg);

    const progress = h('div', { class: 'art-plate__progress' + (ctrl.variant === 'footer' ? ' art-plate__progress--footer' : '') },
      h('div', { class: 'art-plate__progress-fill', style: 'width:' + progressPct.toFixed(2) + '%' }));

    if (ctrl.variant === 'footer') {
      const hide = h('button', {
        type: 'button',
        class: 'art-plate__hide',
        title: t('art_hide_tooltip'),
        'aria-label': t('art_hide_tooltip'),
        onClick: toggleArt,
      }, icon('eyeOff'));
      ctrl.container.replaceChildren(
        h('div', { class: 'art-plate art-plate--footer' },
          h('div', { class: 'art-plate__row' },
            thumb,
            h('div', { class: 'art-plate__body' },
              h('div', { class: 'art-plate__titles' },
                h('p', { class: 'art-plate__subject' }, subjectLabel),
                h('p', { class: 'art-plate__title art-plate__title--footer' }, title)),
              nav),
            hide),
          progress)
      );
    } else {
      ctrl.container.replaceChildren(
        h('div', { class: 'art-plate art-plate--sidebar' },
          thumb,
          h('div', { class: 'art-plate__meta' },
            h('div', { class: 'art-plate__titles' },
              h('p', { class: 'art-plate__subject' }, subjectLabel),
              h('p', { class: 'art-plate__title' }, title)),
            nav),
          progress)
      );
    }
    ctrl.built = ctrl.subject + '|' + ctrl.index + '|' + state.lang;
  }

  function syncArtControls() {
    const label = t(state.artEnabled ? 'art_hide_tooltip' : 'art_show_tooltip');
    document.querySelectorAll('.js-art').forEach((button) => {
      button.setAttribute('aria-pressed', state.artEnabled ? 'true' : 'false');
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.replaceChildren(icon(state.artEnabled ? 'eye' : 'eyeOff'));
    });
    document.querySelectorAll('.js-art-switch').forEach((button) => {
      button.setAttribute('aria-checked', state.artEnabled ? 'true' : 'false');
      button.setAttribute('aria-label', t('art_toggle_title'));
      button.classList.toggle('is-on', state.artEnabled);
    });
  }

  function updateArtUi() {
    ensureArtMounts();
    syncArtControls();
    artMounts.forEach((ctrl) => {
      const container = ctrl.container;
      if (!state.artEnabled) {
        clearArtTimer(ctrl);
        ctrl.built = null;
        if (ctrl.variant === 'footer') {
          container.hidden = false;
          renderArtRestore(ctrl);
        } else {
          container.hidden = true;
          container.replaceChildren();
        }
        return;
      }
      if (!window.LumenArtPlates) {
        container.hidden = true;
        return;
      }
      const subject = activeArtSubject();
      const pool = artPool(subject);
      if (!pool.length) {
        container.hidden = true;
        container.replaceChildren();
        return;
      }
      container.hidden = false;
      if (ctrl.subject !== subject) {
        ctrl.subject = subject;
        ctrl.index = 0;
        ctrl.built = null;
      }
      ctrl.index = ((ctrl.index % pool.length) + pool.length) % pool.length;
      const key = subject + '|' + ctrl.index + '|' + state.lang;
      if (ctrl.built === key && container.firstChild) return;
      renderArtMount(ctrl, pool);
      scheduleArtTimer(ctrl, pool.length);
    });
    const footerMount = document.getElementById('art-footer');
    document.body.classList.toggle('art-footer-off', !footerMount || footerMount.hidden);
  }

  function toggleArt() {
    state.artEnabled = !state.artEnabled;
    storageSet('lumen.artEnabled', state.artEnabled ? '1' : '0');
    artMounts.forEach((ctrl) => {
      ctrl.built = null;
    });
    updateArtUi();
  }

  function selectTheme(id) {
    if (THEME_IDS.indexOf(id) < 0 || id === state.theme) return;
    state.theme = id;
    storageSet('lumen.theme', id);
    applyAppearance();
    updateShell();
  }

  function selectStyle(id) {
    if (STYLE_IDS.indexOf(id) < 0 || id === state.style) return;
    state.style = id;
    storageSet('lumen.style', id);
    applyAppearance();
    updateShell();
    if (activeLamp) activeLamp.applyStyle(state.style);
  }

  function toggleTheme() {
    state.theme = THEME_SWITCH[state.theme] || 'study';
    storageSet('lumen.theme', state.theme);
    applyAppearance();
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
      definition ? h('span', { class: 'ref-card__def' }, mathText(definition)) : null,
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
      mono ? h('pre', { class: 'formula formula--math' }, mathFormula(text) || text) : h('p', { class: 'field__text' }, mathText(text)),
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
        deep.intro ? h('p', null, mathText(deep.intro)) : null,
        (deep.micro_steps || []).length ? h('ol', { class: 'micro-steps' }, deep.micro_steps.map((text) => h('li', null, mathText(text)))) : null,
      ));
    }
    if (detailed.warnings) {
      container.append(h('details', { class: 'step__notes' },
        h('summary', null, t('field_conditions')),
        h('p', null, mathText(detailed.warnings)),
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
          textSlot.replaceChildren(text ? h('p', { class: 'field__text' }, mathText(text)) : h('p', { class: 'muted' }, t('angle_fallback')));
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
          step.short ? h('p', { class: 'step__short' }, mathText(step.short)) : null,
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
          h('span', { class: 'task-row__title' }, mathText(example.description)),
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

  function themeStudioStrip() {
    const styles = STYLE_OPTIONS.map((option) => {
      const active = option.id === state.style;
      return h('button', {
        type: 'button',
        class: 'studio-style' + (active ? ' is-active' : ''),
        role: 'radio',
        'aria-checked': active ? 'true' : 'false',
        'data-style-option': option.id,
        onClick: () => selectStyle(option.id),
      },
        h('span', { class: 'studio-style__top' },
          h('span', { class: 'studio-style__title' }, t(option.label)),
          h('span', { class: 'studio-style__mark' }, active ? icon('check') : ''),
        ),
        h('span', { class: 'studio-style__desc' }, t(option.desc)),
      );
    });

    const themes = THEME_OPTIONS.map((option) => {
      const active = option.id === state.theme;
      return h('button', {
        type: 'button',
        class: 'studio-theme' + (active ? ' is-active' : ''),
        role: 'radio',
        'aria-checked': active ? 'true' : 'false',
        'data-theme-option': option.id,
        onClick: () => selectTheme(option.id),
      },
        h('span', { class: 'studio-theme__swatch', style: 'background:' + option.bg },
          h('span', { class: 'studio-theme__dot', style: 'background:' + option.accent }),
        ),
        h('span', { class: 'studio-theme__text' },
          h('span', { class: 'studio-theme__name' }, t(option.label)),
          h('span', { class: 'studio-theme__mode' }, t(option.dark ? 'theme_mode_dark' : 'theme_mode_light')),
        ),
      );
    });

    return h('section', { class: 'studio card-flat', 'aria-labelledby': 'studio-title' },
      h('div', { class: 'studio__head' },
        h('h2', { class: 'studio__title', id: 'studio-title' }, t('studio_title')),
        h('p', { class: 'studio__subtitle' }, t('studio_subtitle')),
      ),
      h('div', { class: 'studio__group' },
        h('p', { class: 'studio__label', id: 'studio-style-label' }, t('style_picker_label')),
        h('div', { class: 'studio__styles', role: 'radiogroup', 'aria-labelledby': 'studio-style-label' }, styles),
      ),
      h('div', { class: 'studio__group' },
        h('p', { class: 'studio__label', id: 'studio-theme-label' }, t('theme_picker_label')),
        h('div', { class: 'studio__themes', role: 'radiogroup', 'aria-labelledby': 'studio-theme-label' }, themes),
      ),
      h('div', { class: 'studio__art' },
        h('div', { class: 'studio__art-copy' },
          h('p', { class: 'studio__art-title' }, t('art_toggle_title')),
          h('p', { class: 'studio__art-desc' }, t('art_toggle_desc')),
        ),
        h('button', {
          type: 'button',
          class: 'switch js-art-switch' + (state.artEnabled ? ' is-on' : ''),
          role: 'switch',
          'aria-checked': state.artEnabled ? 'true' : 'false',
          'aria-label': t('art_toggle_title'),
          onClick: toggleArt,
        }, h('span', { class: 'switch__thumb' })),
      ),
    );
  }

  function renderHome({ view }) {
    const boot = state.boot;
    const knowledge = boot.knowledge;
    const examples = boot.examples.length;
    document.title = 'LUMEN — ' + t('tagline');

    const art = mountHeroLamp();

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

    view.replaceChildren(h('div', { class: 'screen' }, hero, themeStudioStrip(), subjects, stats, how, platforms, footer));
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
          updateArtUi();
        }),
        ...boot.topics.map((topic) => chipButton(
          topic.label[state.lang] + ' · ' + topic.count,
          state.catalog.topic === topic.id,
          () => {
            state.catalog.topic = topic.id;
            drawChips();
            drawList();
            updateArtUi();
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
              updateArtUi();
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
          helpHowLink('tasks'),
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
        h('ul', { class: 'known-list' }, statement.knowns.map((known) => {
          const text = prettySymbol(known.symbol) + ' = ' + formatValue(known.value);
          return h('li', { class: 'known-chip' }, mathFormula(text) || text, known.unit ? ' ' + known.unit : null);
        })),
      ));
    }
    if ((statement.equations || []).length) {
      blocks.push(h('div', { class: 'statement__block statement__block--wide' },
        h('h3', null, t('solution_equations')),
        h('ul', { class: 'equation-list' }, statement.equations.map((equation) => h('li', null, mathFormula(equation) || equation))),
      ));
    }
    if ((statement.inequalities || []).length) {
      blocks.push(h('div', { class: 'statement__block statement__block--wide' },
        h('h3', null, t('solution_inequalities')),
        h('ul', { class: 'equation-list' }, statement.inequalities.map((inequality) => h('li', null, mathFormula(inequality) || inequality))),
      ));
    }
    const wanted = ((statement.requested_outputs && statement.requested_outputs.length)
      ? statement.requested_outputs
      : (statement.unknowns || []).map((unknown) => unknown.symbol));
    if (wanted.length) {
      blocks.push(h('div', { class: 'statement__block' },
        h('h3', null, t('solution_find')),
        h('ul', { class: 'known-list' }, wanted.map((item) => {
          const text = typeof item === 'string' ? prettySymbol(item) : (item.symbol ? prettySymbol(item.symbol) : formatValue(item));
          return h('li', { class: 'known-chip known-chip--find' }, mathFormula(text) || text);
        })),
      ));
    }
    return h('section', { class: 'statement card' }, blocks);
  }

  function drawAnswer(slot, solve, example) {
    const status = solve.verification_status;
    const meta = statusMeta(status);
    const candidate = solve.candidate || {};
    const report = solve.verification || {};

    const answerParts = [];
    if (status !== 'not_solved') {
      const unknown = ((example.statement && example.statement.unknowns) || [])[0];
      const unknownSymbol = prettySymbol((unknown && unknown.symbol) || 'x');
      for (const solution of candidate.solutions || []) {
        if (!solution || !solution.values) continue;
        for (const [name, value] of Object.entries(solution.values)) {
          const text = prettySymbol(name) + ' = ' + formatValue(value);
          answerParts.push(mathFormula(text) || text);
        }
      }
      const intervals = candidate.intervals && Array.isArray(candidate.intervals.intervals) ? candidate.intervals.intervals : [];
      if (intervals.length) {
        answerParts.push(h('span', { class: 'answer__interval' },
          mathFormula(unknownSymbol) || unknownSymbol,
          ' ∈ ' + intervals.map(formatInterval).join(' ∪ ')));
      }
    }
    const answerValues = [];
    answerParts.forEach((node, index) => {
      if (index) answerValues.push('; ');
      answerValues.push(node);
    });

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
        : h('p', { class: 'answer__values' }, answerValues.length ? answerValues : '—'),
    );

    if (status === 'not_solved') {
      const reason = solve.solver_error || candidate.failure_reason;
      if (reason) {
        card.append(h('p', { class: 'answer__meta' }, mathText(tf('solution_failure_reason', { reason: typeof reason === 'string' ? reason : formatValue(reason) }))));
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
    let statementNode = renderStatement(source);
    const root = h('div', { class: 'screen' },
      source.topNode || null,
      h('header', { class: 'page-head' },
        h('a', { class: 'back-link', href: source.backHref || '#/tasks' }, icon('arrowLeft'), source.backLabel || t('solution_back')),
        h('div', { class: 'task-heading' },
          topicChip(source.topic),
          h('h2', { class: 'page-title' }, mathText(source.title)),
        ),
        helpHowLink('tasks'),
      ),
      statementNode,
      source.middleNode || null,
      answerSlot,
      stepsSlot,
    );
    view.replaceChildren(root);

    let solveSeq = 0;
    let explainSeq = 0;

    function setBusy(busy) {
      [answerSlot, stepsSlot].forEach((slot) => {
        if (busy) slot.setAttribute('aria-busy', 'true');
        else slot.removeAttribute('aria-busy');
      });
    }

    async function loadSource(nextSource, options) {
      const seq = ++solveSeq;
      const current = () => alive() && seq === solveSeq;
      if (options && options.keepContent) {
        setBusy(true);
      } else {
        answerSlot.replaceChildren(answerSkeleton());
        stepsSlot.replaceChildren();
      }
      let solve;
      try {
        solve = await api('/api/solve', targetPayload(nextSource));
      } catch (error) {
        if (!current()) return;
        setBusy(false);
        answerSlot.replaceChildren(errorCard(error, () => renderRoute()));
        return;
      }
      if (!current()) return;
      drawAnswer(answerSlot, solve, nextSource);
      if (typeof nextSource.onSolved === 'function') nextSource.onSolved(solve);

      const solved = solve.verification_status !== 'not_solved';
      const trainCta = nextSource.exampleId
        ? h('a', { class: 'button button--primary', href: '#/train/' + encodeURIComponent(nextSource.exampleId) }, icon('train'), t('solution_train_cta'))
        : null;
      const ctx = {
        exampleId: nextSource.exampleId || null,
        model: nextSource.model || null,
        problemId: nextSource.problemId || null,
        params: nextSource.params || null,
        scene: nextSource.scene || null,
        alive,
      };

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
          if (nextSource.model) area.append(h('p', { class: 'feedback feedback--warn' }, t('custom_not_solved_note')));
          if (payload.summary) area.append(h('p', { class: 'page-lead' }, payload.summary));
          if (!steps.length) area.append(h('p', { class: 'muted' }, t('solution_not_solved_text')));
        }
        if ((payload.missing || []).length) area.append(missingBlock(payload.missing));
        if (solved && trainCta) area.append(h('div', { class: 'screen-actions' }, trainCta));
        stepsSlot.replaceChildren(area);
      }

      async function loadExplanation(withSkeleton) {
        const localSeq = ++explainSeq;
        if (withSkeleton) stepsSlot.replaceChildren(skeletonCard(4));
        try {
          const response = await api('/api/explain', targetPayload(nextSource, { language: state.lang, depth: solved ? state.solutionDepth : 'detailed' }));
          if (!current() || localSeq !== explainSeq) return;
          drawExplanation(response);
          setBusy(false);
        } catch (error) {
          if (!current() || localSeq !== explainSeq) return;
          setBusy(false);
          stepsSlot.replaceChildren(errorCard(error, () => loadExplanation(true)));
        }
      }

      if (!solved) {
        stepsSlot.replaceChildren(skeletonCard(2));
      }
      await loadExplanation(false);
    }

    if (typeof source.onController === 'function') {
      source.onController({
        refresh(nextSource) {
          document.title = 'LUMEN — ' + nextSource.title;
          const nextStatement = renderStatement(nextSource);
          statementNode.replaceWith(nextStatement);
          statementNode = nextStatement;
          return loadSource(nextSource, { keepContent: true });
        },
      });
    }

    await loadSource(source, { keepContent: false });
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

  function equationText(equation) {
    if (typeof equation === 'string') return equation;
    if (!equation) return '';
    if (equation.text) return equation.text;
    if (equation.expression) return equation.expression;
    if (equation.lhs && equation.rhs) return equation.lhs + ' = ' + equation.rhs;
    return '';
  }

  function statementFromModel(model) {
    return {
      knowns: model.knowns.map((known) => ({ symbol: known.symbol, value: known.value, unit: known.unit || null })),
      equations: (model.equations || []).map(equationText).filter(Boolean),
      inequalities: (model.inequalities || []).slice(),
      requested_outputs: model.unknowns.map((unknown) => unknown.symbol),
      unknowns: model.unknowns.map((unknown) => ({ symbol: unknown.symbol })),
    };
  }

  function customIssueText(code, params) {
    return tf('custom_issue_' + code, params || {});
  }

  function splitFormulaLines(text) {
    return String(text || '').split('\n')
      .map((raw, index) => ({ text: raw.trim(), lineNo: index + 1 }))
      .filter((item) => item.text);
  }

  function splitSymbolList(text) {
    return String(text || '').split(/[\s,;]+/).map((item) => item.trim()).filter(Boolean);
  }

  function validateCustomForm(form) {
    const errors = [];
    const warnings = [];
    const seen = new Set();
    const knowns = [];
    form.knowns.forEach((known, index) => {
      const symbol = String(known.symbol || '').trim();
      const raw = String(known.value == null ? '' : known.value).trim().replace(',', '.');
      if (!symbol && !raw) return;
      if (!symbol) {
        errors.push({ field: 'knowns', row: index, message: customIssueText('symbol', { row: index + 1 }) });
        return;
      }
      if (seen.has(symbol)) {
        errors.push({ field: 'knowns', row: index, message: customIssueText('duplicate', { symbol }) });
        return;
      }
      seen.add(symbol);
      if (!raw) {
        errors.push({ field: 'knowns', row: index, message: customIssueText('value', { symbol }) });
        return;
      }
      if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(raw)) {
        errors.push({ field: 'knowns', row: index, message: customIssueText('value_number', { symbol }) });
        return;
      }
      knowns.push({ symbol, value: Number(raw), unit: String(known.unit || '').trim() || null });
    });
    const equationLines = splitFormulaLines(form.equations);
    const inequalityLines = splitFormulaLines(form.inequalities);
    const equations = [];
    equationLines.forEach((item) => {
      const parsed = parseMathFormula(item.text, 'eq');
      if (parsed.error) {
        errors.push({
          field: 'equations',
          lineNo: item.lineNo,
          lineText: normalizeFormulaInput(item.text),
          message: parsed.error.message,
          position: parsed.error.position,
        });
        return;
      }
      equations.push(item.text);
    });
    const inequalities = [];
    inequalityLines.forEach((item) => {
      const parsed = parseMathFormula(item.text, 'ineq');
      if (parsed.error) {
        errors.push({
          field: 'inequalities',
          lineNo: item.lineNo,
          lineText: normalizeFormulaInput(item.text),
          message: parsed.error.message,
          position: parsed.error.position,
        });
        return;
      }
      inequalities.push(item.text);
    });
    const unknowns = splitSymbolList(form.find);
    const knownSet = new Set(knowns.map((known) => known.symbol));
    unknowns.forEach((symbol) => {
      if (knownSet.has(symbol)) warnings.push(tf('custom_warn_known_find', { symbol }));
    });
    const hasKnownInput = form.knowns.some((known) =>
      String(known.symbol || '').trim() || String(known.value == null ? '' : known.value).trim());
    if (!hasKnownInput && !equationLines.length && !inequalityLines.length) {
      errors.push({ field: 'general', message: customIssueText('empty') });
    }
    if (!unknowns.length && (equationLines.length || inequalityLines.length)) {
      errors.push({ field: 'find', message: customIssueText('unknowns') });
    }
    return { knowns, equations, inequalities, unknowns, errors, warnings };
  }

  function newCustomProblemId() {
    return 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function buildCustomModel(form, title, topicId, problemId) {
    const parsed = validateCustomForm(form);
    const topicInfo = state.boot && state.boot.topics
      ? state.boot.topics.find((item) => item.id === topicId)
      : null;
    return {
      schema_version: '1',
      problem_id: problemId || newCustomProblemId(),
      domain: (topicInfo && topicInfo.domain) || 'mathematics',
      topic: topicId,
      level: 'school',
      language: state.lang,
      knowns: parsed.knowns.map((known) => ({ symbol: known.symbol, value: known.value, unit: known.unit })),
      unknowns: parsed.unknowns.map((symbol) => ({ symbol })),
      equations: parsed.equations.slice(),
      inequalities: parsed.inequalities.slice(),
      requested_outputs: parsed.unknowns.slice(),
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
    const rawKnowns = form.knowns
      .map((known) => ({
        symbol: String(known.symbol || '').trim(),
        value: String(known.value == null ? '' : known.value).trim().replace(',', '.'),
        unit: String(known.unit || '').trim(),
      }))
      .filter((known) => known.symbol || known.value);
    const knowns = rawKnowns.map((known) => {
      const text = prettySymbol(known.symbol) + ' = ' + (known.value || '—');
      return [mathFormula(text) || text, known.unit ? ' ' + known.unit : null];
    });
    const asMath = (item) => mathFormula(item, 'lg') || item;
    const equationLines = splitFormulaLines(form.equations).map((item) => item.text);
    const inequalityLines = splitFormulaLines(form.inequalities).map((item) => item.text);
    const bad = parsed.errors.length > 0;
    const card = h('section', { class: 'card custom-preview' },
      h('div', { class: 'custom-preview__head' },
        h('h3', { class: 'section-title-sm' }, t('custom_preview_title')),
        h('span', { class: 'custom-badge ' + (bad ? 'custom-badge--error' : 'custom-badge--ok') }, bad ? t('custom_needs_fix') : t('custom_ready')),
      ),
      rawKnowns.length || equationLines.length || inequalityLines.length || parsed.unknowns.length
        ? h('div', { class: 'statement custom-preview__body' },
            previewChipRow(t('custom_preview_given'), knowns),
            parsed.unknowns.length ? previewChipRow(t('custom_preview_find'), parsed.unknowns.map(asMath)) : null,
            equationLines.length ? previewChipRow(t('custom_preview_equations'), equationLines.map(asMath)) : null,
            inequalityLines.length ? previewChipRow(t('custom_preview_inequalities'), inequalityLines.map(asMath)) : null,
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

  function formatCustomDate(stamp) {
    if (!stamp) return '';
    const date = new Date(stamp);
    if (Number.isNaN(date.getTime())) return '';
    const locale = state.lang === 'uk' ? 'uk-UA' : state.lang === 'en' ? 'en-GB' : 'ru-RU';
    try {
      return date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (error) {
      return date.toLocaleDateString();
    }
  }

  function renderCustomSaved(slot, onOpen) {
    let confirmIndex = -1;
    let notice = null;

    const fileInput = h('input', {
      type: 'file',
      accept: 'application/json,.json',
      class: 'visually-hidden-input',
    });

    function drawList() {
      const items = loadCustomProblems();
      const list = h('div', { class: 'custom-saved__list' });
      if (!items.length) {
        list.append(h('p', { class: 'muted' }, t('custom_saved_empty')));
      } else {
        items.forEach((item, index) => {
          if (confirmIndex === index) {
            list.append(h('div', { class: 'custom-saved__row' },
              h('div', { class: 'custom-saved__confirm', role: 'alertdialog' },
                h('span', null, tf('custom_saved_delete_confirm', { name: customTitle(item.title) })),
                h('span', { class: 'custom-saved__confirm-actions' },
                  h('button', {
                    class: 'button button--danger',
                    type: 'button',
                    onClick: () => {
                      const fresh = loadCustomProblems();
                      fresh.splice(index, 1);
                      saveCustomProblems(fresh);
                      confirmIndex = -1;
                      drawList();
                    },
                  }, t('custom_yes_delete')),
                  h('button', {
                    class: 'button button--quiet',
                    type: 'button',
                    onClick: () => {
                      confirmIndex = -1;
                      drawList();
                    },
                  }, t('custom_cancel')),
                ),
              ),
            ));
            return;
          }
          const meta = [topicLabel(item.model.topic), formatCustomDate(item.savedAt)].filter(Boolean).join(' · ');
          list.append(h('div', { class: 'custom-saved__row' },
            h('div', { class: 'custom-saved__main' },
              h('button', {
                class: 'custom-saved__open',
                type: 'button',
                onClick: () => onOpen(item),
              }, customTitle(item.title)),
              meta ? h('span', { class: 'custom-saved__meta' }, meta) : null,
            ),
            h('button', {
              class: 'button button--quiet',
              type: 'button',
              title: t('custom_saved_delete'),
              'aria-label': t('custom_saved_delete'),
              onClick: () => {
                confirmIndex = index;
                drawList();
              },
            }, icon('close'), t('custom_saved_delete')),
          ));
        });
      }
      const noticeEl = notice
        ? h('p', {
            class: 'custom-saved__notice' + (notice.kind === 'error' ? ' custom-saved__notice--error' : ''),
            role: notice.kind === 'error' ? 'alert' : 'status',
          }, notice.text)
        : null;
      const card = h('section', { class: 'card custom-saved' },
        h('div', { class: 'custom-saved__head' },
          h('h3', { class: 'section-title-sm' }, t('custom_saved_title')),
          h('div', { class: 'form-row' },
            h('button', {
              class: 'button button--quiet',
              type: 'button',
              title: t('custom_saved_export_title'),
              onClick: () => {
                const current = loadCustomProblems();
                if (current.length) downloadCustomExport(current);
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
        noticeEl,
        list,
        fileInput,
      );
      slot.replaceChildren(card);
    }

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
          notice = { kind: 'ok', text: tf('custom_saved_imported', { count: valid.length }) };
          confirmIndex = -1;
        } catch (error) {
          notice = { kind: 'error', text: t('custom_saved_import_error') };
          confirmIndex = -1;
        }
        fileInput.value = '';
        drawList();
      };
      reader.readAsText(file);
    });

    drawList();
  }

  /* Problem library: similar problems, variations, custom drafts */

  function modeTabs(active) {
    const tabs = [
      { id: 'templates', href: '#/templates', label: t('mode_templates') },
      { id: 'formulas', href: '#/custom', label: t('mode_formulas') },
      { id: 'scenes', href: '#/scenes', label: t('mode_scenes') },
      { id: 'similar', href: '#/problems', label: t('mode_similar') },
    ];
    return h('nav', { class: 'mode-tabs', 'aria-label': t('custom_title') },
      tabs.map((tab) => h('a', {
        class: 'mode-tab' + (tab.id === active ? ' is-active' : ''),
        href: tab.href,
        'aria-current': tab.id === active ? 'page' : null,
      }, tab.label)),
    );
  }

  function difficultyBadge(level) {
    const safe = Math.max(1, Math.min(5, Math.round(Number(level) || 1)));
    const label = tf('similar_difficulty', { level: safe });
    return h('span', { class: 'diff-dots', role: 'img', 'aria-label': label, title: label },
      '●'.repeat(safe) + '○'.repeat(5 - safe));
  }

  function ensureProblemLibrary() {
    if (state.problemLibrary) return Promise.resolve(state.problemLibrary);
    if (!state.problemLibraryPromise) {
      state.problemLibraryPromise = api('/api/problems').then((payload) => {
        const packages = Array.isArray(payload && payload.packages) ? payload.packages : [];
        const list = [];
        packages.forEach((pkg) => {
          (pkg.problems || []).forEach((problem) => {
            if (problem && problem.id && problem.model) {
              list.push(Object.assign({}, problem, {
                _package: { topic: pkg.topic || '', domain: pkg.domain || '' },
              }));
            }
          });
        });
        state.problemLibrary = list;
        return list;
      }).catch((error) => {
        state.problemLibraryPromise = null;
        throw error;
      });
    }
    return state.problemLibraryPromise;
  }

  function problemTopic(problem) {
    const raw = (problem.model && problem.model.topic) || (problem._package && problem._package.topic) || 'all';
    return String(raw).split('.')[0] || 'all';
  }

  function problemSearchText(problem) {
    const parts = [problem.id];
    if (problem.title) parts.push(localized(problem.title));
    if (problem.statement) parts.push(localized(problem.statement));
    (problem.tags || []).forEach((tag) => parts.push(String(tag)));
    return parts.join(' ').toLowerCase();
  }

  function problemMatches(problem, filter) {
    if (filter.topic && filter.topic !== 'all' && problemTopic(problem) !== filter.topic) return false;
    const query = String(filter.query || '').trim().toLowerCase();
    if (!query) return true;
    const haystack = problemSearchText(problem);
    return query.split(/\s+/).every((word) => haystack.includes(word));
  }

  function gcdInt(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y) {
      const next = x % y;
      x = y;
      y = next;
    }
    return x || 1;
  }

  function lcmInt(a, b) {
    return Math.abs(a * b) / gcdInt(a, b);
  }

  function parseRationalParts(input) {
    const text = String(input === null || input === undefined ? '' : input).trim();
    const fraction = text.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);
    if (fraction) {
      let num = parseInt(fraction[1], 10);
      let den = parseInt(fraction[2], 10);
      if (!den) return null;
      if (den < 0) {
        num = -num;
        den = -den;
      }
      return { num, den };
    }
    if (/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(text)) {
      const negative = text.startsWith('-');
      const body = text.replace(/^[+-]/, '');
      const pieces = body.split('.');
      const fractionPart = pieces[1] || '';
      const digits = parseInt((pieces[0] || '0') + fractionPart, 10) || 0;
      return { num: negative ? -digits : digits, den: Math.pow(10, fractionPart.length) };
    }
    return null;
  }

  function rationalKey(input) {
    const parts = parseRationalParts(input);
    if (!parts || !parts.den) return null;
    const g = gcdInt(parts.num, parts.den);
    return (parts.num / g) + '/' + (parts.den / g);
  }

  function formatScaledDecimal(scaled, digits) {
    if (digits <= 0) return String(scaled);
    const factor = Math.pow(10, digits);
    const sign = scaled < 0 ? '-' : '';
    const abs = Math.abs(scaled);
    const whole = Math.floor(abs / factor);
    const frac = String(abs % factor).padStart(digits, '0').replace(/0+$/, '');
    return sign + whole + (frac ? '.' + frac : '');
  }

  function formatRationalScaled(scaled, den) {
    if (scaled % den === 0) return String(scaled / den);
    let rest = den;
    let twos = 0;
    let fives = 0;
    while (rest % 2 === 0) {
      rest /= 2;
      twos += 1;
    }
    while (rest % 5 === 0) {
      rest /= 5;
      fives += 1;
    }
    const digits = Math.max(twos, fives);
    if (rest === 1 && digits <= 6) {
      return formatScaledDecimal(scaled * (Math.pow(10, digits) / den), digits);
    }
    const g = gcdInt(scaled, den);
    return (scaled / g) + '/' + (den / g);
  }

  function rationalToDecimalText(input) {
    const parts = parseRationalParts(input);
    if (!parts) return String(input);
    let rest = parts.den;
    let twos = 0;
    let fives = 0;
    while (rest % 2 === 0) {
      rest /= 2;
      twos += 1;
    }
    while (rest % 5 === 0) {
      rest /= 5;
      fives += 1;
    }
    const digits = Math.max(twos, fives);
    if (rest === 1 && digits <= 6) {
      const factor = Math.pow(10, digits) / parts.den;
      return formatRationalScaled(parts.num * factor, Math.pow(10, digits));
    }
    return String(input);
  }

  function paramValues(parameter) {
    const pMin = parseRationalParts(parameter.min);
    const pMax = parseRationalParts(parameter.max);
    if (!pMin || !pMax) return [String(parameter.min)];
    const pStep = parseRationalParts(parameter.step);
    const den = lcmInt(lcmInt(pMin.den, pMax.den), pStep ? pStep.den : 1);
    const min = pMin.num * (den / pMin.den);
    const max = pMax.num * (den / pMax.den);
    const step = pStep && pStep.num > 0 ? pStep.num * (den / pStep.den) : (max > min ? max - min : den);
    if (step <= 0 || max < min) return [String(parameter.min)];
    const values = [];
    for (let cursor = min; cursor <= max && values.length < 2000; cursor += step) {
      values.push(formatRationalScaled(cursor, den));
    }
    return values.length ? values : [String(parameter.min)];
  }

  function problemVariantsCount(problem) {
    const parameters = problem.parameters || [];
    if (!parameters.length) return 1;
    return parameters.reduce((total, parameter) => total * paramValues(parameter).length, 1);
  }

  function initialParams(problem) {
    const params = {};
    const knowns = (problem.model && problem.model.knowns) || [];
    (problem.parameters || []).forEach((parameter) => {
      const values = paramValues(parameter);
      const known = knowns.find((item) => item.symbol === parameter.symbol);
      const knownKey = known ? rationalKey(formatValue(known.value)) : null;
      const matched = knownKey ? values.find((value) => rationalKey(value) === knownKey) : null;
      params[parameter.symbol] = matched || values[0];
    });
    return params;
  }

  function modelWithParams(problem, params) {
    const model = JSON.parse(JSON.stringify(problem.model));
    (problem.parameters || []).forEach((parameter) => {
      const value = params[parameter.symbol];
      if (value === undefined || value === null) return;
      const known = (model.knowns || []).find((item) => item.symbol === parameter.symbol);
      if (known) known.value = value;
    });
    return model;
  }

  function customDraftFromProblem(problem, params) {
    const model = modelWithParams(problem, params);
    const statement = statementFromModel(model);
    const knowns = (statement.knowns || []).map((known) => ({
      symbol: known.symbol,
      value: rationalToDecimalText(formatValue(known.value)),
      unit: known.unit || '',
    }));
    const unknowns = (statement.unknowns || []).map((unknown) => unknown.symbol);
    return {
      title: localized(problem.title),
      topic: model.topic || problemTopic(problem),
      knowns: knowns.length ? knowns : [{ symbol: '', value: '', unit: '' }],
      find: unknowns.join(', '),
      equations: (statement.equations || []).join('\n'),
      inequalities: (statement.inequalities || []).join('\n'),
    };
  }

  function renderProblemsScreen({ view, alive }) {
    document.title = 'LUMEN — ' + t('similar_title');
    const filter = state.problemFilter;
    if (!filter.topic) filter.topic = 'all';
    if (typeof filter.query !== 'string') filter.query = '';

    const listSlot = h('div', { class: 'problem-list-slot' },
      h('div', { class: 'problem-grid' }, skeletonCard(3), skeletonCard(3)));
    const countSlot = h('p', { class: 'muted problem-count', role: 'status' });
    const chipsSlot = h('div', { class: 'chip-row problem-chips' });

    const searchInput = h('input', {
      class: 'problem-search__input',
      type: 'search',
      id: 'problem-search',
      autocomplete: 'off',
      placeholder: t('similar_search_placeholder'),
      value: filter.query,
      onInput: (event) => {
        filter.query = event.target.value;
        drawList();
      },
    });

    const root = h('div', { class: 'screen problems-screen' },
      h('header', { class: 'page-head' },
        h('p', { class: 'eyebrow' }, t('similar_eyebrow')),
        h('h2', { class: 'page-title' }, t('similar_title')),
        h('p', { class: 'page-lead' }, t('similar_lead')),
        helpHowLink('custom'),
      ),
      modeTabs('similar'),
      h('div', { class: 'card problem-toolbar' },
        h('div', { class: 'input-field problem-search' },
          h('label', { for: 'problem-search' }, t('similar_search_label')),
          searchInput,
        ),
        chipsSlot,
      ),
      countSlot,
      listSlot,
    );
    view.replaceChildren(root);

    function topicOrder(all) {
      const order = [];
      const seen = new Set();
      ((state.boot && state.boot.topics) || []).forEach((topic) => {
        if (!seen.has(topic.id)) {
          seen.add(topic.id);
          order.push(topic.id);
        }
      });
      all.forEach((problem) => {
        const id = problemTopic(problem);
        if (id && !seen.has(id)) {
          seen.add(id);
          order.push(id);
        }
      });
      return order;
    }

    function drawChips(all) {
      const topics = topicOrder(all).filter((id) => all.some((problem) => problemTopic(problem) === id));
      const options = [{ id: 'all', label: t('similar_all_topics'), count: all.length }].concat(
        topics.map((id) => ({
          id,
          label: topicLabel(id),
          count: all.filter((problem) => problemTopic(problem) === id).length,
        })),
      );
      chipsSlot.replaceChildren(...options.map((option) => chipButton(option.label + ' · ' + option.count, filter.topic === option.id, () => {
        filter.topic = option.id;
        drawChips(all);
        drawList();
        updateArtUi();
      })));
    }

    function problemCard(problem) {
      const href = '#/problems/' + encodeURIComponent(problem.id);
      return h('article', { class: 'card problem-card' },
        h('div', { class: 'problem-card__head' },
          h('span', { class: 'problem-card__topic' }, topicLabel(problemTopic(problem))),
          difficultyBadge(problem.difficulty),
        ),
        h('h3', { class: 'problem-card__title' }, h('a', { href }, localized(problem.title))),
        h('p', { class: 'problem-card__statement' }, localized(problem.statement)),
        h('div', { class: 'problem-card__foot' },
          h('span', { class: 'problem-card__variants' }, tf('similar_variants', { count: problemVariantsCount(problem) })),
          h('a', { class: 'button button--primary', href }, t('similar_solve')),
        ),
      );
    }

    function drawList() {
      const all = state.problemLibrary || [];
      const visible = all.filter((problem) => problemMatches(problem, filter));
      countSlot.textContent = tf('similar_count', { count: visible.length });
      if (!visible.length) {
        listSlot.replaceChildren(h('div', { class: 'card problem-empty' },
          h('p', null, t('similar_empty')),
          h('button', {
            class: 'button button--ghost',
            type: 'button',
            onClick: () => {
              filter.topic = 'all';
              filter.query = '';
              searchInput.value = '';
              drawChips(all);
              drawList();
              updateArtUi();
            },
          }, t('similar_all_topics')),
        ));
        return;
      }
      listSlot.replaceChildren(h('div', { class: 'problem-grid' }, visible.map(problemCard)));
    }

    ensureProblemLibrary().then(() => {
      if (!alive()) return;
      drawChips(state.problemLibrary);
      drawList();
    }).catch((error) => {
      if (!alive()) return;
      countSlot.textContent = '';
      chipsSlot.replaceChildren();
      listSlot.replaceChildren(errorCard(error, () => renderRoute()));
    });
  }

  async function renderProblemScreen(env, id) {
    document.title = 'LUMEN — ' + t('similar_title');
    let problem = null;
    try {
      const library = await ensureProblemLibrary();
      problem = library.find((item) => item.id === id) || null;
    } catch (error) {
      if (!env.alive()) return;
      env.view.replaceChildren(h('div', { class: 'screen' },
        h('header', { class: 'page-head' },
          h('a', { class: 'back-link', href: '#/problems' }, icon('arrowLeft'), t('similar_back')),
          h('h2', { class: 'page-title' }, t('similar_title')),
        ),
        errorCard(error, () => renderRoute()),
      ));
      return;
    }
    if (!env.alive()) return;
    if (!problem) {
      env.view.replaceChildren(h('div', { class: 'screen' },
        h('header', { class: 'page-head' },
          h('a', { class: 'back-link', href: '#/problems' }, icon('arrowLeft'), t('similar_back')),
          h('h2', { class: 'page-title' }, t('similar_title')),
        ),
        h('div', { class: 'card problem-empty' },
          h('p', null, t('not_found_text')),
          h('a', { class: 'button button--primary', href: '#/problems' }, t('similar_back')),
        ),
      ));
      return;
    }

    updateArtUi();
    let params = initialParams(problem);
    let noticeSlot = null;
    let paramRows = [];
    let controller = null;

    function setNotice(kind, text) {
      if (!noticeSlot) return;
      noticeSlot.className = 'problem-notice' + (kind ? ' problem-notice--' + kind : '');
      noticeSlot.textContent = text || '';
    }

    function syncProblemPanel() {
      paramRows.forEach((row) => {
        let index = row.values.indexOf(params[row.parameter.symbol]);
        if (index < 0) index = 0;
        row.valueNode.textContent = prettySymbol(row.parameter.symbol) + ' = ' + params[row.parameter.symbol];
        row.minus.disabled = index <= 0;
        row.plus.disabled = index >= row.values.length - 1;
      });
    }

    function stepParam(symbol, delta) {
      const parameter = (problem.parameters || []).find((item) => item.symbol === symbol);
      if (!parameter) return;
      const values = paramValues(parameter);
      let index = values.indexOf(params[symbol]);
      if (index < 0) index = 0;
      const next = Math.max(0, Math.min(values.length - 1, index + delta));
      if (next === index) return;
      params = Object.assign({}, params, { [symbol]: values[next] });
      syncProblemPanel();
      if (controller) controller.refresh(solutionSource(false));
      else openSolution();
    }

    function openAsCustom() {
      state.customDraft = customDraftFromProblem(problem, params);
      window.location.hash = '#/custom';
    }

    function saveToMine() {
      try {
        const model = modelWithParams(problem, params);
        const suffix = (problem.parameters || []).map((parameter) => parameter.symbol + '=' + params[parameter.symbol]).join(',');
        model.problem_id = problem.id + '~' + (suffix || 'base');
        const items = loadCustomProblems();
        const existing = items.findIndex((item) => item.model && item.model.problem_id === model.problem_id);
        const entry = {
          title: localized(problem.title) + (suffix ? ' (' + suffix + ')' : ''),
          topic: model.topic || problemTopic(problem),
          model,
          savedAt: Date.now(),
        };
        if (existing >= 0) items[existing] = entry;
        else items.push(entry);
        saveCustomProblems(items);
        const stored = loadCustomProblems().some((item) => item.model && item.model.problem_id === model.problem_id);
        if (stored) setNotice('ok', t('similar_saved'));
        else setNotice('error', t('similar_save_error'));
      } catch (error) {
        setNotice('error', (error && error.message) || t('similar_save_error'));
      }
    }

    function buildProblemPanel() {
      const parameters = problem.parameters || [];
      const chunks = [];
      paramRows = [];
      if (parameters.length) {
        const rows = parameters.map((parameter) => {
          const values = paramValues(parameter);
          let index = values.indexOf(params[parameter.symbol]);
          if (index < 0) index = 0;
          const label = prettySymbols(localized(parameter.label) || '') || prettySymbol(parameter.symbol);
          const valueNode = h('span', { class: 'param-value' }, prettySymbol(parameter.symbol) + ' = ' + params[parameter.symbol]);
          const minus = h('button', {
            class: 'param-btn',
            type: 'button',
            'aria-label': t('similar_decrease') + ': ' + label,
            disabled: index <= 0,
            onClick: () => stepParam(parameter.symbol, -1),
          }, '−');
          const plus = h('button', {
            class: 'param-btn',
            type: 'button',
            'aria-label': t('similar_increase') + ': ' + label,
            disabled: index >= values.length - 1,
            onClick: () => stepParam(parameter.symbol, 1),
          }, '+');
          paramRows.push({ parameter, values, valueNode, minus, plus });
          return h('div', { class: 'param-row' },
            h('span', { class: 'param-label' }, label),
            h('div', { class: 'param-control' },
              minus,
              valueNode,
              plus,
            ),
          );
        });
        chunks.push(h('section', { class: 'card problem-panel' },
          h('h3', { class: 'section-title-sm' }, t('similar_params_title')),
          h('p', { class: 'muted' }, t('similar_params_lead')),
          h('div', { class: 'param-list' }, rows),
        ));
      }
      chunks.push(h('div', { class: 'problem-actions' },
        h('button', { class: 'button button--ghost', type: 'button', onClick: openAsCustom }, t('similar_open_custom')),
        h('button', { class: 'button button--ghost', type: 'button', onClick: saveToMine }, t('similar_save_custom')),
      ));
      noticeSlot = h('p', { class: 'problem-notice', role: 'status' });
      chunks.push(noticeSlot);
      return h('div', { class: 'problem-controls' }, chunks);
    }

    function solutionSource(withChrome) {
      const model = modelWithParams(problem, params);
      const source = {
        problemId: problem.id,
        params: Object.assign({}, params),
        title: localized(problem.title),
        topic: problemTopic(problem),
        statement: statementFromModel(model),
        backHref: '#/problems',
        backLabel: t('similar_back'),
      };
      if (withChrome) {
        source.topNode = modeTabs('similar');
        source.middleNode = buildProblemPanel();
      }
      return source;
    }

    function openSolution() {
      controller = null;
      const source = solutionSource(true);
      source.onController = (instance) => { controller = instance; };
      renderSolutionView({ view: env.view, alive: env.alive }, source);
    }

    openSolution();
  }

  /* Geometry scenes: #/scenes and #/scene/:id */

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgNode(tag, attrs, ...children) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (value === null || value === undefined || value === false) return;
      node.setAttribute(key, String(value));
    });
    children.forEach((child) => {
      (Array.isArray(child) ? child : [child]).forEach((item) => {
        if (item === null || item === undefined || item === false) return;
        node.append(item);
      });
    });
    return node;
  }

  function sceneGroups() {
    const scenes = state.boot && state.boot.scenes;
    return scenes && Array.isArray(scenes.topics) ? scenes.topics : [];
  }

  function findScene(id) {
    for (const group of sceneGroups()) {
      for (const scene of group.scenes || []) {
        if (scene.scene_id === id) return { scene, group };
      }
    }
    return null;
  }

  function sceneSubjectLabel(subject) {
    return subject === 'stereometry' ? t('scenes_subject_stereometry') : t('scenes_subject_planimetry');
  }

  function sceneNumber(value) {
    const raw = String(value === null || value === undefined ? '' : value).replace(',', '.').trim();
    if (!raw) return null;
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  }

  function sceneGivenValues(findable) {
    const given = (findable && findable.given) || {};
    const result = {};
    Object.keys(given).forEach((symbol) => { result[symbol] = String(given[symbol]); });
    return result;
  }

  function sceneMeasureState(scene, findable, givenValues, solvedValues) {
    return (scene.measures || []).map((measure) => {
      const symbol = measure.symbol;
      let value = null;
      let kind = 'other';
      if (symbol === findable.symbol) {
        const solved = solvedValues ? solvedValues[symbol] : undefined;
        if (solved !== undefined && solved !== null) {
          value = formatValue(solved);
          kind = 'solved';
        } else {
          value = t('scenes_value_unknown');
          kind = 'find';
        }
      } else if (givenValues && givenValues[symbol] !== undefined && givenValues[symbol] !== null && givenValues[symbol] !== '') {
        value = String(givenValues[symbol]);
        kind = 'given';
      }
      return { measure, symbol, value, kind };
    });
  }

  function sceneArcPath(shape) {
    const cx = Number(shape.cx) || 0;
    const cy = Number(shape.cy) || 0;
    const rx = shape.rx !== undefined && shape.rx !== null ? Number(shape.rx) : Number(shape.r) || 0;
    const ry = shape.ry !== undefined && shape.ry !== null ? Number(shape.ry) : Number(shape.r) || 0;
    const start = Number(shape.start) || 0;
    let end = Number(shape.end);
    if (!Number.isFinite(end)) end = start + 360;
    while (end <= start) end += 360;
    const span = Math.min(end - start, 360);
    const rad = Math.PI / 180;
    if (span >= 359.999) {
      const left = cx - rx;
      const right = cx + rx;
      return 'M ' + right + ' ' + cy
        + ' A ' + rx + ' ' + ry + ' 0 1 1 ' + left + ' ' + cy
        + ' A ' + rx + ' ' + ry + ' 0 1 1 ' + right + ' ' + cy;
    }
    const sx = cx + rx * Math.cos(start * rad);
    const sy = cy + ry * Math.sin(start * rad);
    const ex = cx + rx * Math.cos((start + span) * rad);
    const ey = cy + ry * Math.sin((start + span) * rad);
    const large = span > 180 ? 1 : 0;
    return 'M ' + sx + ' ' + sy + ' A ' + rx + ' ' + ry + ' 0 ' + large + ' 1 ' + ex + ' ' + ey;
  }

  function sceneArrow(svg, cls, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (!len) return;
    const ux = dx / len;
    const uy = dy / len;
    const head = Math.min(10, len / 2);
    const half = head * 0.4;
    svg.append(svgNode('line', {
      class: cls,
      x1: a.x + ux * (head - 1),
      y1: a.y + uy * (head - 1),
      x2: b.x - ux * (head - 1),
      y2: b.y - uy * (head - 1),
    }));
    const tri = (px, py, dir) => {
      const bx = px + dir * ux * head;
      const by = py + dir * uy * head;
      const nx = -uy * half;
      const ny = ux * half;
      return 'M ' + px + ' ' + py + ' L ' + (bx + nx) + ' ' + (by + ny) + ' L ' + (bx - nx) + ' ' + (by - ny) + ' Z';
    };
    svg.append(svgNode('path', { class: cls + ' scene-arrow-head', d: tri(a.x, a.y, 1) }));
    svg.append(svgNode('path', { class: cls + ' scene-arrow-head', d: tri(b.x, b.y, -1) }));
  }

  function sceneRightAnglePath(shape) {
    const [vertex, sideA, sideB] = shape.points || [];
    if (!vertex || !sideA || !sideB) return '';
    const ax = sideA.x - vertex.x;
    const ay = sideA.y - vertex.y;
    const bx = sideB.x - vertex.x;
    const by = sideB.y - vertex.y;
    const al = Math.hypot(ax, ay) || 1;
    const bl = Math.hypot(bx, by) || 1;
    const s = Number(shape.size) || 14;
    const ux = (ax / al) * s;
    const uy = (ay / al) * s;
    const wx = (bx / bl) * s;
    const wy = (by / bl) * s;
    return 'M ' + (vertex.x + ux) + ' ' + (vertex.y + uy)
      + ' L ' + (vertex.x + ux + wx) + ' ' + (vertex.y + uy + wy)
      + ' L ' + (vertex.x + wx) + ' ' + (vertex.y + wy);
  }

  function renderSceneSvg(scene, findable, givenValues, solvedValues) {
    const view = scene.view || { width: 420, height: 300 };
    const svg = svgNode('svg', {
      class: 'scene-svg',
      viewBox: '0 0 ' + view.width + ' ' + view.height,
      role: 'img',
      'aria-label': tf('scenes_aria', { title: localized(scene.title) }),
    });
    (scene.shapes || []).forEach((shape) => {
      const kind = String(shape.kind || '').toLowerCase();
      let cls = 'scene-shape scene-shape--' + kind + (shape.dashed ? ' scene-shape--aux' : '');
      if (shape.fill === 'none') cls += ' scene-shape--open';
      else if (shape.fill === 'soft') cls += ' scene-shape--soft';
      if (shape.thin) cls += ' scene-shape--thin';
      const points = shape.points || [];
      if (shape.kind === 'circle') {
        svg.append(svgNode('circle', { class: cls, cx: shape.cx, cy: shape.cy, r: shape.r }));
      } else if (shape.kind === 'ellipse') {
        svg.append(svgNode('ellipse', {
          class: cls,
          cx: shape.cx,
          cy: shape.cy,
          rx: shape.rx !== undefined && shape.rx !== null ? shape.rx : shape.r,
          ry: shape.ry !== undefined && shape.ry !== null ? shape.ry : shape.r,
        }));
      } else if (shape.kind === 'arc') {
        svg.append(svgNode('path', { class: cls, d: sceneArcPath(shape) }));
      } else if (shape.kind === 'segment' && points.length >= 2) {
        svg.append(svgNode('line', { class: cls, x1: points[0].x, y1: points[0].y, x2: points[1].x, y2: points[1].y }));
      } else if (shape.kind === 'arrow' && points.length >= 2) {
        sceneArrow(svg, cls, points[0], points[1]);
      } else if (shape.kind === 'rightAngle' && points.length >= 3) {
        svg.append(svgNode('path', { class: cls, d: sceneRightAnglePath(shape) }));
      } else if (shape.kind === 'dot' && points.length) {
        points.forEach((point) => {
          svg.append(svgNode('circle', {
            class: 'scene-dot' + (shape.dashed ? ' scene-shape--aux' : ''),
            cx: point.x,
            cy: point.y,
            r: Number(shape.size) || 3.2,
          }));
        });
      } else if (shape.kind === 'polygon' && points.length >= 2) {
        svg.append(svgNode('polygon', {
          class: cls,
          points: points.map((point) => point.x + ',' + point.y).join(' '),
        }));
      }
    });
    (scene.labels || []).forEach((label) => {
      svg.append(svgNode('text', {
        class: 'scene-label',
        x: label.at ? label.at.x : 0,
        y: label.at ? label.at.y : 0,
        'text-anchor': label.anchor || 'middle',
        'font-size': label.size || 16,
      }, label.text));
    });
    sceneMeasureState(scene, findable, givenValues, solvedValues).forEach((entry) => {
      const at = entry.measure.at;
      if (!at || entry.value === null) return;
      svg.append(svgNode('text', {
        class: 'scene-value scene-value--' + entry.kind,
        x: at.x,
        y: at.y,
        'text-anchor': 'middle',
      }, prettySymbol(entry.symbol) + ' = ' + entry.value));
    });
    return svg;
  }

  function renderScenesScreen({ view }) {
    document.title = 'LUMEN — ' + t('scenes_title');
    const cards = [];
    sceneGroups().forEach((group) => {
      (group.scenes || []).forEach((scene) => {
        const findables = scene.findable || [];
        const first = findables[0] || { symbol: '', given: {} };
        cards.push(h('a', { class: 'card scene-card', href: '#/scene/' + encodeURIComponent(scene.scene_id) },
          h('div', { class: 'scene-card__thumb', 'aria-hidden': 'true' },
            renderSceneSvg(scene, first, sceneGivenValues(first), null)),
          h('div', { class: 'scene-card__body' },
            h('span', { class: 'scene-badge' }, sceneSubjectLabel(scene.subject)),
            h('h3', { class: 'scene-card__title' }, localized(scene.title)),
            h('p', { class: 'scene-card__desc' }, mathText(localized(scene.description))),
            h('span', { class: 'muted scene-card__count' }, tf('scenes_count', { count: findables.length })),
          ),
        ));
      });
    });
    view.replaceChildren(h('div', { class: 'screen scenes-screen' },
      h('header', { class: 'page-head' },
        h('p', { class: 'eyebrow' }, t('scenes_eyebrow')),
        h('h2', { class: 'page-title' }, t('scenes_title')),
        h('p', { class: 'page-lead' }, t('scenes_lead')),
        helpHowLink('scenes'),
      ),
      modeTabs('scenes'),
      cards.length
        ? h('div', { class: 'scene-grid' }, cards)
        : h('div', { class: 'card problem-empty' }, h('p', null, t('scenes_empty'))),
    ));
  }

  function renderSceneScreen(env, id) {
    document.title = 'LUMEN — ' + t('scenes_title');
    const found = findScene(id);
    if (!found || !(found.scene.findable || []).length) {
      env.view.replaceChildren(h('div', { class: 'screen scenes-screen' },
        h('header', { class: 'page-head' },
          h('a', { class: 'back-link', href: '#/scenes' }, icon('arrowLeft'), t('scenes_back')),
          h('h2', { class: 'page-title' }, t('scenes_title')),
        ),
        h('div', { class: 'card problem-empty' },
          h('p', null, t(found ? 'scenes_empty' : 'scenes_not_found')),
          h('a', { class: 'button button--primary', href: '#/scenes' }, t('scenes_back')),
        ),
      ));
      return;
    }
    const scene = found.scene;
    const findables = scene.findable;
    const drafts = new Map();
    let activeId = findables[0].id;
    let solvedValues = null;
    let svgSlotRef = null;
    let errorSlotRef = null;

    function activeFindable() {
      return findables.find((item) => item.id === activeId) || findables[0];
    }

    function currentInputs(findable) {
      if (!drafts.has(findable.id)) drafts.set(findable.id, sceneGivenValues(findable));
      return drafts.get(findable.id);
    }

    function refreshFigure(findable, inputs) {
      if (!svgSlotRef) return;
      svgSlotRef.replaceChildren(renderSceneSvg(scene, findable, inputs, solvedValues));
    }

    function buildPanel(findable, inputs) {
      const svgSlot = h('div', { class: 'scene-figure' },
        renderSceneSvg(scene, findable, inputs, solvedValues));
      const errorSlot = h('p', { class: 'scene-error', role: 'alert' });
      svgSlotRef = svgSlot;
      errorSlotRef = errorSlot;
      const fields = Object.keys(findable.given || {}).map((symbol) => {
        const inputId = 'scene-given-' + findable.id + '-' + symbol;
        const input = h('input', {
          class: 'scene-input',
          type: 'number',
          step: 'any',
          min: '0',
          id: inputId,
          value: inputs[symbol],
          onInput: (event) => {
            inputs[symbol] = event.target.value;
            refreshFigure(findable, inputs);
          },
          onChange: () => openSolution(),
        });
        return h('div', { class: 'input-field scene-given__field' },
          h('label', { for: inputId }, symbol),
          input,
        );
      });
      const chips = findables.map((item) => chipButton(localized(item.label), item.id === findable.id, () => {
        if (item.id === activeId) return;
        activeId = item.id;
        solvedValues = null;
        openSolution();
      }));
      return h('section', { class: 'card scene-panel' },
        svgSlot,
        h('div', { class: 'scene-panel__side' },
          h('h3', { class: 'section-title-sm' }, t('scenes_target_label')),
          h('div', { class: 'chip-row scene-targets', role: 'group' }, chips),
          h('h3', { class: 'section-title-sm' }, t('scenes_given')),
          h('div', { class: 'scene-given' }, fields),
          h('p', { class: 'muted scene-hint' }, t('scenes_given_hint')),
          errorSlot,
          h('button', {
            class: 'button button--primary scene-solve',
            type: 'button',
            onClick: () => openSolution(),
          }, icon('spark'), t('scenes_solve')),
        ),
      );
    }

    function openSolution() {
      const findable = activeFindable();
      const inputs = currentInputs(findable);
      const numeric = {};
      let error = '';
      Object.keys(inputs).forEach((symbol) => {
        if (error) return;
        const value = sceneNumber(inputs[symbol]);
        if (value === null || value <= 0) {
          error = tf('scenes_value_error', { symbol });
        } else {
          numeric[symbol] = value;
        }
      });
      if (error) {
        if (errorSlotRef) errorSlotRef.textContent = error;
        return;
      }
      solvedValues = null;
      const source = {
        scene: {
          sceneId: scene.scene_id,
          findableId: findable.id,
          given: numeric,
          equations: findable.equations || [],
        },
        title: localized(scene.title),
        topic: found.group.topic || scene.topic,
        statement: {
          knowns: Object.keys(numeric).map((symbol) => ({ symbol, value: numeric[symbol] })),
          equations: (findable.equations || []).slice(),
          requested_outputs: [findable.symbol],
          unknowns: [{ symbol: findable.symbol }],
        },
        backHref: '#/scenes',
        backLabel: t('scenes_back'),
        topNode: modeTabs('scenes'),
        middleNode: buildPanel(findable, inputs),
        onSolved: (solve) => {
          const solution = ((solve.candidate || {}).solutions || [])[0];
          solvedValues = solution && solution.values ? solution.values : null;
          refreshFigure(activeFindable(), currentInputs(activeFindable()));
        },
      };
      renderSolutionView({ view: env.view, alive: env.alive }, source);
    }

    openSolution();
  }

  function renderCustomScreen({ view, alive }) {
    const boot = state.boot;
    document.title = 'LUMEN — ' + t('custom_title');
    const mathTopics = boot.topics.filter((topic) => topic.input_schema);

    const draft = state.customDraft || state.customFormDraft;
    if (state.customDraft) state.customDraft = null;
    const draftTopic = draft && mathTopics.some((topic) => topic.id === draft.topic) ? draft.topic : null;
    const form = {
      title: draft ? (draft.title || '') : '',
      topic: draftTopic || (state.custom && state.custom.topic) || (mathTopics[0] ? mathTopics[0].id : 'algebra'),
      knowns: draft && draft.knowns && draft.knowns.length ? draft.knowns : [{ symbol: '', value: '', unit: '' }],
      find: draft ? (draft.find || '') : '',
      equations: draft ? (draft.equations || '') : '',
      inequalities: draft ? (draft.inequalities || '') : '',
    };

    let draftId = null;
    let showAllErrors = false;
    let notice = null;
    let busy = null;
    let keypadOpen = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches;
    let activeInput = null;
    let knownInputs = [];

    const titleInput = h('input', {
      type: 'text',
      id: 'custom-title',
      autocomplete: 'off',
      placeholder: t('custom_title_placeholder'),
      value: form.title,
      onInput: (event) => {
        form.title = event.target.value;
        onChange();
      },
    });

    const topicSelect = h('select', {
      id: 'custom-topic',
      class: 'lang-select',
      onChange: (event) => {
        form.topic = event.target.value;
        state.custom = Object.assign({}, state.custom || { model: null, title: '' }, { topic: form.topic });
        updateArtUi();
        helpLink.setAttribute('href', '#/help/' + encodeURIComponent(customHelpSection()));
        drawTopicInfo();
        refreshDatalist();
        drawKnowns();
        onChange();
      },
    }, mathTopics.map((topic) => h('option', { value: topic.id, selected: topic.id === form.topic }, topic.label[state.lang])));

    const symbolDatalist = h('datalist', { id: 'custom-symbols' });
    const givenRows = h('div', { class: 'custom-given__rows' });
    const presetsSlot = h('div', { class: 'chip-row' });
    const findChipsSlot = h('div', { class: 'chip-row custom-find-chips' });

    const findInput = h('input', {
      type: 'text',
      id: 'custom-find',
      autocomplete: 'off',
      placeholder: t('custom_find_placeholder'),
      value: form.find,
      onInput: (event) => {
        form.find = event.target.value;
        onChange();
      },
    });

    const equationsInput = h('textarea', {
      id: 'custom-equations',
      rows: '3',
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: t('custom_equations_placeholder'),
      onInput: (event) => {
        form.equations = event.target.value;
        onChange();
      },
    });

    const inequalitiesInput = h('textarea', {
      id: 'custom-inequalities',
      rows: '2',
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: t('custom_inequalities_placeholder'),
      onInput: (event) => {
        form.inequalities = event.target.value;
        onChange();
      },
    });
    equationsInput.addEventListener('focus', () => { activeInput = equationsInput; });
    inequalitiesInput.addEventListener('focus', () => { activeInput = inequalitiesInput; });

    const equationsTypeset = h('div', { class: 'custom-typeset', 'aria-live': 'polite' });
    const inequalitiesTypeset = h('div', { class: 'custom-typeset', 'aria-live': 'polite' });
    const equationsError = h('div', { class: 'custom-error', role: 'alert' });
    const inequalitiesError = h('div', { class: 'custom-error', role: 'alert' });
    const findError = h('div', { class: 'custom-error', role: 'alert' });
    const keypadSlot = h('div', { class: 'custom-keypad-slot' });
    const statusSlot = h('div', { class: 'custom-status', 'aria-live': 'polite' });
    const topicInfoSlot = h('div');
    const previewSlot = h('div', { class: 'custom-preview-slot' });
    const savedSlot = h('div');

    const keypadToggle = h('button', {
      class: 'button button--quiet',
      type: 'button',
      'aria-expanded': 'false',
      onClick: () => {
        keypadOpen = !keypadOpen;
        drawKeypad();
      },
    });

    const solveButton = h('button', {
      class: 'button button--primary',
      type: 'button',
      onClick: () => submitCustom(false),
    });
    const checkButton = h('button', {
      class: 'button button--ghost',
      type: 'button',
      onClick: () => submitCustom(true),
    });

    function currentTopic() {
      return mathTopics.find((topic) => topic.id === form.topic) || mathTopics[0];
    }

    function errorBlock(error) {
      const line = error.lineText || '';
      const caret = error.position && line
        ? line + '\n' + ' '.repeat(Math.max(0, error.position - 1)) + '^'
        : '';
      const text = error.lineNo && error.lineNo > 1
        ? tf('custom_error_line', { line: error.lineNo, message: error.message })
        : error.message;
      return h('div', { class: 'custom-error__item' },
        h('span', { class: 'custom-error__msg' }, text),
        caret ? h('code', { class: 'custom-error__caret', 'aria-hidden': 'true' }, caret) : null,
      );
    }

    function drawFieldErrors() {
      const parsed = validateCustomForm(form);
      const showKnowns = showAllErrors;
      knownInputs.forEach((entry, index) => {
        if (!showKnowns) {
          entry.errorSlot.replaceChildren();
          return;
        }
        const errors = parsed.errors.filter((error) => error.field === 'knowns' && error.row === index);
        entry.errorSlot.replaceChildren(...errors.map(errorBlock));
      });
      const eqErrors = parsed.errors.filter((error) => error.field === 'equations');
      const iqErrors = parsed.errors.filter((error) => error.field === 'inequalities');
      const findErrors = parsed.errors.filter((error) => error.field === 'find');
      equationsError.replaceChildren(...((showAllErrors || form.equations.trim()) ? eqErrors : []).map(errorBlock));
      inequalitiesError.replaceChildren(...((showAllErrors || form.inequalities.trim()) ? iqErrors : []).map(errorBlock));
      findError.replaceChildren(...(showAllErrors ? findErrors : []).map(errorBlock));
    }

    function typesetBlock(raw, expect) {
      const nodes = [];
      splitFormulaLines(raw).forEach((item) => {
        const parsed = parseMathFormula(item.text, expect);
        if (parsed.error || !parsed.ast) return;
        nodes.push(h('div', { class: 'custom-typeset__line' }, mathFormula(item.text, 'lg') || item.text));
      });
      if (!nodes.length) return [];
      return [h('span', { class: 'custom-typeset__label' }, t('custom_typeset_label')), ...nodes];
    }

    function drawTypeset() {
      equationsTypeset.replaceChildren(...typesetBlock(form.equations, 'eq'));
      inequalitiesTypeset.replaceChildren(...typesetBlock(form.inequalities, 'ineq'));
    }

    function drawSymbolChips() {
      const topic = currentTopic();
      const quantities = topic && topic.input_schema.quantities ? topic.input_schema.quantities : [];
      const selected = new Set(splitSymbolList(form.find));
      findChipsSlot.replaceChildren(...quantities.map((quantity) => {
        const button = chipButton(prettySymbol(quantity.symbol), selected.has(quantity.symbol), () => {
          const list = splitSymbolList(form.find);
          const at = list.indexOf(quantity.symbol);
          if (at >= 0) list.splice(at, 1); else list.push(quantity.symbol);
          form.find = list.join(', ');
          findInput.value = form.find;
          onChange();
        });
        if (quantity.description) button.title = prettySymbols(quantity.description);
        return button;
      }));
    }

    function drawPreview() {
      renderCustomPreview(previewSlot, form, form.topic);
    }

    function drawButtons() {
      const solving = busy === 'solve';
      const checking = busy === 'check';
      solveButton.disabled = !!busy;
      checkButton.disabled = !!busy;
      solveButton.replaceChildren(icon('check'), solving ? t('custom_solving') : t('custom_solve'));
      checkButton.replaceChildren(checking ? t('custom_checking') : t('custom_check'));
    }

    function drawStatus() {
      const parsed = validateCustomForm(form);
      const parts = [];
      if (busy) {
        parts.push(h('p', { class: 'feedback feedback--info', role: 'status' }, busy === 'check' ? t('custom_checking') : t('custom_solving')));
      } else if (notice) {
        if (notice.kind === 'ok') {
          parts.push(h('div', { class: 'feedback feedback--ok', role: 'status' },
            h('strong', null, notice.text || ''),
            ...(notice.items || []).map((item) => h('span', { class: 'form-note' }, item)),
          ));
        } else if (notice.kind === 'error') {
          parts.push(h('div', { class: 'feedback feedback--danger', role: 'alert' },
            notice.title ? h('strong', null, notice.title) : null,
            notice.text ? h('span', null, notice.text) : null,
            ...(notice.items && notice.items.length
              ? [h('ul', { class: 'custom-status__list' }, notice.items.map((item) => h('li', null, item)))]
              : []),
          ));
        } else {
          parts.push(h('p', { class: 'feedback feedback--info', role: 'status' }, notice.text));
        }
      } else if (showAllErrors && parsed.errors.length) {
        parts.push(h('div', { class: 'feedback feedback--danger', role: 'alert' },
          h('strong', null, tf('custom_check_err_title', { count: parsed.errors.length })),
          h('ul', { class: 'custom-status__list' }, parsed.errors.map((error) => h('li', null, error.message))),
        ));
      } else if (!parsed.errors.length) {
        parts.push(h('p', { class: 'feedback feedback--ok custom-status__ready' }, icon('check'), t('custom_ready')));
      }
      statusSlot.replaceChildren(...parts);
      drawButtons();
    }

    function onChange() {
      notice = null;
      showAllErrors = false;
      state.customFormDraft = {
        title: form.title,
        topic: form.topic,
        knowns: form.knowns.map((known) => ({ symbol: known.symbol, value: known.value, unit: known.unit || '' })),
        find: form.find,
        equations: form.equations,
        inequalities: form.inequalities,
      };
      drawPreview();
      drawFieldErrors();
      drawStatus();
      drawTypeset();
      drawSymbolChips();
    }

    function addKnownRow(known) {
      if (!form.knowns.includes(known)) form.knowns.push(known);
      const topic = currentTopic();
      const withUnits = !!(topic && topic.input_schema.supports_units);
      const row = h('div', { class: 'custom-given__row' + (withUnits ? ' custom-given__row--units' : '') });
      const errorSlot = h('div', { class: 'custom-error', role: 'alert' });
      const symbolInput = h('input', {
        type: 'text',
        inputmode: 'text',
        autocomplete: 'off',
        list: 'custom-symbols',
        placeholder: 'a',
        value: known.symbol,
        onInput: (event) => {
          known.symbol = event.target.value;
          onChange();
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
          onChange();
        },
      });
      valueInput.setAttribute('aria-label', t('custom_value'));
      const unitInput = h('input', {
        type: 'text',
        autocomplete: 'off',
        placeholder: t('custom_unit_placeholder'),
        value: known.unit,
        onInput: (event) => {
          known.unit = event.target.value;
          onChange();
        },
      });
      unitInput.setAttribute('aria-label', t('custom_unit'));
      const removeButton = h('button', {
        class: 'button button--quiet custom-given__remove',
        type: 'button',
        title: t('custom_remove'),
        'aria-label': t('custom_remove'),
        onClick: () => {
          form.knowns = form.knowns.filter((item) => item !== known);
          drawKnowns();
          onChange();
        },
      }, icon('close'));
      row.append(symbolInput, valueInput);
      if (withUnits) row.append(unitInput);
      row.append(removeButton);
      givenRows.append(h('div', { class: 'custom-given__item' }, row, errorSlot));
      knownInputs.push({ symbolInput, valueInput, errorSlot });
    }

    function drawKnowns() {
      knownInputs = [];
      givenRows.replaceChildren();
      if (!form.knowns.length) {
        givenRows.append(h('p', { class: 'muted' }, t('custom_knowns_empty')));
        return;
      }
      form.knowns.forEach((known) => addKnownRow(known));
    }

    function addEmptyRow() {
      form.knowns.push({ symbol: '', value: '', unit: '' });
      drawKnowns();
      onChange();
      const last = knownInputs[knownInputs.length - 1];
      if (last) last.symbolInput.focus();
    }

    function drawTopicInfo() {
      const topic = currentTopic();
      if (!topic) {
        topicInfoSlot.replaceChildren();
        return;
      }
      const schema = topic.input_schema;
      const quantities = schema.quantities.map((quantity) =>
        h('li', { class: 'known-chip', title: quantity.description ? prettySymbols(quantity.description) : '' },
          prettySymbol(quantity.symbol) + (quantity.description ? ' — ' + prettySymbols(quantity.description) : '')));
      const rules = schema.rules.map((rule) => {
        const text = rule.expression || rule.id;
        return h('li', { class: 'rule-chip custom-rule' },
          h('span', { class: 'custom-rule__name' }, rule.name || rule.title || rule.id),
          h('span', { class: 'custom-rule__expr' }, mathFormula(text) || text),
        );
      });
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

    function drawKeypad() {
      keypadToggle.setAttribute('aria-expanded', keypadOpen ? 'true' : 'false');
      keypadToggle.replaceChildren(icon('spark'), keypadOpen ? t('custom_keypad_hide') : t('custom_keypad_show'));
      if (!keypadOpen) {
        keypadSlot.replaceChildren();
        return;
      }
      if (!activeInput) activeInput = equationsInput;
      keypadSlot.replaceChildren(mathKeypad(
        (token, back) => insertAtCursor(activeInput || equationsInput, token, back),
        () => backspaceAtCursor(activeInput || equationsInput),
        (id) => applyTemplate(id),
        () => {
          keypadOpen = false;
          drawKeypad();
        },
      ));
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

    const drawPresets = () => presetsSlot.replaceChildren(...presetButtons());
    const refreshDatalist = () => {
      const topic = currentTopic();
      symbolDatalist.replaceChildren((topic ? topic.input_schema.quantities : []).map((quantity) =>
        h('option', { value: quantity.symbol }, quantity.description ? prettySymbols(quantity.description) : '')));
      drawPresets();
    };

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
      drawKnowns();
      form.equations = (example.statement.equations || []).join('\n');
      equationsInput.value = form.equations;
      form.inequalities = (example.statement.inequalities || []).join('\n');
      inequalitiesInput.value = form.inequalities;
      draftId = null;
      onChange();
    }

    function applyTemplate(id) {
      const template = CUSTOM_TEMPLATES[id];
      if (!template) return;
      form.find = template.find;
      findInput.value = form.find;
      form.equations = template.equations;
      equationsInput.value = form.equations;
      form.inequalities = template.inequalities;
      inequalitiesInput.value = form.inequalities;
      form.knowns = template.knowns.length
        ? template.knowns.map((known) => ({ symbol: known.symbol, value: known.value, unit: known.unit || '' }))
        : [{ symbol: '', value: '', unit: '' }];
      draftId = null;
      drawKnowns();
      onChange();
    }

    async function submitCustom(checkOnly) {
      if (busy) return;
      const topic = currentTopic();
      const parsed = validateCustomForm(form);
      if (parsed.errors.length) {
        showAllErrors = true;
        notice = null;
        drawFieldErrors();
        drawStatus();
        return;
      }
      if (!parsed.unknowns.length) {
        showAllErrors = true;
        findError.replaceChildren(errorBlock({ message: customIssueText('unknowns'), lineText: '', position: 0 }));
        drawStatus();
        return;
      }
      if (!topic) return;
      const model = buildCustomModel(form, form.title, topic.id, draftId || undefined);
      if (checkOnly) {
        busy = 'check';
        notice = null;
        drawStatus();
        try {
          const result = await api('/api/model/check', { model });
          if (!alive()) return;
          const issues = (result.issues || []).map((issue) => issue.message || String(issue));
          const warnings = (result.warnings || []).map((warning) => String(warning)).concat(parsed.warnings);
          notice = issues.length
            ? { kind: 'error', title: t('custom_check_issues'), items: issues }
            : { kind: 'ok', text: t('custom_check_ok'), items: warnings };
        } catch (error) {
          if (!alive()) return;
          notice = { kind: 'error', text: (error && error.message) || t('error_network') };
        } finally {
          busy = null;
          if (alive()) drawStatus();
        }
        return;
      }
      draftId = model.problem_id;
      busy = 'solve';
      notice = null;
      drawStatus();
      state.custom = { model, title: customTitle(form.title), topic: form.topic };
      try {
        const items = loadCustomProblems();
        const existingIndex = items.findIndex((item) => item.model.problem_id === model.problem_id);
        const entry = { title: state.custom.title, topic: form.topic, model, savedAt: Date.now() };
        if (existingIndex >= 0) items[existingIndex] = entry; else items.push(entry);
        saveCustomProblems(items);
        state.customFormDraft = null;
        window.location.hash = '#/custom/' + encodeURIComponent(model.problem_id);
      } catch (error) {
        notice = { kind: 'error', text: (error && error.message) || t('error_network') };
      } finally {
        busy = null;
        if (alive()) drawStatus();
      }
    }

    drawKnowns();
    drawTopicInfo();
    refreshDatalist();
    drawKeypad();
    onChange();
    renderCustomSaved(savedSlot, (item) => {
      state.custom = { model: item.model, title: customTitle(item.title), topic: item.model.topic };
      window.location.hash = '#/custom/' + encodeURIComponent(item.model.problem_id);
    });

    const helpLink = helpHowLink(customHelpSection());
    view.replaceChildren(h('div', { class: 'screen custom-screen' },
      h('header', { class: 'page-head' },
        h('p', { class: 'eyebrow' }, t('custom_eyebrow')),
        h('h2', { class: 'page-title' }, t('custom_title')),
        h('p', { class: 'page-lead' }, t('custom_lead')),
        helpLink,
      ),
      modeTabs('formulas'),
      h('div', { class: 'custom-layout' },
        h('form', {
          class: 'custom-sheet',
          novalidate: true,
          onSubmit: (event) => {
            event.preventDefault();
            submitCustom(false);
          },
        },
          h('div', { class: 'custom-sheet__top' },
            h('div', { class: 'input-field' },
              h('label', { for: 'custom-topic' }, t('custom_topic')),
              topicSelect,
            ),
            h('div', { class: 'input-field' },
              h('label', { for: 'custom-title' }, t('custom_title_label')),
              titleInput,
            ),
          ),
          h('div', { class: 'custom-block custom-presets' },
            h('h3', { class: 'section-title-sm' }, t('custom_presets_title')),
            h('p', { class: 'muted' }, t('custom_presets_hint')),
            presetsSlot,
          ),
          h('fieldset', { class: 'custom-fieldset' },
            h('legend', null, t('custom_given')),
            h('p', { class: 'muted' }, t('custom_given_hint')),
            symbolDatalist,
            givenRows,
            h('button', {
              class: 'button button--quiet custom-add-row',
              type: 'button',
              onClick: () => addEmptyRow(),
            }, icon('plus'), t('custom_add_row')),
          ),
          h('div', { class: 'custom-block' },
            h('div', { class: 'custom-block__head' },
              h('label', { class: 'custom-block__title', for: 'custom-find' }, t('custom_find')),
            ),
            findInput,
            findChipsSlot,
            h('p', { class: 'muted' }, t('custom_find_hint')),
            findError,
          ),
          h('div', { class: 'custom-block' },
            h('div', { class: 'custom-block__head' },
              h('label', { class: 'custom-block__title', for: 'custom-equations' }, t('custom_equations')),
              keypadToggle,
            ),
            equationsInput,
            h('p', { class: 'muted' }, t('custom_equations_hint')),
            equationsTypeset,
            equationsError,
          ),
          h('div', { class: 'custom-block' },
            h('div', { class: 'custom-block__head' },
              h('label', { class: 'custom-block__title', for: 'custom-inequalities' }, t('custom_inequalities')),
            ),
            inequalitiesInput,
            h('p', { class: 'muted' }, t('custom_inequalities_hint')),
            inequalitiesTypeset,
            inequalitiesError,
          ),
          keypadSlot,
          statusSlot,
          h('div', { class: 'form-row custom-actions' }, solveButton, checkButton),
        ),
        h('aside', { class: 'custom-side' },
          previewSlot,
          topicInfoSlot,
          savedSlot,
        ),
      ),
    ));
    enhanceSelect(topicSelect);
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
        helpHowLink('train'),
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
        hint.title ? h('strong', null, mathText(hint.title)) : null,
        h('p', { class: 'hint__text' }, mathText(hint.text || '')),
        hint.formula ? h('pre', { class: 'formula formula--math' }, mathFormula(hint.formula) || hint.formula) : null,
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
      if (feedback.message) box.append(h('p', { class: 'feedback__message' }, mathText(feedback.message)));
      if (!accepted && feedback.mistake) {
        box.append(h('p', { class: 'feedback__mistake' }, h('strong', null, t('train_mistake') + ': '), mathText(feedback.mistake)));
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
          h('h2', { class: 'page-title' }, mathText(example.description)),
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
          h('p', { class: 'concept-card__def' }, mathText(localized(concept.definition))),
        ))));
    }

    function drawChips() {
      chips.replaceChildren(
        chipButton(t('concepts_all'), state.conceptsTopic === 'all', () => {
          state.conceptsTopic = 'all';
          drawChips();
          drawGrid();
          updateArtUi();
        }),
        ...topics.map((topic) => chipButton(
          topic.label[state.lang] + ' · ' + boot.concepts.filter((concept) => concept.topic === topic.id).length,
          state.conceptsTopic === topic.id,
          () => {
            state.conceptsTopic = topic.id;
            drawChips();
            drawGrid();
            updateArtUi();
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
        helpHowLink('concepts'),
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
        h('p', { class: 'concept-hero__definition' }, mathText(concept.definition || '')),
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
        h('ul', { class: 'example-list' }, concept.examples.map((example) => h('li', { class: 'formula formula--math' }, mathFormula(localized(example)) || localized(example)))),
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

  /* Help / user guide */

  function fetchHelpJson(url) {
    return fetch(url).then((response) => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    });
  }

  function mergeHelpValue(base, extra, lang) {
    if (typeof extra === 'string') {
      return base && typeof base === 'object' && !Array.isArray(base)
        ? Object.assign({}, base, { [lang]: extra })
        : base;
    }
    if (Array.isArray(extra)) {
      if (!Array.isArray(base)) return base;
      return base.map((item, index) => (index < extra.length ? mergeHelpValue(item, extra[index], lang) : item));
    }
    if (extra && typeof extra === 'object') {
      if (!base || typeof base !== 'object' || Array.isArray(base)) return base;
      const merged = Object.assign({}, base);
      Object.keys(extra).forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(merged, key)) {
          merged[key] = mergeHelpValue(merged[key], extra[key], lang);
        }
      });
      return merged;
    }
    return base;
  }

  function applyHelpTranslations(data, lang, translations) {
    if (!translations || !translations.sections) return data;
    const sections = helpSections(data);
    sections.forEach((section, index) => {
      const extra = translations.sections[section.id];
      if (extra) sections[index] = mergeHelpValue(section, extra, lang);
    });
    return data;
  }

  function loadHelp() {
    if (state.helpData) return Promise.resolve(state.helpData);
    if (!state.helpPromise) {
      state.helpPromise = Promise.all([
        fetchHelpJson('/help.json'),
        fetchHelpJson('/help.uk.json').catch(() => null),
        fetchHelpJson('/help.en.json').catch(() => null),
      ])
        .then(([data, uk, en]) => {
          applyHelpTranslations(data, 'uk', uk);
          applyHelpTranslations(data, 'en', en);
          state.helpData = data;
          return data;
        })
        .catch((error) => {
          state.helpPromise = null;
          throw error;
        });
    }
    return state.helpPromise;
  }

  function helpSections(data) {
    return data && Array.isArray(data.sections) ? data.sections : [];
  }

  const HELP_SECTION_ICONS = {
    basics: 'home',
    tasks: 'listChecks',
    train: 'penLine',
    concepts: 'book',
    scenes: 'compass',
    custom: 'squarePen',
    'custom-math': 'sigma',
    'custom-physics': 'atom',
    'custom-chemistry': 'flask',
  };

  function helpIcon(id) {
    return h('span', { class: 'help-icon' }, icon(HELP_SECTION_ICONS[id] || 'help'));
  }

  function helpHowLink(sectionId, label) {
    return h('a', { class: 'help-how', href: '#/help/' + encodeURIComponent(sectionId) },
      icon('help'), h('span', null, label || t('help_how_link')));
  }

  function helpBlockNode(block) {
    const parts = [];
    if (block.heading) parts.push(h('h3', { class: 'help-block__heading' }, mathText(localized(block.heading))));
    (block.paragraphs || []).forEach((text) => parts.push(h('p', { class: 'help-text' }, mathText(localized(text)))));
    if (block.steps && block.steps.length) {
      parts.push(h('ol', { class: 'help-steps' }, block.steps.map((step, index) => h('li', null,
        h('span', { class: 'help-steps__num', 'aria-hidden': 'true' }, String(index + 1)),
        h('span', { class: 'help-steps__text' }, mathText(localized(step)))))));
    }
    if (block.bullets && block.bullets.length) {
      parts.push(h('ul', { class: 'help-list' }, block.bullets.map((item) => h('li', null,
        h('span', { class: 'help-list__dot', 'aria-hidden': 'true' }),
        h('span', { class: 'help-list__text' }, mathText(localized(item)))))));
    }
    if (block.note) parts.push(h('aside', { class: 'help-note' }, icon('info'),
      h('div', { class: 'help-note__text' }, mathText(localized(block.note)))));
    return h('section', { class: 'help-block' }, ...parts);
  }

  function helpMatches(section, query) {
    if (!query) return true;
    const hay = [localized(section.title), localized(section.summary), localized(section.lead)];
    (section.blocks || []).forEach((block) => {
      if (block.heading) hay.push(localized(block.heading));
      (block.paragraphs || []).forEach((item) => hay.push(localized(item)));
      (block.steps || []).forEach((item) => hay.push(localized(item)));
      (block.bullets || []).forEach((item) => hay.push(localized(item)));
      if (block.note) hay.push(localized(block.note));
    });
    (section.see || []).forEach((item) => { if (item && item.label) hay.push(localized(item.label)); });
    return hay.join(' ').toLowerCase().includes(query);
  }

  function helpTocList(sections, activeId) {
    return h('ul', { class: 'help-toc__list' }, sections.map((section) => h('li', null,
      h('a', {
        class: 'help-toc__link' + (section.parent ? ' help-toc__link--sub' : ''),
        href: '#/help/' + encodeURIComponent(section.id),
        'aria-current': section.id === activeId ? 'page' : null,
      },
        h('span', { class: 'help-toc__icon' }, icon(HELP_SECTION_ICONS[section.id] || 'help')),
        h('span', { class: 'help-toc__label' }, localized(section.title))))));
  }

  function helpTocNode(sections, activeSection) {
    return h('nav', { class: 'help-toc', 'aria-label': t('help_toc_title') },
      h('div', { class: 'help-toc__head' },
        h('a', { class: 'help-toc__back', href: '#/help' }, icon('arrowLeft'), h('span', null, t('help_title'))),
        h('span', { class: 'help-toc__count' }, String(sections.length))),
      helpTocList(sections, activeSection.id));
  }

  function helpAccordionNode(sections, activeSection) {
    const panelId = 'help-toc-panel';
    const chevron = h('span', { class: 'help-accordion__chevron' }, icon('chevronDown'));
    const panel = h('nav', { class: 'help-accordion__panel', id: panelId, 'aria-label': t('help_toc_title'), hidden: true },
      h('a', { class: 'help-accordion__back', href: '#/help' }, icon('arrowLeft'), h('span', null, t('help_back_to_hub'))),
      helpTocList(sections, activeSection.id));
    const toggle = h('button', {
      class: 'help-accordion__toggle',
      type: 'button',
      'aria-expanded': 'false',
      'aria-controls': panelId,
      onClick: () => {
        const open = panel.hidden;
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        chevron.replaceChildren(icon(open ? 'chevronUp' : 'chevronDown'));
      },
    },
      h('span', { class: 'help-accordion__label' }, icon('listTree'),
        h('span', null, t('help_toc_title') + ' · ' + localized(activeSection.title))),
      chevron);
    return h('div', { class: 'help-accordion' }, toggle, panel);
  }

  function helpCardNode(root, children, number) {
    if (children.length) {
      return h('div', { class: 'card help-card help-card--wide', 'data-help-root': root.id },
        h('a', { class: 'help-card__head', href: '#/help/' + encodeURIComponent(root.id) },
          h('span', { class: 'help-card__icon' }, icon(HELP_SECTION_ICONS[root.id] || 'help')),
          h('span', { class: 'help-card__text' },
            h('span', { class: 'help-card__eyebrow' }, number + ' · ' + t('help_section_badge')),
            h('h2', { class: 'help-card__title' }, localized(root.title)),
            h('p', { class: 'help-card__summary' }, localized(root.summary))),
          h('span', { class: 'help-card__arrow' }, icon('arrowRight'))),
        h('div', { class: 'help-nested' },
          h('p', { class: 'help-nested__title' }, t('help_nested_subjects')),
          h('div', { class: 'help-nested__grid' }, children.map((child) => h('a', {
            class: 'help-nested__card',
            href: '#/help/' + encodeURIComponent(child.id),
          },
            h('span', { class: 'help-nested__icon' }, icon(HELP_SECTION_ICONS[child.id] || 'help')),
            h('span', { class: 'help-nested__label' }, localized(child.title).replace(/^[^:]+:\s*/, '')),
            h('span', { class: 'help-nested__arrow' }, icon('chevronRight')))))));
    }
    return h('a', {
      class: 'card help-card',
      href: '#/help/' + encodeURIComponent(root.id),
      'data-help-root': root.id,
    },
      h('span', { class: 'help-card__top' },
        h('span', { class: 'help-card__icon' }, icon(HELP_SECTION_ICONS[root.id] || 'help')),
        h('span', { class: 'help-card__num' }, number)),
      h('span', { class: 'help-card__body' },
        h('h2', { class: 'help-card__title' }, localized(root.title)),
        h('p', { class: 'help-card__summary' }, localized(root.summary))),
      h('span', { class: 'help-card__open' }, h('span', null, t('home_mode_open')), icon('arrowRight')));
  }

  function helpHubNode(sections) {
    const roots = sections.filter((section) => !section.parent);
    const childrenOf = (id) => sections.filter((section) => section.parent === id);
    const grid = h('div', { class: 'help-grid' });
    const empty = h('div', { class: 'card help-empty', hidden: true },
      h('p', null, t('help_search_empty')),
      h('button', { class: 'button button--ghost', type: 'button', onClick: () => { input.value = ''; applyQuery(''); input.focus(); } }, t('tasks_reset')));
    const input = h('input', {
      class: 'help-search__input',
      id: 'help-search',
      type: 'search',
      placeholder: t('help_search_placeholder'),
      autocomplete: 'off',
    });
    const clear = h('button', {
      class: 'help-search__clear',
      type: 'button',
      'aria-label': t('tasks_reset'),
      hidden: true,
      onClick: () => {
        input.value = '';
        applyQuery('');
        input.focus();
      },
    }, icon('close'));

    function applyQuery(value) {
      const query = String(value || '').trim().toLowerCase();
      let visible = 0;
      roots.forEach((root) => {
        const children = childrenOf(root.id);
        const matches = !query || helpMatches(root, query) || children.some((child) => helpMatches(child, query));
        const card = grid.querySelector('[data-help-root="' + root.id + '"]');
        if (card) card.hidden = !matches;
        if (matches) visible += 1;
      });
      empty.hidden = visible > 0;
      clear.hidden = !query;
    }

    input.addEventListener('input', () => applyQuery(input.value));

    const search = h('div', { class: 'help-search' },
      h('label', { class: 'help-search__label', for: 'help-search' }, t('help_search_label')),
      h('span', { class: 'help-search__field' },
        h('span', { class: 'help-search__icon' }, icon('search')),
        input,
        clear));

    grid.append(...roots.map((root, index) => helpCardNode(root, childrenOf(root.id), String(index + 1).padStart(2, '0'))));

    return h('div', { class: 'screen help-hub' },
      h('header', { class: 'help-hub__head' },
        h('p', { class: 'help-eyebrow' }, t('help_eyebrow')),
        h('h1', { class: 'page-title' }, t('help_title')),
        h('p', { class: 'page-lead' }, t('help_lead')),
        h('div', { class: 'help-hint' }, icon('help'), h('span', null, t('help_context_hint')))),
      search,
      grid,
      empty);
  }

  function helpSectionNode(sections, section) {
    const index = sections.indexOf(section);
    const prev = index > 0 ? sections[index - 1] : null;
    const next = index >= 0 && index < sections.length - 1 ? sections[index + 1] : null;
    const parent = section.parent ? sections.find((item) => item.id === section.parent) : null;
    const see = (section.see || []).map((item) => {
      const target = sections.find((candidate) => candidate.id === item.section);
      if (!target) return null;
      return h('li', null, h('a', { class: 'help-see__link', href: '#/help/' + encodeURIComponent(target.id) },
        h('span', { class: 'help-see__icon' }, icon(HELP_SECTION_ICONS[target.id] || 'help')),
        h('span', null, localized(item.label) || localized(target.title))));
    }).filter(Boolean);
    const open = section.open && section.open.href
      ? h('div', { class: 'help-actions' }, h('a', { class: 'button button--primary help-open', href: section.open.href },
        h('span', null, localized(section.open.label) || t('home_mode_open')), icon('externalLink')))
      : null;
    const pager = (prev || next)
      ? h('nav', { class: 'help-pager', 'aria-label': t('help_pager_aria') },
          prev ? h('a', { class: 'help-pager__link', href: '#/help/' + encodeURIComponent(prev.id), rel: 'prev' },
            icon('arrowLeft'),
            h('span', { class: 'help-pager__text' },
              h('span', { class: 'help-pager__label' }, t('help_prev_section')),
              h('span', { class: 'help-pager__title' }, localized(prev.title)))) : null,
          next ? h('a', { class: 'help-pager__link help-pager__link--next', href: '#/help/' + encodeURIComponent(next.id), rel: 'next' },
            h('span', { class: 'help-pager__text' },
              h('span', { class: 'help-pager__label' }, t('help_next_section')),
              h('span', { class: 'help-pager__title' }, localized(next.title))),
            icon('arrowRight')) : null)
      : null;

    return h('div', { class: 'screen help-article' },
      h('div', { class: 'help-layout' },
        helpTocNode(sections, section),
        helpAccordionNode(sections, section),
        h('article', { class: 'card help-body' },
          h('nav', { class: 'help-crumbs-wrap', 'aria-label': t('help_breadcrumbs_aria') },
            h('ol', { class: 'help-crumbs' },
              h('li', null, h('a', { href: '#/help' }, t('help_title'))),
              parent ? h('li', { class: 'help-crumbs__sep', 'aria-hidden': 'true' }, icon('chevronRight')) : null,
              parent ? h('li', null, h('a', { href: '#/help/' + encodeURIComponent(parent.id) }, localized(parent.title))) : null,
              h('li', { class: 'help-crumbs__sep', 'aria-hidden': 'true' }, icon('chevronRight')),
              h('li', { 'aria-current': 'page' }, localized(section.title)))),
          h('header', { class: 'help-article__head' },
            h('p', { class: 'help-article__eyebrow' }, helpIcon(section.id),
              h('span', null, parent ? localized(parent.title) : t('help_title'))),
            h('h1', { class: 'help-article__title' }, localized(section.title)),
            localized(section.lead) ? h('p', { class: 'help-article__lead' }, mathText(localized(section.lead))) : null),
          h('div', { class: 'help-article__blocks' }, (section.blocks || []).map(helpBlockNode)),
          see.length || open
            ? h('div', { class: 'help-article__foot' },
                see.length ? h('section', { class: 'help-see' },
                  h('h2', { class: 'help-see__title' }, t('help_see_also')),
                  h('ul', { class: 'help-see__list' }, see)) : null,
                open)
            : null,
          pager)));
  }

  function helpSkeletonNode(isArticle) {
    if (isArticle) {
      return h('div', { class: 'screen help-skeleton', 'aria-busy': 'true' },
        h('div', { class: 'help-layout' },
          h('div', { class: 'help-toc help-toc--skeleton' }, skeletonLines(6)),
          h('div', { class: 'card help-body' }, skeletonLines(7))));
    }
    return h('div', { class: 'screen help-skeleton', 'aria-busy': 'true' },
      h('div', { class: 'skeleton-stack', 'aria-hidden': 'true' },
        h('div', { class: 'skeleton skeleton-line', style: 'width: 18%' }),
        h('div', { class: 'skeleton skeleton-line skeleton-line--xl', style: 'width: 34%; margin-top: 12px' }),
        h('div', { class: 'skeleton skeleton-line', style: 'width: 62%; margin-top: 12px' })),
      h('div', { class: 'help-grid', 'aria-hidden': 'true' }, Array.from({ length: 6 }, () =>
        h('div', { class: 'card help-card help-card--skeleton' }, skeletonLines(3)))));
  }

  function helpErrorNode(onRetry) {
    return h('div', { class: 'screen' },
      h('section', { class: 'card help-state help-state--error', role: 'alert' },
        h('span', { class: 'help-state__icon' }, icon('alert')),
        h('div', { class: 'help-state__body' },
          h('h1', { class: 'help-state__title' }, t('help_error_title')),
          h('p', { class: 'help-state__desc' }, t('help_error_desc'))),
        h('button', { class: 'button button--primary', type: 'button', onClick: onRetry },
          icon('refresh'), h('span', null, t('help_retry')))));
  }

  function helpNotFoundNode() {
    return h('div', { class: 'screen' },
      h('section', { class: 'card help-state' },
        h('span', { class: 'help-state__icon' }, icon('help')),
        h('div', { class: 'help-state__body' },
          h('h1', { class: 'help-state__title' }, t('help_not_found_title')),
          h('p', { class: 'help-state__desc' }, t('help_not_found_desc'))),
        h('a', { class: 'button button--primary', href: '#/help' },
          icon('arrowLeft'), h('span', null, t('help_back_to_hub')))));
  }

  function renderHelp({ view, alive }, sectionId) {
    document.title = 'LUMEN — ' + t('help_title');
    view.replaceChildren(helpSkeletonNode(Boolean(sectionId)));
    loadHelp()
      .then((data) => {
        if (!alive()) return;
        const sections = helpSections(data);
        if (sectionId) {
          const section = sections.find((item) => item.id === sectionId);
          view.replaceChildren(section ? helpSectionNode(sections, section) : helpNotFoundNode());
        } else {
          view.replaceChildren(helpHubNode(sections));
        }
        window.scrollTo(0, 0);
      })
      .catch(() => {
        if (!alive()) return;
        view.replaceChildren(helpErrorNode(() => renderRoute()));
      });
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

  function unmountMathcad() {
    if (!state.mathcadHost) return;
    const api = window.LumenMathcad;
    if (api && typeof api.unmount === 'function') {
      try {
        api.unmount(state.mathcadHost);
      } catch (error) {
        /* лист уже размонтирован */
      }
    }
    state.mathcadHost = null;
  }

  function renderTemplatesScreen({ view }) {
    document.title = 'LUMEN — ' + t('templates_title');
    const host = h('div', { class: 'mathcad-host' });
    view.replaceChildren(h('div', { class: 'screen templates-screen' },
      h('header', { class: 'page-head' },
        h('p', { class: 'eyebrow' }, t('templates_eyebrow')),
        h('h2', { class: 'page-title' }, t('templates_title')),
        h('p', { class: 'page-lead' }, t('templates_lead')),
        helpHowLink('custom'),
      ),
      modeTabs('templates'),
      host,
    ));
    state.mathcadHost = host;
    const api = window.LumenMathcad;
    if (api && typeof api.mount === 'function') {
      api.mount(host, state.lang);
    } else {
      host.replaceChildren(errorCard(new Error(t('error_network')), () => renderRoute()));
    }
  }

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
    unmountMathcad();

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
      case 'templates':
        renderTemplatesScreen(ctx);
        break;
      case 'custom':
        renderCustomScreen(ctx);
        break;
      case 'customProblem':
        renderCustomProblemScreen(ctx, route.id);
        break;
      case 'problems':
        renderProblemsScreen(ctx);
        break;
      case 'problem':
        renderProblemScreen(ctx, route.id);
        break;
      case 'scenes':
        renderScenesScreen(ctx);
        break;
      case 'scene':
        renderSceneScreen(ctx, route.id);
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
      case 'help':
        renderHelp(ctx, '');
        break;
      case 'helpSection':
        renderHelp(ctx, route.id);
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

  const SERVER_PING_MS = 1000;
  let serverPingTimer = null;
  let exitingApp = false;
  let exitDialog = null;

  function pingServer() {
    if (exitingApp) return;
    fetch('/api/ping', { cache: 'no-store' }).catch(() => {});
  }

  function notifyServerClosing() {
    const payload = JSON.stringify({ source: 'ui' });
    let sent = false;
    if (navigator.sendBeacon) {
      try {
        sent = navigator.sendBeacon('/api/shutdown', payload);
      } catch (error) {
        sent = false;
      }
    }
    if (!sent) {
      fetch('/api/shutdown', { method: 'POST', keepalive: true, body: payload }).catch(() => {});
    }
  }

  function closeExitDialog() {
    if (!exitDialog || exitDialog.busy) return;
    const { backdrop, onKey, opener } = exitDialog;
    document.removeEventListener('keydown', onKey, true);
    backdrop.remove();
    document.body.classList.remove('is-dialog-open');
    exitDialog = null;
    if (opener && typeof opener.focus === 'function') opener.focus();
  }

  async function confirmExit() {
    if (!exitDialog || exitDialog.busy) return;
    const dialog = exitDialog;
    dialog.busy = true;
    exitingApp = true;
    if (serverPingTimer) {
      clearInterval(serverPingTimer);
      serverPingTimer = null;
    }
    dialog.closeBtn.hidden = true;
    dialog.actions.hidden = true;
    dialog.message.textContent = t('exit_stopping');
    dialog.panel.classList.add('app-dialog__panel--busy');
    let grace = 2500;
    try {
      const response = await fetch('/api/shutdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'ui' }),
      });
      const data = await response.json().catch(() => null);
      if (data && typeof data.grace_ms === 'number' && data.grace_ms >= 0) grace = data.grace_ms;
    } catch (error) {
      grace = 400;
    }
    window.setTimeout(() => {
      if (!exitDialog) return;
      exitDialog.message.textContent = t('exit_stopped');
      exitDialog.panel.classList.remove('app-dialog__panel--busy');
      exitDialog.panel.classList.add('app-dialog__panel--stopped');
      try {
        window.close();
      } catch (error) {}
    }, grace + 350);
  }

  function openExitDialog() {
    if (exitDialog || exitingApp) return;
    const opener = document.activeElement;
    const titleId = 'exit-dialog-title';
    const messageId = 'exit-dialog-message';
    const closeBtn = h('button', {
      class: 'app-dialog__close',
      type: 'button',
      'aria-label': t('exit_cancel'),
      onClick: closeExitDialog,
    }, icon('close'));
    const cancelBtn = h('button', { class: 'button button--ghost', type: 'button', onClick: closeExitDialog }, t('exit_cancel'));
    const confirmBtn = h('button', { class: 'button button--danger', type: 'button', onClick: confirmExit }, t('exit_confirm'));
    const message = h('p', { class: 'app-dialog__message', id: messageId }, t('close_confirm'));
    const actions = h('div', { class: 'app-dialog__actions' }, cancelBtn, confirmBtn);
    const panel = h('div', {
      class: 'app-dialog__panel',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId,
      'aria-describedby': messageId,
    },
      h('div', { class: 'app-dialog__bar' },
        h('span', { class: 'app-dialog__brand' },
          h('span', { class: 'app-dialog__glyph' }, icon('power')),
          h('span', { class: 'app-dialog__title', id: titleId }, t('exit_dialog_title')),
        ),
        closeBtn,
      ),
      h('div', { class: 'app-dialog__body' }, message),
      actions,
    );
    const backdrop = h('div', { class: 'app-dialog' }, panel);
    backdrop.addEventListener('mousedown', (event) => {
      if (event.target === backdrop) closeExitDialog();
    });
    const onKey = (event) => {
      if (!exitDialog) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeExitDialog();
        return;
      }
      if (event.key !== 'Tab') return;
      const order = [exitDialog.closeBtn, exitDialog.cancelBtn, exitDialog.confirmBtn].filter((node) => node && !node.hidden);
      if (!order.length) return;
      const current = order.indexOf(document.activeElement);
      const next = event.shiftKey
        ? (current <= 0 ? order.length - 1 : current - 1)
        : (current < 0 || current === order.length - 1 ? 0 : current + 1);
      event.preventDefault();
      order[next].focus();
    };
    exitDialog = { backdrop, panel, message, actions, closeBtn, cancelBtn, confirmBtn, onKey, opener, busy: false };
    document.body.append(backdrop);
    document.body.classList.add('is-dialog-open');
    document.addEventListener('keydown', onKey, true);
    cancelBtn.focus();
  }

  function setupServerLifecycle() {
    pingServer();
    serverPingTimer = setInterval(pingServer, SERVER_PING_MS);
    window.addEventListener('pagehide', () => {
      notifyServerClosing();
    });
  }

  async function init() {
    setupServerLifecycle();
    try {
      const savedLang = storageGet('lumen.lang');
      if (savedLang && TEXT[savedLang]) state.lang = savedLang;
      const savedTheme = normalizeTheme(storageGet('lumen.theme')) || normalizeTheme(document.documentElement.dataset.theme);
      state.theme = savedTheme
        || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'study' : 'parchment');
      state.style = normalizeStyle(storageGet('lumen.style')) || normalizeStyle(document.documentElement.dataset.style) || 'notebook';
      applyAppearance();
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
