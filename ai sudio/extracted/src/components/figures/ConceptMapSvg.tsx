import { CONCEPTS_BY_ID } from '../../engine/knowledge';
import { pickLoc, t } from '../../i18n/translations';
import type { ConceptSpec, Lang } from '../../types/lumen';

interface Props {
  concept: ConceptSpec;
  lang: Lang;
  onSelectConcept: (id: string) => void;
}

export function ConceptMapSvg({ concept, lang, onSelectConcept }: Props) {
  const prereqs = concept.prerequisites
    .map((id) => CONCEPTS_BY_ID.get(id))
    .filter((c): c is ConceptSpec => Boolean(c));
  const related = concept.related
    .map((id) => CONCEPTS_BY_ID.get(id))
    .filter((c): c is ConceptSpec => Boolean(c));

  const maxSide = Math.max(prereqs.length, related.length, 1);
  const rowH = 52;
  const H = Math.max(150, maxSide * rowH + 54);
  const W = 580;
  const nodeW = 152;
  const nodeH = 38;
  const colLeftX = 16;
  const colMidX = W / 2 - nodeW / 2;
  const colRightX = W - nodeW - 16;
  const midY = H / 2;

  const yPos = (idx: number, count: number) => {
    const span = (count - 1) * rowH;
    return midY - span / 2 + idx * rowH;
  };

  const trunc = (s: string, max = 18) => (s.length > max ? s.slice(0, max - 1) + '…' : s);

  return (
    <div className="overflow-x-auto pb-1">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto min-w-[460px] select-none"
        role="img"
        aria-label={t(lang, 'concepts_map_title')}
      >
        <defs>
          <marker id="cm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink-line-soft)" />
          </marker>
        </defs>

        {/* Column headers */}
        <text x={colLeftX + nodeW / 2} y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)">
          {t(lang, 'concepts_prereq')}
        </text>
        <text x={colRightX + nodeW / 2} y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)">
          {t(lang, 'concepts_related')}
        </text>

        {/* Edges from prereqs to center */}
        {prereqs.map((p, i) => {
          const py = yPos(i, prereqs.length);
          return (
            <path
              key={`ep-${p.id}`}
              d={`M ${colLeftX + nodeW + 2} ${py} C ${colLeftX + nodeW + 30} ${py}, ${colMidX - 30} ${midY}, ${colMidX - 4} ${midY}`}
              fill="none"
              stroke="var(--ink-line-soft)"
              strokeWidth="1.4"
              markerEnd="url(#cm-arrow)"
            />
          );
        })}

        {/* Edges from center to related */}
        {related.map((r, i) => {
          const ry = yPos(i, related.length);
          return (
            <path
              key={`er-${r.id}`}
              d={`M ${colMidX + nodeW + 2} ${midY} C ${colMidX + nodeW + 30} ${midY}, ${colRightX - 30} ${ry}, ${colRightX - 4} ${ry}`}
              fill="none"
              stroke="var(--ink-line-soft)"
              strokeWidth="1.4"
              strokeDasharray="4 3"
              markerEnd="url(#cm-arrow)"
            />
          );
        })}

        {/* Left nodes (Prerequisites) */}
        {prereqs.map((p, i) => {
          const py = yPos(i, prereqs.length);
          return (
            <g
              key={p.id}
              className="fig-interactive"
              role="button"
              tabIndex={0}
              onClick={() => onSelectConcept(p.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectConcept(p.id);
                }
              }}
            >
              <rect x={colLeftX} y={py - nodeH / 2} width={nodeW} height={nodeH} rx="9" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.3" />
              <text x={colLeftX + nodeW / 2} y={py + 4} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--text)">
                {trunc(pickLoc(p.title, lang))}
              </text>
            </g>
          );
        })}

        {/* Center node (Current concept) */}
        <g>
          <rect x={colMidX} y={midY - (nodeH + 10) / 2} width={nodeW} height={nodeH + 10} rx="11" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" />
          <text x={colMidX + nodeW / 2} y={midY + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">
            {trunc(pickLoc(concept.title, lang), 17)}
          </text>
        </g>

        {/* Right nodes (Related) */}
        {related.map((r, i) => {
          const ry = yPos(i, related.length);
          return (
            <g
              key={r.id}
              className="fig-interactive"
              role="button"
              tabIndex={0}
              onClick={() => onSelectConcept(r.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectConcept(r.id);
                }
              }}
            >
              <rect x={colRightX} y={ry - nodeH / 2} width={nodeW} height={nodeH} rx="9" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.3" />
              <text x={colRightX + nodeW / 2} y={ry + 4} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--text)">
                {trunc(pickLoc(r.title, lang))}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
