import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { GOLDEN_CASES } from '../engine/knowledge';
import { getCaseFigureKind } from '../engine/figureBuilder';
import { checkPracticeAnswer, getCaseTitle, solveCase } from '../engine/solver';
import { getTopicLabel, pickLoc, t } from '../i18n/translations';
import type { Lang } from '../types/lumen';
import { FigureKindIcon } from '../components/figures/SubjectIcons';
import { FigureViewport } from '../components/figures/FigureViewport';

interface Props {
  lang: Lang;
  caseId: string | null;
  onSelectTask: (id: string | null) => void;
  onOpenSolution: (id: string) => void;
}

export function PracticeScreen({ lang, caseId, onSelectTask, onOpenSolution }: Props) {
  const [stepIdx, setStepIdx] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [answer, setAnswer] = useState('');
  const [ruleInput, setRuleInput] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'empty' | 'correct' | 'incorrect'>('none');
  const [finished, setFinished] = useState(false);
  const [paramOverrides, setParamOverrides] = useState<Record<string, number>>({});

  const solvableCases = useMemo(
    () => GOLDEN_CASES.filter((c) => c.expected_status !== 'not_solved'),
    []
  );

  const solution = useMemo(() => {
    if (!caseId) return null;
    return solveCase(caseId, Object.keys(paramOverrides).length ? paramOverrides : undefined);
  }, [caseId, paramOverrides]);

  const resetSession = (keepParams = false) => {
    setStepIdx(0);
    setHintLevel(0);
    setAnswer('');
    setRuleInput('');
    setFeedback('none');
    setFinished(false);
    if (!keepParams) setParamOverrides({});
  };

  if (!caseId || !solution || solution.steps.length === 0) {
    return (
      <div className="space-y-6 lumen-anim-in">
        <header className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text)]">
            {t(lang, 'train_title')}
          </h1>
          <p className="text-[var(--muted)] max-w-[65ch]">{t(lang, 'train_lead')}</p>
        </header>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[var(--text)]">
            {t(lang, 'train_pick_title')}
          </h2>
          <p className="text-sm text-[var(--muted)]">{t(lang, 'train_pick_lead')}</p>
          <ul className="space-y-2 list-none p-0 m-0">
            {solvableCases.map((item, idx) => {
              const fk = getCaseFigureKind(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      resetSession(false);
                      onSelectTask(item.id);
                    }}
                    className="w-full lumen-card px-5 py-3.5 text-left flex items-center justify-between gap-4 hover:border-[var(--accent)] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-xs text-[var(--muted)] w-6 shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--text)] truncate group-hover:text-[var(--accent)]">
                          {pickLoc(getCaseTitle(item), lang)}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                          <span>{getTopicLabel(lang, item.model.topic)}</span>
                          {fk && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                                <FigureKindIcon kind={fk} size={13} />
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] shrink-0" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  const currentStep = solution.steps[Math.min(stepIdx, solution.steps.length - 1)];
  const hints: string[] = [
    pickLoc(currentStep.short, lang),
    currentStep.formula
      ? `${t(lang, 'field_formula')}: ${currentStep.formula}`
      : pickLoc(currentStep.what, lang),
    pickLoc(currentStep.why, lang) || currentStep.substitution,
  ].filter(Boolean);

  const stepLinks =
    solution.figure?.step_links?.[currentStep.step_id] ?? currentStep.visual_elements;
  const activeSet = useMemo(() => {
    const s = new Set<string>();
    if (feedback !== 'incorrect') stepLinks.forEach((id) => s.add(id));
    return s;
  }, [feedback, stepLinks]);
  const errorSet = useMemo(() => {
    const s = new Set<string>();
    if (feedback === 'incorrect') stepLinks.forEach((id) => s.add(id));
    return s;
  }, [feedback, stepLinks]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() && !ruleInput.trim()) {
      setFeedback('empty');
      return;
    }
    const ok = checkPracticeAnswer(currentStep, answer, ruleInput);
    setFeedback(ok ? 'correct' : 'incorrect');
  };

  const handleNext = () => {
    if (stepIdx + 1 >= solution.steps.length) {
      setFinished(true);
    } else {
      setStepIdx((i) => i + 1);
      setHintLevel(0);
      setAnswer('');
      setRuleInput('');
      setFeedback('none');
    }
  };

  return (
    <div className="space-y-6 lumen-anim-in">
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => onSelectTask(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(lang, 'train_pick_title')}</span>
        </button>
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[var(--accent)]">
            {getTopicLabel(lang, solution.model.topic)}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[var(--text)]">
            {pickLoc(solution.title, lang)}
          </h1>
        </div>
      </div>

      {/* Two-column layout: persistent live figure + practice workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live SVG figure + interactive parameter controls */}
        <div className="lg:col-span-5 lg:order-2 space-y-4">
          <FigureViewport
            figure={solution.figure}
            lang={lang}
            highlightedIds={activeSet}
            errorIds={errorSet}
          />
          {feedback === 'incorrect' && (
            <p className="text-xs font-semibold text-[var(--danger)] flex items-center gap-1.5 px-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {t(lang, 'train_fig_error_note')}
            </p>
          )}

          {solution.editableParams.length > 0 && (
            <div className="lumen-card p-4 space-y-3">
              <div>
                <p className="font-display text-sm font-semibold text-[var(--text)]">
                  {t(lang, 'train_params_title')}
                </p>
                <p className="text-xs text-[var(--muted)]">{t(lang, 'train_params_hint')}</p>
              </div>
              <div className="space-y-3">
                {solution.editableParams.map((p) => (
                  <label key={p.symbol} className="block space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[var(--text)]">
                        {p.symbol}
                      </span>
                      <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                        {p.value}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={p.min}
                      max={p.max}
                      step={p.step}
                      value={p.value}
                      onChange={(e) => {
                        setParamOverrides((prev) => ({
                          ...prev,
                          [p.symbol]: Number(e.target.value),
                        }));
                        setFeedback('none');
                        setFinished(false);
                      }}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive step workspace */}
        <div className="lg:col-span-7 lg:order-1">
          {finished ? (
            <div className="lumen-card p-6 space-y-4 border-t-2 border-t-[var(--ok)]">
              <div className="flex items-center gap-2 text-[var(--ok)]">
                <CheckCircle2 className="w-6 h-6" />
                <h2 className="font-display text-2xl font-semibold text-[var(--text)]">
                  {t(lang, 'train_complete_title')}
                </h2>
              </div>
              <p className="text-sm text-[var(--muted)]">{t(lang, 'train_complete_text')}</p>
              <p className="font-mono text-2xl font-bold text-[var(--text)] tabular-nums">
                {pickLoc(solution.answerText, lang)}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenSolution(caseId)}
                  className="min-h-[44px] px-5 rounded-[10px] bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold cursor-pointer"
                >
                  {t(lang, 'train_back_to_task')}
                </button>
                <button
                  type="button"
                  onClick={() => resetSession(true)}
                  className="min-h-[44px] px-4 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t(lang, 'train_reset_btn')}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCheck} className="lumen-card p-5 sm:p-6 space-y-5">
              {/* Progress indicator */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                  <span className="font-semibold">
                    {t(lang, 'train_step_of', {
                      n: stepIdx + 1,
                      total: solution.steps.length,
                    })}
                  </span>
                  <span className="font-mono text-[var(--accent)]">
                    {solution.model.knowns.map((k) => `${k.symbol}=${k.value}`).join(' · ')}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all duration-200"
                    style={{
                      width: `${((stepIdx + (feedback === 'correct' ? 1 : 0.15)) / solution.steps.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-semibold text-[var(--text)]">
                  {pickLoc(currentStep.title, lang)}
                </h2>
                <p className="text-sm text-[var(--muted)]">{t(lang, 'train_prompt')}</p>
              </div>

              {/* Progressive hints */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={hintLevel >= hints.length}
                  onClick={() => setHintLevel((h) => Math.min(hints.length, h + 1))}
                  className="min-h-[40px] px-4 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--accent-soft)] disabled:opacity-60 text-sm font-medium text-[var(--text)] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-default"
                >
                  <Lightbulb className="w-4 h-4 text-[var(--accent)]" />
                  <span>
                    {hintLevel >= hints.length
                      ? t(lang, 'train_hints_done')
                      : t(lang, 'train_hint_btn', { level: hintLevel + 1, max: hints.length })}
                  </span>
                </button>

                {hintLevel > 0 && (
                  <div className="space-y-2">
                    {hints.slice(0, hintLevel).map((hText, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-[10px] bg-[var(--bg-accent)] border border-[var(--border)] text-sm text-[var(--text)]"
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)] block mb-0.5">
                          {t(lang, 'train_hint_label', { level: i + 1 })}
                        </span>
                        {hText}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1.5 block">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    {t(lang, 'train_answer_label')}
                  </span>
                  <input
                    type="text"
                    value={answer}
                    onChange={(e) => {
                      setAnswer(e.target.value);
                      if (feedback !== 'none') setFeedback('none');
                    }}
                    placeholder={t(lang, 'train_answer_placeholder')}
                    className="w-full min-h-[44px] px-3.5 rounded-[10px] bg-[var(--surface)] border border-[var(--border-strong)] focus:border-[var(--accent)] text-sm font-mono text-[var(--text)] outline-none"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    {t(lang, 'train_rule_label')}
                  </span>
                  <input
                    type="text"
                    value={ruleInput}
                    onChange={(e) => {
                      setRuleInput(e.target.value);
                      if (feedback !== 'none') setFeedback('none');
                    }}
                    placeholder={t(lang, 'train_rule_placeholder')}
                    className="w-full min-h-[44px] px-3.5 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] text-sm font-mono text-[var(--text)] outline-none"
                  />
                </label>
              </div>

              {/* Feedback banner */}
              {feedback === 'empty' && (
                <p className="text-sm text-[var(--danger)]">{t(lang, 'train_empty_error')}</p>
              )}
              {feedback === 'incorrect' && (
                <div className="p-3 rounded-[10px] bg-[var(--danger-soft)] border border-[var(--danger)]/40 text-sm text-[var(--danger)] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{t(lang, 'train_incorrect')}</span>
                </div>
              )}
              {feedback === 'correct' && (
                <div className="p-3 rounded-[10px] bg-[var(--ok-soft)] border border-[var(--ok)]/40 text-sm text-[var(--ok)] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t(lang, 'train_correct')}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
                <div className="flex items-center gap-2.5">
                  {feedback !== 'correct' ? (
                    <button
                      type="submit"
                      className="min-h-[44px] px-6 rounded-[10px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {t(lang, 'train_check_btn')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="min-h-[44px] px-6 rounded-[10px] bg-[var(--ok)] text-white dark:text-[#14110C] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{t(lang, 'train_next_btn')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenSolution(caseId)}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {t(lang, 'train_reveal_btn')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
