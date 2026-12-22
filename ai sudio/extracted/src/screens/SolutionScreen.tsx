import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  GitBranch,
  PenLine,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { CONCEPTS_BY_ID } from '../engine/knowledge';
import { solveCase } from '../engine/solver';
import type { ExtendedSolutionResult } from '../engine/customSolver';
import { getTopicLabel, pickLoc, t } from '../i18n/translations';
import type { Depth, Lang, VerificationLevel } from '../types/lumen';
import { FigureViewport } from '../components/figures/FigureViewport';
import { SolutionMapSvg } from '../components/figures/SolutionMapSvg';
import { MathFormula } from '../components/MathFormula';

interface Props {
  caseId: string;
  customSolution?: ExtendedSolutionResult | null;
  lang: Lang;
  onBack: () => void;
  onOpenTrain: (caseId: string) => void;
  onOpenConcept: (conceptId: string) => void;
}

export function SolutionScreen({
  caseId,
  customSolution,
  lang,
  onBack,
  onOpenTrain,
  onOpenConcept,
}: Props) {
  const [depth, setDepth] = useState<Depth>('detailed');
  const [activeStepId, setActiveStepId] = useState<number | null>(1);
  const [activeMethodIdx, setActiveMethodIdx] = useState(0);
  const [activePerspective, setActivePerspective] = useState<'plain' | 'why' | 'visual' | 'dimensions' | 'backcheck'>('plain');
  const [deepenedSteps, setDeepenedSteps] = useState<Record<number, boolean>>({});
  const [showMap, setShowMap] = useState(true);
  const [showMobileFig, setShowMobileFig] = useState(true);
  const [showChecksDetail, setShowChecksDetail] = useState(false);
  const [activeLevelTip, setActiveLevelTip] = useState<VerificationLevel | null>(null);
  const [showParamEditor, setShowParamEditor] = useState(false);
  const [paramOverrides, setParamOverrides] = useState<Record<string, number>>({});

  const baseSolution = useMemo<ExtendedSolutionResult | null>(
    () =>
      customSolution ??
      solveCase(caseId, Object.keys(paramOverrides).length ? paramOverrides : undefined),
    [caseId, customSolution, paramOverrides]
  );

  const solution = useMemo<ExtendedSolutionResult | null>(() => {
    if (!baseSolution) return null;
    if (!baseSolution.methods || baseSolution.methods.length === 0) return baseSolution;
    const picked = baseSolution.methods[activeMethodIdx] ?? baseSolution.methods[0];
    return {
      ...baseSolution,
      steps: picked.steps,
      figure: picked.figure !== undefined ? picked.figure : baseSolution.figure,
    };
  }, [baseSolution, activeMethodIdx]);

  if (!solution) {
    return (
      <div className="lumen-card p-8 text-center space-y-3">
        <p className="text-[var(--muted)]">{t(lang, 'tasks_empty')}</p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-5 rounded-[10px] bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold cursor-pointer"
        >
          {t(lang, 'solution_back')}
        </button>
      </div>
    );
  }

  const isUnsolved = solution.status === 'not_solved';
  const activeStep = solution.steps.find((s) => s.step_id === activeStepId) ?? null;

  const highlightedIds = useMemo(() => {
    const set = new Set<string>();
    if (!solution.figure || !activeStep) return set;
    const links = solution.figure.step_links?.[activeStep.step_id] ?? activeStep.visual_elements;
    links.forEach((id) => set.add(id));
    return set;
  }, [activeStep, solution.figure]);

  const handleElementClick = (elId: string) => {
    // Jump to the first step that references this diagram element
    const match = solution.steps.find(
      (s) =>
        s.visual_elements.includes(elId) ||
        (solution.figure?.step_links?.[s.step_id] ?? []).includes(elId)
    );
    if (match) {
      setActiveStepId(match.step_id);
      document.getElementById(`lumen-step-${match.step_id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  };

  const handleMapSelectStep = (stepId: number) => {
    setActiveStepId(stepId);
    document.getElementById(`lumen-step-${stepId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  const levelInfo = (lvl: VerificationLevel) => {
    switch (lvl) {
      case 'A':
        return { title: t(lang, 'solution_level_a_title'), desc: t(lang, 'solution_level_a_desc') };
      case 'B':
        return { title: t(lang, 'solution_level_b_title'), desc: t(lang, 'solution_level_b_desc') };
      case 'C':
        return { title: t(lang, 'solution_level_c_title'), desc: t(lang, 'solution_level_c_desc') };
      case 'D':
        return { title: t(lang, 'solution_level_d_title'), desc: t(lang, 'solution_level_d_desc') };
    }
  };

  const failureReasonText = (code?: string) => {
    if (code === 'no_applicable_rule') return t(lang, 'reason_no_applicable_rule');
    if (code === 'contradiction') return t(lang, 'reason_contradiction');
    if (code === 'no_real_roots') return t(lang, 'reason_no_real_roots');
    return code ?? '';
  };

  const hasOverrides = Object.keys(paramOverrides).length > 0;

  return (
    <div className="space-y-6 lumen-anim-in">
      {/* Header & Breadcrumb */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(lang, 'solution_back')}</span>
        </button>

        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-[var(--accent)]">
              {getTopicLabel(lang, solution.model.topic)}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[var(--text)]">
              {pickLoc(solution.title, lang)}
            </h1>
          </div>

          {!isUnsolved && !customSolution && (
            <button
              type="button"
              onClick={() => onOpenTrain(caseId)}
              className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--surface)] hover:bg-[var(--accent-soft)] border border-[var(--border-strong)] hover:border-[var(--accent)] text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PenLine className="w-4 h-4" />
              <span>{t(lang, 'solution_train_cta')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Given / Equations / Inequalities / Find card + optional Live Parameter Editor */}
      <section className="lumen-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)]">
              {solution.model.equations?.length
                ? t(lang, 'solution_equations')
                : solution.model.inequalities?.length
                  ? t(lang, 'solution_inequalities')
                  : t(lang, 'solution_given')}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {solution.model.knowns.map((k) => (
                <span
                  key={k.symbol}
                  className="px-3 py-1 rounded-[8px] bg-[var(--surface-2)] font-mono text-sm text-[var(--text)] tabular-nums"
                >
                  {k.symbol} = {k.value}
                </span>
              ))}
              {solution.model.equations?.map((eq, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-[var(--r-sm)] bg-[var(--surface-2)] text-[var(--text)]"
                >
                  <MathFormula source={eq} size="sm" />
                </span>
              ))}
              {solution.model.inequalities?.map((iq, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-[var(--r-sm)] bg-[var(--surface-2)] text-[var(--text)]"
                >
                  <MathFormula source={iq} size="sm" />
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-6">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)]">
                {t(lang, 'solution_find')}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {solution.model.requested_outputs.map((out) => (
                  <span
                    key={out}
                    className="px-3 py-1 rounded-[8px] bg-[var(--accent-soft)] font-mono text-sm font-semibold text-[var(--accent)]"
                  >
                    {out}
                  </span>
                ))}
              </div>
            </div>

            {solution.editableParams.length > 0 && (
              <button
                type="button"
                onClick={() => setShowParamEditor((v) => !v)}
                className="min-h-[38px] px-3 py-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-2)] text-xs font-medium text-[var(--text)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer self-end"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{t(lang, 'solution_edit_params')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live parametric sliders */}
        {showParamEditor && solution.editableParams.length > 0 && (
          <div className="pt-4 border-t border-[var(--border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[var(--muted)]">{t(lang, 'solution_live_recalc')}</p>
              {hasOverrides && (
                <button
                  type="button"
                  onClick={() => setParamOverrides({})}
                  className="text-xs font-medium text-[var(--accent)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t(lang, 'solution_reset_params')}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {solution.editableParams.map((p) => (
                <label key={p.symbol} className="block space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[var(--text)]">{p.symbol}</span>
                    <span className="font-mono text-[var(--accent)] font-bold tabular-nums">
                      {p.value}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={p.value}
                    onChange={(e) =>
                      setParamOverrides((prev) => ({
                        ...prev,
                        [p.symbol]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[var(--accent)] cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Answer card with verification seal + A-D levels with tooltips */}
      <section
        className={`lumen-card overflow-hidden ${
          isUnsolved ? 'border-t-2 border-t-[var(--danger)]' : 'border-t-2 border-t-[var(--ok)]'
        }`}
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)]">
                {t(lang, 'solution_answer')}
              </p>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                {pickLoc(solution.answerText, lang)}
              </p>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold border whitespace-nowrap shrink-0 ${
                isUnsolved
                  ? 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/40'
                  : 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok)]/40'
              }`}
            >
              {isUnsolved ? (
                <AlertCircle className="w-3.5 h-3.5" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>
                {isUnsolved ? t(lang, 'status_not_solved') : t(lang, 'status_verified')}
              </span>
            </div>
          </div>

          {!isUnsolved ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
                <span className="tabular-nums">
                  {t(lang, 'solution_checks', {
                    passed: solution.verification.passed_count,
                    total: solution.verification.total_count,
                  })}
                </span>
                <div className="flex items-center gap-1.5" role="group" aria-label="Verification levels">
                  {(['A', 'B', 'C', 'D'] as VerificationLevel[]).map((lvl) => {
                    const passed = solution.verification.levels_passed.includes(lvl);
                    const info = levelInfo(lvl);
                    const selected = activeLevelTip === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        title={`${info.title}: ${info.desc}`}
                        onClick={() => setActiveLevelTip(selected ? null : lvl)}
                        className={`w-8 h-8 rounded-[8px] font-mono text-xs font-bold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[var(--ok)] text-[var(--accent-ink)] border-[var(--ok)]'
                            : passed
                              ? 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok)]/50 hover:bg-[var(--ok)]/20'
                              : 'bg-[var(--surface-2)] text-[var(--muted)] border-[var(--border)]'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setShowChecksDetail((v) => !v)}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                >
                  {showChecksDetail
                    ? t(lang, 'solution_checks_hide')
                    : t(lang, 'solution_checks_details')}
                </button>
              </div>

              {activeLevelTip && (
                <div className="p-3 rounded-[10px] bg-[var(--surface-2)] text-xs text-[var(--text)]">
                  <strong className="font-semibold">{levelInfo(activeLevelTip).title}.</strong>{' '}
                  <span className="text-[var(--muted)]">{levelInfo(activeLevelTip).desc}</span>
                </div>
              )}

              {showChecksDetail && (
                <ul className="space-y-2 pt-2 border-t border-[var(--border)] list-none p-0 m-0">
                  {solution.verification.checks.map((chk) => (
                    <li
                      key={chk.id}
                      className="flex items-start gap-2.5 text-xs text-[var(--text)]"
                    >
                      <span className="font-mono font-bold text-[var(--ok)] shrink-0 mt-0.5">
                        ✓ {chk.level}
                      </span>
                      <div>
                        <span className="font-semibold">{pickLoc(chk.label, lang)}:</span>{' '}
                        <span className="text-[var(--muted)]">{pickLoc(chk.detail, lang)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <p className="text-[var(--text)]">
                {solution.missingHint
                  ? pickLoc(solution.missingHint, lang)
                  : t(lang, 'solution_not_solved_text')}
              </p>
              {solution.verification.failure_reason && (
                <p className="text-xs font-mono text-[var(--danger)]">
                  {t(lang, 'solution_failure_reason', {
                    reason: failureReasonText(solution.verification.failure_reason),
                  })}
                </p>
              )}
              <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text)]">
                  {t(lang, 'solution_next_steps_title')}
                </p>
                <ul className="list-disc list-inside text-xs text-[var(--muted)] space-y-1 m-0 p-0">
                  <li>{t(lang, 'solution_next_1')}</li>
                  <li>{t(lang, 'solution_next_2')}</li>
                  <li>{t(lang, 'solution_next_3')}</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Collapsible Solution Map (always available for solved & unsolved stop-map!) */}
      <section className="lumen-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowMap((v) => !v)}
          className="w-full px-5 py-3 flex items-center justify-between gap-2 text-left hover:bg-[var(--surface-2)]/50 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[var(--text)]">
            <GitBranch className="w-4 h-4 text-[var(--accent)]" />
            {t(lang, 'solution_map_title')}
          </span>
          <span className="text-xs text-[var(--muted)] inline-flex items-center gap-1">
            {showMap ? t(lang, 'solution_map_toggle_hide') : t(lang, 'solution_map_toggle_show')}
            {showMap ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>
        {showMap && (
          <div className="px-4 pb-4 pt-1 border-t border-[var(--border)]">
            <SolutionMapSvg
              solution={solution}
              lang={lang}
              activeStepId={activeStepId}
              onSelectStep={handleMapSelectStep}
            />
          </div>
        )}
      </section>

      {/* Main two-column walkthrough + sticky interactive figure (LUMEN_03 §6.5) */}
      {!isUnsolved && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Diagram column (top collapsible on mobile, sticky right on desktop) */}
          <div className="lg:col-span-5 lg:order-2 lg:sticky lg:top-6 space-y-2">
            {/* Mobile collapse toggle */}
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setShowMobileFig((v) => !v)}
                className="w-full min-h-[44px] px-4 rounded-[10px] lumen-card-flat flex items-center justify-between text-sm font-semibold text-[var(--text)] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[var(--accent)]" />
                  {showMobileFig ? t(lang, 'solution_fig_hide') : t(lang, 'solution_fig_show')}
                </span>
                {showMobileFig ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
            <div className={`${showMobileFig ? 'block' : 'hidden'} lg:block`}>
              <FigureViewport
                figure={solution.figure}
                lang={lang}
                highlightedIds={highlightedIds}
                onElementClick={handleElementClick}
              />
              {solution.figure && (
                <p className="text-[11px] text-[var(--muted)] px-1 mt-1.5">
                  {t(lang, 'solution_fig_click_hint')}
                </p>
              )}
            </div>
          </div>

          {/* Steps column */}
          <div className="lg:col-span-7 lg:order-1 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-[var(--text)]">
                {t(lang, 'solution_steps_title')}
              </h2>
              {/* Depth switch */}
              <div
                className="inline-flex items-center p-1 rounded-[10px] bg-[var(--surface)] border border-[var(--border)]"
                role="tablist"
                aria-label={t(lang, 'depth_label')}
              >
                {(['short', 'detailed', 'deep'] as Depth[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="tab"
                    aria-selected={depth === d}
                    onClick={() => setDepth(d)}
                    className={`min-h-[34px] px-3 py-1 rounded-[7px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      depth === d
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {t(lang, `depth_${d}` as 'depth_short' | 'depth_detailed' | 'depth_deep')}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Method switcher ("Способ") + Depth switch */}
            {baseSolution?.methods && baseSolution.methods.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
                  {t(lang, 'solution_method_label')}
                </span>
                <div className="inline-flex flex-wrap items-center p-1 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] gap-1">
                  {baseSolution.methods.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setActiveMethodIdx(idx);
                        setActiveStepId(m.steps[0]?.step_id ?? 1);
                      }}
                      className={`min-h-[34px] px-3 py-1 rounded-[var(--r-sm)] text-xs font-semibold transition-colors cursor-pointer ${
                        activeMethodIdx === idx
                          ? 'bg-[var(--highlight)] text-white dark:text-[#14110C]'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {pickLoc(m.label, lang)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Optional "Другой взгляд" perspectives card */}
            {baseSolution?.perspectives && baseSolution.perspectives.length > 0 && (
              <section className="lumen-card-flat p-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                  {t(lang, 'solution_perspectives_title')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {baseSolution.perspectives.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePerspective(p.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-[var(--r-sm)] text-xs font-semibold border transition-colors cursor-pointer ${
                        activePerspective === p.id
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                          : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {pickLoc(p.label, lang)}
                    </button>
                  ))}
                </div>
                {(() => {
                  const chosen =
                    baseSolution.perspectives.find((p) => p.id === activePerspective) ??
                    baseSolution.perspectives[0];
                  return (
                    <div className="text-sm text-[var(--text)] leading-relaxed space-y-2 pt-1 border-t border-[var(--border)]">
                      <p className="m-0">{pickLoc(chosen.text, lang)}</p>
                      {chosen.formula && (
                        <div className="px-3 py-1.5 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] inline-block">
                          <MathFormula source={chosen.formula} size="sm" className="text-[var(--accent)]" />
                        </div>
                      )}
                    </div>
                  );
                })()}
              </section>
            )}

            <div className="space-y-4">
              {solution.steps.map((step) => {
                const isActive = activeStepId === step.step_id;
                const isDeep = depth === 'deep' || Boolean(deepenedSteps[step.step_id]);
                const stepLinks =
                  solution.figure?.step_links?.[step.step_id] ?? step.visual_elements;
                return (
                  <article
                    key={step.step_id}
                    id={`lumen-step-${step.step_id}`}
                    onClick={() => setActiveStepId(step.step_id)}
                    className={`lumen-card p-5 space-y-4 transition-colors cursor-pointer ${
                      isActive ? 'border-[var(--highlight)] ring-1 ring-[var(--highlight)]/25' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`w-8 h-8 rounded-[8px] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums ${
                          isActive
                            ? 'bg-[var(--highlight)] text-white dark:text-[#14110C]'
                            : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        }`}
                      >
                        {step.step_id}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-lg font-semibold text-[var(--text)]">
                            {pickLoc(step.title, lang)}
                          </h3>
                          {isActive && stepLinks.length > 0 && (
                            <span className="text-[11px] font-semibold text-[var(--highlight)]">
                              {t(lang, 'solution_step_highlight_hint')}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[var(--muted)]">{pickLoc(step.short, lang)}</p>
                      </div>
                    </div>

                    {depth !== 'short' && (
                      <dl className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-x-4 gap-y-2.5 text-sm pt-2 border-t border-[var(--border)] m-0">
                        {pickLoc(step.what, lang) && (
                          <>
                            <dt className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[var(--muted)] pt-0.5">
                              {t(lang, 'field_what')}
                            </dt>
                            <dd className="text-[var(--text)] m-0">{pickLoc(step.what, lang)}</dd>
                          </>
                        )}
                        {pickLoc(step.why, lang) && (
                          <>
                            <dt className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[var(--muted)] pt-0.5">
                              {t(lang, 'field_why')}
                            </dt>
                            <dd className="text-[var(--text)] m-0 leading-relaxed">
                              {pickLoc(step.why, lang)}
                            </dd>
                          </>
                        )}
                        {step.formula && (
                          <>
                            <dt className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[var(--muted)] pt-1">
                              {t(lang, 'field_formula')}
                            </dt>
                            <dd className="m-0">
                              <span className="inline-block px-2.5 py-1.5 rounded-[var(--r-sm)] bg-[var(--surface-2)] text-[var(--text)]">
                                <MathFormula source={step.formula} size="sm" />
                              </span>
                            </dd>
                          </>
                        )}
                        {step.substitution && (
                          <>
                            <dt className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[var(--muted)] pt-1">
                              {t(lang, 'field_substitution')}
                            </dt>
                            <dd className="m-0">
                              <span className="inline-block px-2.5 py-1.5 rounded-[var(--r-sm)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)] tabular-nums">
                                <MathFormula source={step.substitution} size="sm" />
                              </span>
                            </dd>
                          </>
                        )}
                        <dt className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[var(--muted)] pt-0.5">
                          {t(lang, 'field_result')}
                        </dt>
                        <dd className="text-[var(--text)] font-medium m-0">
                          {pickLoc(step.result_text, lang)}
                        </dd>
                      </dl>
                    )}

                    {/* Deepening section */}
                    {depth !== 'deep' && step.micro_steps.length > 0 && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeepenedSteps((prev) => ({
                              ...prev,
                              [step.step_id]: !prev[step.step_id],
                            }));
                          }}
                          className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>
                            {deepenedSteps[step.step_id]
                              ? t(lang, 'solution_step_collapse')
                              : t(lang, 'solution_step_deepen')}
                          </span>
                        </button>
                      </div>
                    )}

                    {isDeep && (step.deep_intro || step.micro_steps.length > 0) && (
                      <div className="p-4 rounded-[12px] bg-[var(--bg-accent)] border border-[var(--border)] space-y-3">
                        {step.deep_intro && (
                          <p className="text-sm text-[var(--text)] font-medium">
                            {pickLoc(step.deep_intro, lang)}
                          </p>
                        )}
                        {step.micro_steps.length > 0 && (
                          <ol className="space-y-1.5 text-sm text-[var(--muted)] list-decimal list-inside m-0 p-0">
                            {step.micro_steps.map((ms, i) => (
                              <li key={i}>{pickLoc(ms, lang)}</li>
                            ))}
                          </ol>
                        )}
                        {step.concept_ids.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {step.concept_ids.map((cid) => {
                              const c = CONCEPTS_BY_ID.get(cid);
                              if (!c) return null;
                              return (
                                <button
                                  key={cid}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenConcept(cid);
                                  }}
                                  className="px-3 py-1.5 rounded-[8px] bg-[var(--surface)] border border-[var(--border-strong)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--accent)] cursor-pointer"
                                >
                                  {pickLoc(c.title, lang)} →
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Prerequisite & related concepts */}
      {(solution.prereqConceptIds.length > 0 || solution.relatedConceptIds.length > 0) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {solution.prereqConceptIds.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-[var(--text)]">
                {t(lang, 'solution_prereq_title')}
              </h2>
              <div className="space-y-2">
                {solution.prereqConceptIds.slice(0, 4).map((cid) => {
                  const c = CONCEPTS_BY_ID.get(cid);
                  if (!c) return null;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onOpenConcept(cid)}
                      className="w-full lumen-card-flat p-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
                    >
                      <p className="font-semibold text-sm text-[var(--accent)]">
                        {pickLoc(c.title, lang)}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">
                        {pickLoc(c.definition, lang)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {solution.relatedConceptIds.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-[var(--text)]">
                {t(lang, 'solution_related_title')}
              </h2>
              <div className="space-y-2">
                {solution.relatedConceptIds.slice(0, 4).map((cid) => {
                  const c = CONCEPTS_BY_ID.get(cid);
                  if (!c) return null;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onOpenConcept(cid)}
                      className="w-full lumen-card-flat p-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
                    >
                      <p className="font-semibold text-sm text-[var(--accent)]">
                        {pickLoc(c.title, lang)}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">
                        {pickLoc(c.definition, lang)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
