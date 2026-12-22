import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  FolderOpen,
  Keyboard,
  Loader2,
  Moon,
  Play,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CUSTOM_STORAGE_KEY,
  CUSTOM_SUBJECTS,
  EXAMPLE_PRESETS,
  SEED_SAVED_TASKS,
  TOPIC_CAPABILITIES,
  TOPIC_UNITS,
  TOPIC_VARIABLES,
  getTopicNameSimple,
  type CustomKnownRow,
  type CustomTaskDraft,
  type CustomTopicId,
  type SavedCustomTask,
} from '../engine/customCatalog';
import { formatPrettySymbol } from '../engine/mathFormula';
import {
  solveCustomDraft,
  validateCustomDraft,
  type ExtendedSolutionResult,
} from '../engine/customSolver';
import { pickLoc, t } from '../i18n/translations';
import type { Lang } from '../types/lumen';
import { MathFormula } from '../components/MathFormula';
import { MathKeypad } from '../components/MathKeypad';

interface Props {
  lang: Lang;
  isDark: boolean;
  onToggleDark: () => void;
  onSolveOpen: (result: ExtendedSolutionResult) => void;
}

type ActiveField =
  | { kind: 'equation' }
  | { kind: 'inequality' }
  | { kind: 'find' }
  | { kind: 'value'; rowId: string }
  | { kind: 'symbol'; rowId: string };

const newRow = (symbol = '', value = '', unit = ''): CustomKnownRow => ({
  id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  symbol,
  value,
  unit,
});

function loadSavedTasks(): SavedCustomTask[] {
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return SEED_SAVED_TASKS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as SavedCustomTask[];
  } catch {
    // ignore storage errors
  }
  return SEED_SAVED_TASKS;
}

