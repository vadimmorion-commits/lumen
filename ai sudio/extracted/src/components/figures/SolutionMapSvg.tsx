import type { Lang, SolutionResult } from '../../types/lumen';
import { pickLoc, t } from '../../i18n/translations';

interface Props {
  solution: SolutionResult;
  lang: Lang;
  activeStepId: number | null;
  onSelectStep: (stepId: number) => void;
}

export function SolutionMapSvg({ solution, lang, activeStepId, onSelectStep }: Props) {
  const isUnsolved = solution.status === 'not_solved';
  const nodeW = 128;
  const nodeH = 54;
  const gap = 36;
  const padX = 18;
  const yCenter = 48;

  if (isUnsolved) {
    // Visual stop-map for unsolved problems (LUMEN_03 §2.6)
    const totalW = padX * 2 + nodeW * 3 + gap * 2;
    const givenSummary = solution.model.knowns.map((k) => `${k.symbol}=${k.value}`).join(', ') || '—';
    const targetSummary = solution.model.requested_outputs.join(', ') || '?';
    return (
      <svg
        viewBox={`0 0 ${totalW} 104`}
        className="w-full h-auto select-none"
        role="img"
        aria-label={t(lang, 'solution_not_solved_text')}
      >
        <defs>
          <marker id="sm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink-line-soft)" />
          </marker>
        </defs>
        {/* Node 1: Given */}
        <rect x={padX} y={yCenter - nodeH / 2} width={nodeW} height={nodeH} rx="10" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.4" />
        <text x={padX + nodeW / 2} y={yCenter - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)">
          {t(lang, 'solution_map_given')}
        </text>
        <text x={padX + nodeW / 2} y={yCenter + 12} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
          {givenSummary}
        </text>

        <line x1={padX + nodeW + 3} y1={yCenter} x2={padX + nodeW + gap - 5} y2={yCenter} stroke="var(--ink-line-soft)" strokeWidth="1.6" markerEnd="url(#sm-arrow)" />

        {/* Node 2: Stopped / Missing rule */}
        <rect x={padX + nodeW + gap} y={yCenter - nodeH / 2} width={nodeW} height={nodeH} rx="10" fill="var(--danger-soft)" stroke="var(--danger)" strokeWidth="1.6" strokeDasharray="5 3" />
        <text x={padX + nodeW + gap + nodeW / 2} y={yCenter - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--danger)">
          ✕ {t(lang, 'solution_map_stopped')}
        </text>
        <text x={padX + nodeW + gap + nodeW / 2} y={yCenter + 12} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text)">
          {t(lang, 'solution_map_missing')}
        </text>

        <line x1={padX + (nodeW + gap) * 2 - gap + nodeW + 3} y1={yCenter} x2={padX + (nodeW + gap) * 2 - 5} y2={yCenter} stroke="var(--danger)" strokeWidth="1.4" strokeDasharray="4 4" />

        {/* Node 3: Target unreachable */}
        <rect x={padX + (nodeW + gap) * 2} y={yCenter - nodeH / 2} width={nodeW} height={nodeH} rx="10" fill="var(--bg-accent)" stroke="var(--border-strong)" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x={padX + (nodeW + gap) * 2 + nodeW / 2} y={yCenter - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)">
          {t(lang, 'solution_map_goal')}
        </text>
        <text x={padX + (nodeW + gap) * 2 + nodeW / 2} y={yCenter + 12} textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--muted)">
          {targetSummary} = ?
        </text>
      </svg>
    );
  }

  const nodeCount = solution.steps.length + 2; // Given + steps + Answer
  const totalW = padX * 2 + nodeW * nodeCount + gap * (nodeCount - 1);
  const givenText =
    solution.model.knowns.length > 0
      ? solution.model.knowns.map((k) => `${k.symbol}=${k.value}`).join(' ')
      : solution.model.equations?.[0] ?? solution.model.inequalities?.[0] ?? '—';
  const shortGiven = givenText.length > 16 ? givenText.slice(0, 15) + '…' : givenText;
  const rawAns = pickLoc(solution.answerText, lang);
  const shortAns = rawAns.length > 16 ? rawAns.slice(0, 15) + '…' : rawAns;

  return (
    <div className="overflow-x-auto pb-1">
      <svg
        viewBox={`0 0 ${totalW} 104`}
        className="w-full h-auto min-w-[420px] select-none"
        role="img"
        aria-label={t(lang, 'solution_map_title')}
      >
        <defs>
          <marker id="sm-arrow-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink-line-soft)" />
          </marker>
        </defs>

        {/* Given node */}
        <g>
          <rect x={padX} y={yCenter - nodeH / 2} width={nodeW} height={nodeH} rx="10" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.3" />
          <text x={padX + nodeW / 2} y={yCenter - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)">
            {t(lang, 'solution_map_given')}
          </text>
          <text x={padX + nodeW / 2} y={yCenter + 11} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)" fill="var(--text)">
            {shortGiven}
          </text>
        </g>

        {/* Step nodes */}
        {solution.steps.map((step, i) => {
          const x = padX + (nodeW + gap) * (i + 1);
          const isActive = activeStepId === step.step_id;
          const statusGlyph =
            step.verification_status === 'passed' ? '✓' : step.verification_status === 'warning' ? '!' : '✕';
          const statusCol =
            step.verification_status === 'passed' ? 'var(--ok)' : step.verification_status === 'warning' ? 'var(--warn)' : 'var(--danger)';
          const shortTitle = pickLoc(step.title, lang);
          const label = shortTitle.length > 15 ? shortTitle.slice(0, 14) + '…' : shortTitle;
          return (
            <g key={step.step_id}>
              <line
                x1={x - gap + 2}
                y1={yCenter}
                x2={x - 4}
                y2={yCenter}
                stroke="var(--ink-line-soft)"
                strokeWidth="1.6"
                markerEnd="url(#sm-arrow-ok)"
              />
              <g
                className="fig-interactive"
                role="button"
                tabIndex={0}
                onClick={() => onSelectStep(step.step_id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStep(step.step_id);
                  }
                }}
              >
                <rect
                  x={x}
                  y={yCenter - nodeH / 2}
                  width={nodeW}
                  height={nodeH}
                  rx="10"
                  fill={isActive ? 'var(--highlight-soft)' : 'var(--surface)'}
                  stroke={isActive ? 'var(--highlight)' : statusCol}
                  strokeWidth={isActive ? 2.2 : 1.5}
                />
                <text x={x + nodeW / 2} y={yCenter - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill={isActive ? 'var(--highlight)' : statusCol}>
                  {statusGlyph} {t(lang, 'solution_step_n', { n: step.step_id })}
                </text>
                <text x={x + nodeW / 2} y={yCenter + 11} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text)">
                  {label}
                </text>
              </g>
            </g>
          );
        })}

        {/* Answer node */}
        {(() => {
          const x = padX + (nodeW + gap) * (solution.steps.length + 1);
          return (
            <g>
              <line
                x1={x - gap + 2}
                y1={yCenter}
                x2={x - 4}
                y2={yCenter}
                stroke="var(--ink-line-soft)"
                strokeWidth="1.6"
                markerEnd="url(#sm-arrow-ok)"
              />
              <rect x={x} y={yCenter - nodeH / 2} width={nodeW} height={nodeH} rx="10" fill="var(--ok-soft)" stroke="var(--ok)" strokeWidth="1.7" />
              <text x={x + nodeW / 2} y={yCenter - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ok)">
                ✓ {t(lang, 'solution_map_answer')}
              </text>
              <text x={x + nodeW / 2} y={yCenter + 11} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
                {shortAns}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
