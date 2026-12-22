import { useEffect, useState } from 'react';
import { BookOpen, Home, ListChecks, Moon, PenLine, SquarePen, Sun } from 'lucide-react';
import { LANG_LABELS, t } from './i18n/translations';
import type { DesignStyle, Lang, Theme, TopicId } from './types/lumen';
import type { ExtendedSolutionResult } from './engine/customSolver';
import { LumenBrandMark } from './components/figures/SubjectIcons';
import { ThemeSwatchesCompact, isDarkTheme } from './components/ThemeStudioPicker';
import { HomeScreen } from './screens/HomeScreen';
import { TasksScreen } from './screens/TasksScreen';
import { SolutionScreen } from './screens/SolutionScreen';
import { PracticeScreen } from './screens/PracticeScreen';
import { ConceptsScreen } from './screens/ConceptsScreen';
import { ConceptDetailScreen } from './screens/ConceptDetailScreen';
import { CustomTaskScreen } from './screens/CustomTaskScreen';

type Route =
  | { name: 'home' }
  | { name: 'tasks' }
  | { name: 'custom' }
  | { name: 'custom_solution'; result: ExtendedSolutionResult }
  | { name: 'task'; id: string }
  | { name: 'train'; id: string | null }
  | { name: 'concepts' }
  | { name: 'concept'; id: string };