function persistSavedTasks(items: SavedCustomTask[]) {
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function CustomTaskScreen({ lang, isDark, onToggleDark, onSolveOpen }: Props) {
  const [draft, setDraft] = useState<CustomTaskDraft>({
    title: '',
    subject: 'mathematics',
    topic: 'algebra',
    knowns: [],
    find: 'x_1, x_2',
    equations: 'x^2 - 5*x + 6 = 0',
    inequalities: '',
  });
  const [savedTasks, setSavedTasks] = useState<SavedCustomTask[]>(loadSavedTasks);
  const [showKeypad, setShowKeypad] = useState(false);
  const [phonePreview, setPhonePreview] = useState(false);
  const [checkState, setCheckState] = useState<'idle' | 'checking' | 'ok' | 'invalid'>('idle');
  const [solving, setSolving] = useState(false);
  const [showAllErrors, setShowAllErrors] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [activeField, setActiveField] = useState<ActiveField>({ kind: 'equation' });
  const [toast, setToast] = useState<string | null>(null);

  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    persistSavedTasks(savedTasks);
  }, [savedTasks]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const validation = useMemo(() => validateCustomDraft(draft), [draft]);
  const errorIssues = validation.issues.filter((i) => i.severity === 'error');
  const warningIssues = validation.issues.filter((i) => i.severity === 'warning');

  const fieldRefKey = (af: ActiveField) => {
    if (af.kind === 'value') return `val_${af.rowId}`;
    if (af.kind === 'symbol') return `sym_${af.rowId}`;
    return af.kind;
  };

  const applyCursorInsert = (token: string, cursorBack = 0) => {
    const key = fieldRefKey(activeField);
    const el = inputRefs.current.get(key);
    const start = el?.selectionStart ?? undefined;
    const end = el?.selectionEnd ?? undefined;

    const splice = (src: string): { next: string; caret: number } => {
      const s = start ?? src.length;
      const e = end ?? src.length;
      const next = src.slice(0, s) + token + src.slice(e);
      return { next, caret: s + token.length - cursorBack };
    };

    let nextCaret = 0;
    if (activeField.kind === 'equation') {
      setDraft((d) => {
        const res = splice(d.equations);
        nextCaret = res.caret;
        return { ...d, equations: res.next };
      });
    } else if (activeField.kind === 'inequality') {
      setDraft((d) => {
        const res = splice(d.inequalities);
        nextCaret = res.caret;
        return { ...d, inequalities: res.next };
      });
    } else if (activeField.kind === 'find') {
      setDraft((d) => {
        const res = splice(d.find);
        nextCaret = res.caret;
        return { ...d, find: res.next };
      });
    } else if (activeField.kind === 'value') {
      const rowId = activeField.rowId;
      setDraft((d) => ({
        ...d,
        knowns: d.knowns.map((r) => {
          if (r.id !== rowId) return r;
          const res = splice(r.value);
          nextCaret = res.caret;
          return { ...r, value: res.next };
        }),
      }));
    } else if (activeField.kind === 'symbol') {
      const rowId = activeField.rowId;
      setDraft((d) => ({
        ...d,
        knowns: d.knowns.map((r) => {
          if (r.id !== rowId) return r;
          const res = splice(r.symbol);
          nextCaret = res.caret;
          return { ...r, symbol: res.next };
        }),
      }));
    }

    setCheckState('idle');
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  const applyBackspace = () => {
    const key = fieldRefKey(activeField);
    const el = inputRefs.current.get(key);
    const start = el?.selectionStart ?? undefined;
    const end = el?.selectionEnd ?? undefined;

    const removeChar = (src: string): { next: string; caret: number } => {
      const s = start ?? src.length;
      const e = end ?? src.length;
      if (s !== e) return { next: src.slice(0, s) + src.slice(e), caret: s };
      if (s === 0) return { next: src, caret: 0 };
      return { next: src.slice(0, s - 1) + src.slice(e), caret: s - 1 };
    };

    let nextCaret = 0;
    if (activeField.kind === 'equation') {
      setDraft((d) => {
        const res = removeChar(d.equations);
        nextCaret = res.caret;
        return { ...d, equations: res.next };
      });
    } else if (activeField.kind === 'inequality') {
      setDraft((d) => {
        const res = removeChar(d.inequalities);
        nextCaret = res.caret;
        return { ...d, inequalities: res.next };
      });
    } else if (activeField.kind === 'find') {
      setDraft((d) => {
        const res = removeChar(d.find);
        nextCaret = res.caret;
        return { ...d, find: res.next };
      });
    } else if (activeField.kind === 'value') {
      const rowId = activeField.rowId;
      setDraft((d) => ({
        ...d,
        knowns: d.knowns.map((r) => {
          if (r.id !== rowId) return r;
          const res = removeChar(r.value);
          nextCaret = res.caret;
          return { ...r, value: res.next };
        }),
      }));
    } else if (activeField.kind === 'symbol') {
      const rowId = activeField.rowId;
      setDraft((d) => ({
        ...d,
        knowns: d.knowns.map((r) => {
          if (r.id !== rowId) return r;
          const res = removeChar(r.symbol);
          nextCaret = res.caret;
          return { ...r, symbol: res.next };
        }),
      }));
    }

    setCheckState('idle');
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  const loadPreset = (presetId: string) => {
    const preset = EXAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setDraft({
      ...preset.draft,
      knowns: preset.draft.knowns.map((k, i) => ({ ...k, id: `p_${presetId}_${i}` })),
    });
    setShowAllErrors(false);
    setCheckState('idle');
    if (preset.draft.equations) setActiveField({ kind: 'equation' });
    else if (preset.draft.inequalities) setActiveField({ kind: 'inequality' });
    else setActiveField({ kind: 'find' });
  };

  const handleCheckCondition = () => {
    setShowAllErrors(true);
    setCheckState('checking');
    setTimeout(() => {
      setCheckState(errorIssues.length === 0 ? 'ok' : 'invalid');
    }, 450);
  };

  const handleSolve = () => {
    setShowAllErrors(true);
    if (errorIssues.length > 0) {
      setCheckState('invalid');
      return;
    }
    setSolving(true);
    setTimeout(() => {
      setSolving(false);
      const result = solveCustomDraft(draft);
      onSolveOpen(result);
    }, 520);
  };

  const handleSaveTask = () => {
    const entry: SavedCustomTask = {
      ...draft,
      id: `custom_${Date.now()}`,
      title:
        draft.title.trim() ||
        draft.equations.trim() ||
        draft.inequalities.trim() ||
        `${getTopicNameSimple(draft.topic, lang)} (${draft.find || '?'})`,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    setSavedTasks((prev) => [entry, ...prev]);
    setToast(t(lang, 'custom_saved_toast'));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(savedTasks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lumen-my-tasks.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          setSavedTasks(parsed as SavedCustomTask[]);
          setToast(t(lang, 'custom_imported_toast'));
        }
      } catch {
        setToast(t(lang, 'custom_import_error'));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  /* ===== Prototype State Switcher Helpers ===== */
  const applyDemoState = (mode: string) => {
    setPhonePreview(false);
    setConfirmDeleteId(null);
    if (mode === 'empty') {
      setDraft({
        title: '',
        subject: 'mathematics',
        topic: 'algebra',
        knowns: [],
        find: '',
        equations: '',
        inequalities: '',
      });
      setShowAllErrors(false);
      setCheckState('idle');
    } else if (mode === 'pythagoras') {
      loadPreset('ex_pythagoras');
    } else if (mode === 'quad') {
      loadPreset('ex_quad');
    } else if (mode === 'ineq') {
      loadPreset('ex_ineq');
    } else if (mode === 'errors') {
      setDraft({
        title: 'Проверка ошибок',
        subject: 'mathematics',
        topic: 'algebra',
        knowns: [
          { id: 'e1', symbol: 'a', value: '3', unit: '' },
          { id: 'e2', symbol: 'a', value: 'абв', unit: '' },
        ],
        find: '',
        equations: '2*x^2 - 5*x) + 6 = 0',
        inequalities: '',
      });
      setShowAllErrors(true);
      setCheckState('invalid');
    } else if (mode === 'checking') {
      loadPreset('ex_quad');
      setShowAllErrors(true);
      setCheckState('checking');
      setTimeout(() => setCheckState('ok'), 700);
    } else if (mode === 'solve_ok') {
      const res = solveCustomDraft({
        title: 'Квадратное уравнение x² − 5x + 6 = 0',
        subject: 'mathematics',
        topic: 'algebra',
        knowns: [],
        find: 'x_1, x_2',
        equations: 'x^2 - 5*x + 6 = 0',
        inequalities: '',
      });
      setSolving(true);
      setTimeout(() => {
        setSolving(false);
        onSolveOpen(res);
      }, 400);
    } else if (mode === 'unsolved') {
      const res = solveCustomDraft({
        title: 'Кубическое уравнение без правила',
        subject: 'mathematics',
        topic: 'algebra',
        knowns: [{ id: 'u1', symbol: 'k', value: '7', unit: '' }],
        find: 'x',
        equations: 'x^3 - 2*x + 7 = 0',
        inequalities: '',
      });
      onSolveOpen(res);
    } else if (mode === 'saved_empty') {
      setSavedTasks([]);
    } else if (mode === 'saved_list') {
      setSavedTasks(SEED_SAVED_TASKS);
    } else if (mode === 'saved_delete') {
      if (savedTasks.length === 0) setSavedTasks(SEED_SAVED_TASKS);
      setConfirmDeleteId(savedTasks[0]?.id ?? SEED_SAVED_TASKS[0].id);
    } else if (mode === 'phone') {
      loadPreset('ex_quad');
      setShowKeypad(true);
      setPhonePreview(true);
    }
  };

  const topicVars = TOPIC_VARIABLES[draft.topic];
  const topicUnits = TOPIC_UNITS[draft.topic];
  const topicRules = TOPIC_CAPABILITIES[draft.topic];
  const topicExamples = EXAMPLE_PRESETS.filter((p) => p.draft.topic === draft.topic);

  const eqError = showAllErrors || draft.equations.trim() ? errorIssues.find((i) => i.field === 'equations') : undefined;
  const iqError = showAllErrors || draft.inequalities.trim() ? errorIssues.find((i) => i.field === 'inequalities') : undefined;
  const findError = showAllErrors ? errorIssues.find((i) => i.field === 'find') : undefined;

  const toggleFindChip = (sym: string) => {
    const existing = draft.find
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const next = existing.includes(sym)
      ? existing.filter((s) => s !== sym)
      : [...existing, sym];
    setDraft((d) => ({ ...d, find: next.join(', ') }));
    setCheckState('idle');
  };

  const worksheetBody = (
    <div className={phonePreview ? 'space-y-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'}>
      {/* LEFT: Main SMath-style Worksheet */}
      <div className={`${phonePreview ? '' : 'lg:col-span-7'} space-y-5`}>
        {/* Worksheet Paper Sheet */}
        <section className="lumen-card overflow-hidden">
          {/* Header strip: Subject + Topic + Optional Title */}
          <div className="px-5 py-4 bg-[var(--bg-accent)]/70 border-b border-[var(--border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                  <span>{t(lang, 'custom_subject_label')}</span>
                  <select
                    value={draft.subject}
                    onChange={() => {}}
                    className="min-h-[38px] px-3 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-semibold text-[var(--text)] cursor-pointer"
                  >
                    {CUSTOM_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {pickLoc(s.label, lang)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                  <span>{t(lang, 'custom_topic_label')}</span>
                  <select
                    value={draft.topic}
                    onChange={(e) => {
                      setDraft((d) => ({ ...d, topic: e.target.value as CustomTopicId }));
                      setCheckState('idle');
                    }}
                    className="min-h-[38px] px-3 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-semibold text-[var(--text)] cursor-pointer"
                  >
                    {CUSTOM_SUBJECTS[0].topics.map((tid) => (
                      <option key={tid} value={tid}>
                        {getTopicNameSimple(tid, lang)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                type="button"
                onClick={handleSaveTask}
                className="min-h-[38px] px-3 rounded-[var(--r-sm)] border border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t(lang, 'custom_save_btn')}</span>
              </button>
            </div>

            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              placeholder={t(lang, 'custom_title_placeholder')}
              className="w-full min-h-[40px] px-3 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none"
            />
          </div>

          <div className="p-5 space-y-6">
            {/* Quick Example Chips */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                {t(lang, 'custom_examples_title')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(topicExamples.length ? topicExamples : EXAMPLE_PRESETS.slice(0, 4)).map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => loadPreset(ex.id)}
                    className="min-h-[36px] px-3 py-1 rounded-[var(--r-sm)] bg-[var(--surface-2)] hover:bg-[var(--accent-soft)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>{pickLoc(ex.label, lang)}</span>
                    {ex.formulaPreview && (
                      <MathFormula source={ex.formulaPreview} size="sm" className="text-[var(--accent)]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Notebook Block 1: ДАНО */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--text)]">
                  {t(lang, 'solution_given')}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const row = newRow('', '', topicUnits[0]?.value ?? '');
                    setDraft((d) => ({ ...d, knowns: [...d.knowns, row] }));
                    setActiveField({ kind: 'symbol', rowId: row.id });
                  }}
                  className="min-h-[36px] px-3 rounded-[var(--r-sm)] border border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t(lang, 'custom_add_row')}</span>
                </button>
              </div>

              {draft.knowns.length === 0 ? (
                <p className="text-xs text-[var(--muted)] italic py-1">
                  {t(lang, 'custom_knowns_empty')}
                </p>
              ) : (
                <div className="space-y-2">
                  {draft.knowns.map((row) => {
                    const rowErrors = showAllErrors
                      ? errorIssues.filter((i) => i.rowId === row.id)
                      : [];
                    return (
                      <div key={row.id} className="space-y-1">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap">
                          <div className="relative flex-1 min-w-[78px] max-w-[120px]">
                            <input
                              ref={(el) => {
                                if (el) inputRefs.current.set(`sym_${row.id}`, el);
                              }}
                              list={`vars-${draft.topic}`}
                              value={row.symbol}
                              onFocus={() => setActiveField({ kind: 'symbol', rowId: row.id })}
                              onChange={(e) => {
                                const val = e.target.value;
                                const meta = topicVars.find((v) => v.symbol === val);
                                setDraft((d) => ({
                                  ...d,
                                  knowns: d.knowns.map((r) =>
                                    r.id === row.id
                                      ? { ...r, symbol: val, unit: meta?.defaultUnit ?? r.unit }
                                      : r
                                  ),
                                }));
                                setCheckState('idle');
                              }}
                              placeholder="a"
                              aria-label="Symbol"
                              className={`w-full min-h-[44px] px-3 rounded-[var(--r-sm)] bg-[var(--surface)] border font-display italic text-base text-[var(--text)] outline-none ${
                                rowErrors.some((e) => e.message.ru.includes('символ') || e.message.ru.includes('Дубль'))
                                  ? 'border-[var(--danger)] bg-[var(--danger-soft)]/30'
                                  : 'border-[var(--border-strong)] focus:border-[var(--accent)]'
                              }`}
                            />
                          </div>
                          <span className="font-display text-lg text-[var(--accent)] font-semibold">=</span>
                          <input
                            ref={(el) => {
                              if (el) inputRefs.current.set(`val_${row.id}`, el);
                            }}
                            value={row.value}
                            onFocus={() => setActiveField({ kind: 'value', rowId: row.id })}
                            onChange={(e) => {
                              setDraft((d) => ({
                                ...d,
                                knowns: d.knowns.map((r) =>
                                  r.id === row.id ? { ...r, value: e.target.value } : r
                                ),
                              }));
                              setCheckState('idle');
                            }}
                            placeholder="3"
                            inputMode="decimal"
                            aria-label="Value"
                            className={`flex-1 min-w-[84px] min-h-[44px] px-3 rounded-[var(--r-sm)] bg-[var(--surface)] border font-mono text-sm text-[var(--text)] outline-none tabular-nums ${
                              rowErrors.some((e) => e.message.ru.includes('числом'))
                                ? 'border-[var(--danger)] bg-[var(--danger-soft)]/30'
                                : 'border-[var(--border-strong)] focus:border-[var(--accent)]'
                            }`}
                          />
                          {topicUnits.length > 1 && (
                            <select
                              value={row.unit}
                              onChange={(e) =>
                                setDraft((d) => ({
                                  ...d,
                                  knowns: d.knowns.map((r) =>
                                    r.id === row.id ? { ...r, unit: e.target.value } : r
                                  ),
                                }))
                              }
                              aria-label="Unit"
                              className="min-h-[44px] px-2 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--text)] cursor-pointer"
                            >
                              {topicUnits.map((u) => (
                                <option key={u.label} value={u.value}>
                                  {u.label}
                                </option>
                              ))}
                            </select>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((d) => ({
                                ...d,
                                knowns: d.knowns.filter((r) => r.id !== row.id),
                              }))
                            }
                            aria-label={t(lang, 'custom_remove_row')}
                            className="w-11 h-11 rounded-[var(--r-sm)] text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {rowErrors.map((err, i) => (
                          <p key={i} className="text-xs text-[var(--danger)] flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{pickLoc(err.message, lang)}</span>
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}

              <datalist id={`vars-${draft.topic}`}>
                {topicVars.map((v) => (
                  <option key={v.symbol} value={v.symbol}>
                    {pickLoc(v.desc, lang)}
                  </option>
                ))}
              </datalist>
            </div>

            {/* Notebook Block 2: НАЙТИ */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
              <h2 className="font-display text-lg font-semibold text-[var(--text)]">
                {t(lang, 'solution_find')}
              </h2>
              <input
                ref={(el) => {
                  if (el) inputRefs.current.set('find', el);
                }}
                value={draft.find}
                onFocus={() => setActiveField({ kind: 'find' })}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, find: e.target.value }));
                  setCheckState('idle');
                }}
                placeholder={t(lang, 'custom_find_placeholder')}
                className={`w-full min-h-[44px] px-3.5 rounded-[var(--r-sm)] bg-[var(--surface)] border font-mono text-sm text-[var(--text)] outline-none ${
                  findError
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)]/30'
                    : 'border-[var(--border-strong)] focus:border-[var(--accent)]'
                }`}
              />
              {findError && (
                <p className="text-xs text-[var(--danger)] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{pickLoc(findError.message, lang)}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {topicVars.map((v) => {
                  const chosen = draft.find
                    .split(/[,;]+/)
                    .map((s) => s.trim())
                    .includes(v.symbol);
                  return (
                    <button
                      key={v.symbol}
                      type="button"
                      onClick={() => toggleFindChip(v.symbol)}
                      title={pickLoc(v.desc, lang)}
                      className={`min-h-[34px] px-2.5 rounded-[var(--r-sm)] border text-xs font-medium transition-colors cursor-pointer ${
                        chosen
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                          : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <span className="font-display italic font-semibold">
                        {formatPrettySymbol(v.symbol)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notebook Block 3: УРАВНЕНИЯ (SMath live typeset!) */}
            <div className="space-y-2 pt-2 border-t border-[var(--border)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--text)]">
                  {t(lang, 'solution_equations')}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowKeypad((v) => !v)}
                  className="min-h-[34px] px-2.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>{showKeypad ? t(lang, 'custom_keypad_hide') : t(lang, 'custom_keypad_show')}</span>
                </button>
              </div>
              <input
                ref={(el) => {
                  if (el) inputRefs.current.set('equation', el);
                }}
                value={draft.equations}
                onFocus={() => setActiveField({ kind: 'equation' })}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, equations: e.target.value }));
                  setCheckState('idle');
                }}
                placeholder="2*x^2 - 5*x + 6 = 0"
                className={`w-full min-h-[46px] px-3.5 rounded-[var(--r-sm)] bg-[var(--surface)] border font-mono text-sm text-[var(--text)] outline-none ${
                  eqError
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)]/30'
                    : 'border-[var(--border-strong)] focus:border-[var(--accent)]'
                }`}
              />
              {draft.equations.trim() && (
                <div className="px-4 py-3 rounded-[var(--r-sm)] lumen-fig-surface border border-[var(--border)] flex items-center justify-between gap-3 overflow-x-auto">
                  <MathFormula source={draft.equations} size="lg" className="text-[var(--text)]" />
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] shrink-0">
                    {t(lang, 'custom_typeset_label')}
                  </span>
                </div>
              )}
              {eqError && (
                <div className="text-xs text-[var(--danger)] space-y-1">
                  <p className="flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{pickLoc(eqError.message, lang)}</span>
                  </p>
                  {eqError.position !== undefined && (
                    <pre className="m-0 p-2 rounded-[var(--r-sm)] bg-[var(--danger-soft)] font-mono text-[11px] overflow-x-auto text-[var(--danger)]">
                      {draft.equations}
                      {'\n'}
                      {' '.repeat(Math.max(0, eqError.position - 1))}^
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* Notebook Block 4: НЕРАВЕНСТВА */}
            <div className="space-y-2 pt-2 border-t border-[var(--border)]">
              <h2 className="font-display text-lg font-semibold text-[var(--text)]">
                {t(lang, 'solution_inequalities')}
              </h2>
              <input
                ref={(el) => {
                  if (el) inputRefs.current.set('inequality', el);
                }}
                value={draft.inequalities}
                onFocus={() => setActiveField({ kind: 'inequality' })}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, inequalities: e.target.value }));
                  setCheckState('idle');
                }}
                placeholder="3*x - 6 > 0"
                className={`w-full min-h-[46px] px-3.5 rounded-[var(--r-sm)] bg-[var(--surface)] border font-mono text-sm text-[var(--text)] outline-none ${
                  iqError
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)]/30'
                    : 'border-[var(--border-strong)] focus:border-[var(--accent)]'
                }`}
              />
              {draft.inequalities.trim() && (
                <div className="px-4 py-3 rounded-[var(--r-sm)] lumen-fig-surface border border-[var(--border)] flex items-center justify-between gap-3 overflow-x-auto">
                  <MathFormula source={draft.inequalities} size="lg" className="text-[var(--text)]" />
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] shrink-0">
                    {t(lang, 'custom_typeset_label')}
                  </span>
                </div>
              )}
              {iqError && (
                <div className="text-xs text-[var(--danger)] space-y-1">
                  <p className="flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{pickLoc(iqError.message, lang)}</span>
                  </p>
                  {iqError.position !== undefined && (
                    <pre className="m-0 p-2 rounded-[var(--r-sm)] bg-[var(--danger-soft)] font-mono text-[11px] overflow-x-auto text-[var(--danger)]">
                      {draft.inequalities}
                      {'\n'}
                      {' '.repeat(Math.max(0, iqError.position - 1))}^
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* On-screen math keypad */}
            {showKeypad && (
              <MathKeypad
                lang={lang}
                compact={phonePreview}
                onInsert={applyCursorInsert}
                onBackspace={applyBackspace}
                onApplyTemplate={(tpl) => loadPreset(tpl)}
                onClose={() => setShowKeypad(false)}
              />
            )}

            {/* Status banner for validation check */}
            {checkState === 'ok' && (
              <div className="p-3 rounded-[var(--r-sm)] bg-[var(--ok-soft)] border border-[var(--ok)]/40 text-sm font-semibold text-[var(--ok)] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t(lang, 'custom_check_ok')}</span>
              </div>
            )}
            {checkState === 'invalid' && errorIssues.length > 0 && (
              <div className="p-3 rounded-[var(--r-sm)] bg-[var(--danger-soft)] border border-[var(--danger)]/40 text-xs text-[var(--danger)] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{t(lang, 'custom_check_err_title', { count: errorIssues.length })}</span>
                </p>
                {errorIssues.filter((i) => i.field === 'general').map((e, i) => (
                  <p key={i} className="m-0 pl-5">{pickLoc(e.message, lang)}</p>
                ))}
              </div>
            )}

            {/* Action buttons: Check condition + Solve */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={handleSolve}
                disabled={solving}
                className="min-h-[46px] px-6 rounded-[var(--r-sm)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
              >
                {solving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>{solving ? t(lang, 'custom_solving') : t(lang, 'custom_solve_btn')}</span>
              </button>

              <button
                type="button"
                onClick={handleCheckCondition}
                disabled={checkState === 'checking'}
                className="min-h-[46px] px-5 rounded-[var(--r-sm)] bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--border-strong)] text-sm font-semibold text-[var(--text)] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
              >
                {checkState === 'checking' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
                )}
                <span>
                  {checkState === 'checking' ? t(lang, 'custom_checking') : t(lang, 'custom_check_btn')}
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* RIGHT: Live Preview + What this topic supports + My Tasks */}
      <div className={`${phonePreview ? '' : 'lg:col-span-5 lg:sticky lg:top-6'} space-y-5`}>
        {/* Live Preview: «Что понял решатель» */}
        <section className="lumen-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--text)]">
              {t(lang, 'custom_preview_title')}
            </h2>
            <span
              className={`text-xs font-semibold ${
                errorIssues.length === 0 ? 'text-[var(--ok)]' : 'text-[var(--danger)]'
              }`}
            >
              {errorIssues.length === 0 ? t(lang, 'custom_ready') : t(lang, 'custom_needs_fix')}
            </span>
          </div>

          <dl className="space-y-3 text-sm m-0">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)] mb-1">
                {t(lang, 'solution_given')}
              </dt>
              <dd className="flex flex-wrap gap-1.5 m-0">
                {validation.parsedKnowns.length ? (
                  validation.parsedKnowns.map((k, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--surface-2)] font-mono text-xs text-[var(--text)] inline-flex items-center gap-1"
                    >
                      <MathFormula source={`${k.symbol} = ${k.value}`} size="sm" />
                      {k.unit && <span className="text-[var(--muted)]">{k.unit}</span>}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--muted)]">—</span>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)] mb-1">
                {t(lang, 'solution_find')}
              </dt>
              <dd className="flex flex-wrap gap-1.5 m-0">
                {validation.findSymbols.length ? (
                  validation.findSymbols.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                    >
                      <MathFormula source={s} size="sm" />
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--muted)]">—</span>
                )}
              </dd>
            </div>

            {draft.equations.trim() && (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)] mb-1">
                  {t(lang, 'solution_equations')}
                </dt>
                <dd className="m-0 px-3 py-2 rounded-[var(--r-sm)] bg-[var(--bg-accent)] border border-[var(--border)]">
                  <MathFormula source={draft.equations} size="md" className="text-[var(--text)]" />
                </dd>
              </div>
            )}

            {draft.inequalities.trim() && (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)] mb-1">
                  {t(lang, 'solution_inequalities')}
                </dt>
                <dd className="m-0 px-3 py-2 rounded-[var(--r-sm)] bg-[var(--bg-accent)] border border-[var(--border)]">
                  <MathFormula source={draft.inequalities} size="md" className="text-[var(--text)]" />
                </dd>
              </div>
            )}
          </dl>

          {warningIssues.length > 0 && (
            <div className="pt-3 border-t border-[var(--border)] space-y-1.5">
              {warningIssues.map((w, i) => (
                <p key={i} className="text-xs text-[var(--warn)] flex items-start gap-1.5 m-0">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{pickLoc(w.message, lang)}</span>
                </p>
              ))}
            </div>
          )}
        </section>

        {/* What this topic supports */}
        <section className="lumen-card-flat p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-[var(--text)] inline-flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            <span>{t(lang, 'custom_caps_title')}</span>
          </h2>
          <div className="space-y-1.5">
            {topicRules.map((rule) => (
              <div
                key={rule.id}
                className="px-3 py-2 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <span className="font-medium text-[var(--text)]">{pickLoc(rule.name, lang)}</span>
                <MathFormula source={rule.formula} size="sm" className="text-[var(--accent)]" />
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-[var(--border)] space-y-1">
            {topicVars.slice(0, 6).map((v) => (
              <div key={v.symbol} className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-display italic font-semibold text-[var(--accent)]">
                  {formatPrettySymbol(v.symbol)}
                </span>
                <span className="text-[var(--muted)] text-right">{pickLoc(v.desc, lang)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Saved tasks: «Мои задачи» */}
        <section className="lumen-card-flat p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[var(--text)] inline-flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-[var(--accent)]" />
              <span>{t(lang, 'custom_saved_title')}</span>
              <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                ({savedTasks.length})
              </span>
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportJson}
                title={t(lang, 'custom_export_json')}
                className="min-h-[34px] px-2.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title={t(lang, 'custom_import_json')}
                className="min-h-[34px] px-2.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImportJson}
              />
            </div>
          </div>

          {savedTasks.length === 0 ? (
            <div className="lumen-card-dashed p-4 text-center space-y-1">
              <p className="text-xs text-[var(--muted)]">{t(lang, 'custom_saved_empty')}</p>
            </div>
          ) : (
            <ul className="space-y-2 list-none p-0 m-0">
              {savedTasks.map((item) => {
                const formulaHint =
                  item.equations ||
                  item.inequalities ||
                  item.knowns.map((k) => `${k.symbol} = ${k.value}`).join(', ');
                const confirming = confirmDeleteId === item.id;
                return (
                  <li
                    key={item.id}
                    className="p-3 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-semibold text-xs text-[var(--text)] truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[var(--muted)]">
                          {getTopicNameSimple(item.topic, lang)} · {item.savedAt}
                        </p>
                        {formulaHint && (
                          <div className="pt-0.5">
                            <MathFormula source={formulaHint} size="sm" className="text-[var(--accent)]" />
                          </div>
                        )}
                      </div>
                      {!confirming && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setDraft({ ...item });
                              setShowAllErrors(false);
                              setCheckState('idle');
                            }}
                            className="min-h-[32px] px-2.5 rounded-[var(--r-sm)] bg-[var(--surface-2)] hover:bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)] cursor-pointer"
                          >
                            {t(lang, 'custom_open_btn')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={t(lang, 'custom_delete_btn')}
                            className="w-8 h-8 rounded-[var(--r-sm)] text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {confirming && (
                      <div className="p-2 rounded-[var(--r-sm)] bg-[var(--danger-soft)] flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[var(--danger)]">
                          {t(lang, 'custom_confirm_delete')}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSavedTasks((prev) => prev.filter((x) => x.id !== item.id));
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--danger)] text-white font-semibold cursor-pointer"
                          >
                            {t(lang, 'custom_yes_delete')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] font-medium cursor-pointer"
                          >
                            {t(lang, 'custom_cancel')}
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 lumen-anim-in">
      {/* Header */}
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
          {t(lang, 'custom_eyebrow')}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text)]">
          {t(lang, 'custom_title')}
        </h1>
        <p className="text-[var(--muted)] max-w-[66ch]">{t(lang, 'custom_lead')}</p>
      </header>

      {/* Prototype State Switcher Bar */}
      <div className="lumen-card-flat px-4 py-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            {t(lang, 'custom_states_label')}
          </span>
          <button
            type="button"
            onClick={onToggleDark}
            className="min-h-[32px] px-2.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? t(lang, 'theme_mode_light') : t(lang, 'theme_mode_dark')}</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            ['empty', t(lang, 'custom_st_empty')],
            ['pythagoras', 'a=3, b=4 → c'],
            ['quad', 'x²−5x+6=0'],
            ['ineq', '3x−6>0'],
            ['errors', t(lang, 'custom_st_errors')],
            ['checking', t(lang, 'custom_st_check')],
            ['solve_ok', t(lang, 'custom_st_solve')],
            ['unsolved', t(lang, 'custom_st_unsolved')],
            ['saved_empty', t(lang, 'custom_st_saved_empty')],
            ['saved_list', t(lang, 'custom_st_saved_list')],
            ['saved_delete', t(lang, 'custom_st_saved_del')],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyDemoState(key)}
              className="min-h-[32px] px-2.5 rounded-[var(--r-sm)] bg-[var(--surface-2)] hover:bg-[var(--accent-soft)] border border-[var(--border)] hover:border-[var(--accent)] text-[11px] font-medium text-[var(--text)] cursor-pointer transition-colors"
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setPhonePreview((p) => {
                const next = !p;
                if (next) setShowKeypad(true);
                return next;
              });
            }}
            className={`min-h-[32px] px-2.5 rounded-[var(--r-sm)] border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
              phonePreview
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span>390 px + ⌨</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="px-4 py-2.5 rounded-[var(--r-sm)] bg-[var(--ok-soft)] border border-[var(--ok)]/40 text-xs font-semibold text-[var(--ok)]">
          {toast}
        </div>
      )}

      {/* Either full responsive layout OR 390px phone preview frame */}
      {phonePreview ? (
        <div className="flex justify-center py-2">
          <div className="w-[390px] max-w-full border-2 border-[var(--border-strong)] rounded-[24px] p-3 bg-[var(--bg)] shadow-[var(--shadow-2)] space-y-3">
            <div className="flex items-center justify-between px-2 py-1 text-[11px] font-mono text-[var(--muted)]">
              <span>390 px</span>
              <span>#/custom</span>
            </div>
            {worksheetBody}
          </div>
        </div>
      ) : (
        worksheetBody
      )}
    </div>
  );
}