function readInitialLang(): Lang {
  try {
    const saved = localStorage.getItem('lumen.lang');
    if (saved === 'ru' || saved === 'uk' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'ru';
}

const VALID_THEMES: Theme[] = [
  'parchment',
  'study',
  'blueprint',
  'slate',
  'botanical',
  'chalkboard',
];

const THEME_PAIR: Record<Theme, Theme> = {
  parchment: 'study',
  study: 'parchment',
  blueprint: 'slate',
  slate: 'blueprint',
  botanical: 'chalkboard',
  chalkboard: 'botanical',
};

function readInitialTheme(): Theme {
  if (typeof document !== 'undefined') {
    const dt = document.documentElement.dataset.theme;
    if (dt === 'light') return 'parchment';
    if (dt === 'dark') return 'study';
    if (dt && VALID_THEMES.includes(dt as Theme)) return dt as Theme;
  }
  return 'parchment';
}

function readInitialStyle(): DesignStyle {
  if (typeof document !== 'undefined') {
    const ds = document.documentElement.dataset.style;
    if (ds === 'notebook' || ds === 'drafting' || ds === 'editorial') return ds;
  }
  return 'notebook';
}

function readInitialRoute(): Route {
  if (typeof window !== 'undefined' && window.location.hash === '#/custom') {
    return { name: 'custom' };
  }
  return { name: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<Route>(readInitialRoute);
  const [tasksTopic, setTasksTopic] = useState<TopicId | 'all'>('all');
  const [lang, setLang] = useState<Lang>(readInitialLang);
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [designStyle, setDesignStyle] = useState<DesignStyle>(readInitialStyle);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#/custom') {
        setRoute({ name: 'custom' });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('lumen.lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (isDarkTheme(theme)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('lumen.theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.style = designStyle;
    try {
      localStorage.setItem('lumen.style', designStyle);
    } catch {
      // ignore
    }
  }, [designStyle]);

  const navigate = (next: Route) => {
    setRoute(next);
    if (typeof window !== 'undefined') {
      if (next.name === 'custom') window.location.hash = '#/custom';
      else if (window.location.hash === '#/custom') window.location.hash = '';
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navItems: Array<{
    key: 'home' | 'tasks' | 'custom' | 'train' | 'concepts';
    label: string;
    icon: React.ReactNode;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: 'home',
      label: t(lang, 'nav_home'),
      icon: <Home className="w-[18px] h-[18px]" />,
      active: route.name === 'home',
      onClick: () => navigate({ name: 'home' }),
    },
    {
      key: 'tasks',
      label: t(lang, 'nav_tasks'),
      icon: <ListChecks className="w-[18px] h-[18px]" />,
      active: route.name === 'tasks' || route.name === 'task',
      onClick: () => {
        setTasksTopic('all');
        navigate({ name: 'tasks' });
      },
    },
    {
      key: 'custom',
      label: t(lang, 'nav_custom'),
      icon: <SquarePen className="w-[18px] h-[18px]" />,
      active: route.name === 'custom' || route.name === 'custom_solution',
      onClick: () => navigate({ name: 'custom' }),
    },
    {
      key: 'train',
      label: t(lang, 'nav_train'),
      icon: <PenLine className="w-[18px] h-[18px]" />,
      active: route.name === 'train',
      onClick: () => navigate({ name: 'train', id: null }),
    },
    {
      key: 'concepts',
      label: t(lang, 'nav_concepts'),
      icon: <BookOpen className="w-[18px] h-[18px]" />,
      active: route.name === 'concepts' || route.name === 'concept',
      onClick: () => navigate({ name: 'concepts' }),
    },
  ];

  const darkNow = isDarkTheme(theme);
  const themeLabel = darkNow ? t(lang, 'theme_to_light') : t(lang, 'theme_to_dark');

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col lg:flex-row">
      {/* Skip link */}
      <a
        href="#lumen-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[8px] focus:bg-[var(--accent)] focus:text-[var(--accent-ink)]"
      >
        {t(lang, 'skip_to_content')}
      </a>

      {/* Mobile top bar (single crisp row, height 56px) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[var(--bg-accent)]/95 backdrop-blur-sm border-b border-[var(--border)] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="inline-flex items-center gap-2 text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="LUMEN"
        >
          <span className="text-[var(--accent)]">
            <LumenBrandMark size={24} />
          </span>
          <span className="font-display font-bold tracking-[0.09em] text-base">LUMEN</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            aria-label={t(lang, 'lang_label')}
            className="min-h-[40px] px-2.5 rounded-[8px] bg-[var(--surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text)] cursor-pointer"
          >
            {(['ru', 'uk', 'en'] as Lang[]).map((code) => (
              <option key={code} value={code}>
                {LANG_LABELS[code]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setTheme((prev) => THEME_PAIR[prev])}
            aria-label={themeLabel}
            title={themeLabel}
            className="w-10 h-10 rounded-[8px] bg-[var(--surface)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          >
            {darkNow ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[248px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[var(--bg-accent)] border-r border-[var(--border)] px-4 py-6 justify-between">
        <div className="space-y-6">
          <div className="px-2 space-y-1.5">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="inline-flex items-center gap-2.5 text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="LUMEN"
            >
              <span className="text-[var(--accent)]">
                <LumenBrandMark size={28} />
              </span>
              <span className="font-display font-bold tracking-[0.11em] text-lg">LUMEN</span>
            </button>
            <p className="text-xs text-[var(--muted)]">{t(lang, 'brand_tagline')}</p>
          </div>

          <nav aria-label={t(lang, 'nav_sections')} className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                aria-current={item.active ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3.5 rounded-[10px] flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  item.active
                    ? 'bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow-1)] font-semibold'
                    : 'text-[var(--text)] hover:bg-[var(--surface)]/55'
                }`}
              >
                <span className={item.active ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[var(--border)]">
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] px-0.5">
              {t(lang, 'theme_picker_label')}
            </p>
            <ThemeSwatchesCompact lang={lang} theme={theme} onSelectTheme={setTheme} />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              aria-label={t(lang, 'lang_label')}
              className="flex-1 min-h-[42px] px-3 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--text)] cursor-pointer"
            >
              {(['ru', 'uk', 'en'] as Lang[]).map((code) => (
                <option key={code} value={code}>
                  {LANG_LABELS[code]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setTheme((prev) => THEME_PAIR[prev])}
              aria-label={themeLabel}
              title={themeLabel}
              className="w-[42px] h-[42px] rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors shrink-0 cursor-pointer"
            >
              {darkNow ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] leading-snug text-[var(--muted)] px-1">
            {t(lang, 'sidebar_meta')}
          </p>
        </div>
      </aside>

      {/* Main content area */}
      <main
        id="lumen-main"
        tabIndex={-1}
        className="flex-1 min-w-0 px-4 sm:px-8 lg:px-12 py-6 sm:py-9 pb-24 lg:pb-12 outline-none"
      >
        <div className="max-w-[1060px] mx-auto">
          {route.name === 'home' && (
            <HomeScreen
              lang={lang}
              theme={theme}
              designStyle={designStyle}
              onSelectTheme={setTheme}
              onSelectStyle={setDesignStyle}
              onGoTasks={(topic) => {
                setTasksTopic((topic as TopicId | 'all') || 'all');
                navigate({ name: 'tasks' });
              }}
              onGoTrain={() => navigate({ name: 'train', id: null })}
              onGoTask={(id) => navigate({ name: 'task', id })}
            />
          )}
          {route.name === 'tasks' && (
            <TasksScreen
              lang={lang}
              initialTopic={tasksTopic}
              onOpenTask={(id) => navigate({ name: 'task', id })}
            />
          )}
          {route.name === 'custom' && (
            <CustomTaskScreen
              lang={lang}
              isDark={darkNow}
              onToggleDark={() => setTheme((prev) => THEME_PAIR[prev])}
              onSolveOpen={(result) => navigate({ name: 'custom_solution', result })}
            />
          )}
          {route.name === 'custom_solution' && (
            <SolutionScreen
              caseId={route.result.caseId}
              customSolution={route.result}
              lang={lang}
              onBack={() => navigate({ name: 'custom' })}
              onOpenTrain={() => navigate({ name: 'train', id: null })}
              onOpenConcept={(cid) => navigate({ name: 'concept', id: cid })}
            />
          )}
          {route.name === 'task' && (
            <SolutionScreen
              caseId={route.id}
              lang={lang}
              onBack={() => navigate({ name: 'tasks' })}
              onOpenTrain={(id) => navigate({ name: 'train', id })}
              onOpenConcept={(cid) => navigate({ name: 'concept', id: cid })}
            />
          )}
          {route.name === 'train' && (
            <PracticeScreen
              lang={lang}
              caseId={route.id}
              onSelectTask={(id) => navigate({ name: 'train', id })}
              onOpenSolution={(id) => navigate({ name: 'task', id })}
            />
          )}
          {route.name === 'concepts' && (
            <ConceptsScreen
              lang={lang}
              onOpenConcept={(id) => navigate({ name: 'concept', id })}
            />
          )}
          {route.name === 'concept' && (
            <ConceptDetailScreen
              conceptId={route.id}
              lang={lang}
              onBack={() => navigate({ name: 'concepts' })}
              onOpenConcept={(id) => navigate({ name: 'concept', id })}
              onOpenTask={(cid) => navigate({ name: 'task', id: cid })}
            />
          )}
        </div>
      </main>

      {/* Mobile bottom tab bar (44px+ touch targets, <= 15% viewport height) */}
      <nav
        aria-label={t(lang, 'nav_sections')}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-accent)]/95 backdrop-blur-sm border-t border-[var(--border)] grid grid-cols-5 px-0.5 pb-[env(safe-area-inset-bottom)]"
      >
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            aria-current={item.active ? 'page' : undefined}
            className={`min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
              item.active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--muted)]'
            }`}
          >
            {item.icon}
            <span className="truncate max-w-full px-1">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
