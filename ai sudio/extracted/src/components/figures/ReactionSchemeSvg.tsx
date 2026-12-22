import type { ReactionSchemeSpec } from '../../types/lumen';

interface Props {
  spec: ReactionSchemeSpec;
  highlightedIds?: Set<string>;
}

export function ReactionSchemeSvg({ spec, highlightedIds }: Props) {
  const hasFilter = Boolean(highlightedIds && highlightedIds.size > 0);
  const blockW = 78;
  const blockH = 54;
  const arrowGap = 52;
  const leftCount = spec.reactants.length;
  const rightCount = spec.products.length;
  const plusGap = 24;
  const leftWidth = leftCount * blockW + Math.max(0, leftCount - 1) * plusGap;
  const rightWidth = rightCount * blockW + Math.max(0, rightCount - 1) * plusGap;
  const totalContentW = leftWidth + arrowGap + rightWidth;
  const startX = Math.max(20, (440 - totalContentW) / 2);
  const rowY = 58;

  return (
    <svg
      viewBox="0 0 440 245"
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id="rx-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* Title equation */}
      <text x="220" y="26" textAnchor="middle" fontSize="14.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
        {spec.equation}
      </text>

      {/* Reactant blocks */}
      {spec.reactants.map((item, i) => {
        const x = startX + i * (blockW + plusGap);
        const isHi = highlightedIds?.has(item.id) ?? false;
        return (
          <g key={item.id} opacity={hasFilter && !isHi ? 0.35 : 1}>
            <rect
              x={x}
              y={rowY}
              width={blockW}
              height={blockH}
              rx="10"
              fill={isHi ? 'var(--highlight-soft)' : 'var(--surface)'}
              stroke={isHi ? 'var(--highlight)' : 'var(--ink-line)'}
              strokeWidth={isHi ? 2.4 : 1.6}
            />
            <text x={x + blockW / 2} y={rowY + 26} textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
              {item.coeff > 1 ? `${item.coeff}` : ''}
              {item.formula}
            </text>
            {item.label && (
              <text x={x + blockW / 2} y={rowY + 43} textAnchor="middle" fontSize="9.5" fill="var(--muted)">
                {item.label}
              </text>
            )}
            {i < leftCount - 1 && (
              <text x={x + blockW + plusGap / 2} y={rowY + 32} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--muted)">
                +
              </text>
            )}
          </g>
        );
      })}

      {/* Reaction arrow */}
      <g>
        <line
          x1={startX + leftWidth + 8}
          y1={rowY + blockH / 2}
          x2={startX + leftWidth + arrowGap - 10}
          y2={rowY + blockH / 2}
          stroke="var(--accent)"
          strokeWidth="2.4"
          markerEnd="url(#rx-arr)"
        />
        {spec.conditionLabel && (
          <text x={startX + leftWidth + arrowGap / 2} y={rowY + 14} textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--accent)">
            {spec.conditionLabel}
          </text>
        )}
      </g>

      {/* Product blocks */}
      {spec.products.map((item, i) => {
        const x = startX + leftWidth + arrowGap + i * (blockW + plusGap);
        const isHi = highlightedIds?.has(item.id) ?? false;
        return (
          <g key={item.id} opacity={hasFilter && !isHi ? 0.35 : 1}>
            <rect
              x={x}
              y={rowY}
              width={blockW}
              height={blockH}
              rx="10"
              fill={isHi ? 'var(--highlight-soft)' : 'var(--accent-soft)'}
              stroke={isHi ? 'var(--highlight)' : 'var(--accent)'}
              strokeWidth={isHi ? 2.4 : 1.7}
            />
            <text x={x + blockW / 2} y={rowY + 26} textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--accent)">
              {item.coeff > 1 ? `${item.coeff}` : ''}
              {item.formula}
            </text>
            {item.label && (
              <text x={x + blockW / 2} y={rowY + 43} textAnchor="middle" fontSize="9.5" fill="var(--muted)">
                {item.label}
              </text>
            )}
            {i < rightCount - 1 && (
              <text x={x + blockW + plusGap / 2} y={rowY + 32} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--muted)">
                +
              </text>
            )}
          </g>
        );
      })}

      {/* Atom conservation table (independent verification C/D) */}
      <g transform="translate(46, 138)">
        <rect x="0" y="0" width="348" height={26 + spec.atomBalance.length * 20} rx="9" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
        <text x="16" y="18" fontSize="10" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)">
          ELEMENT
        </text>
        <text x="150" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)">
          LEFT
        </text>
        <text x="225" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)">
          RIGHT
        </text>
        <text x="315" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)">
          STATUS
        </text>
        {spec.atomBalance.map((row, idx) => {
          const y = 38 + idx * 20;
          return (
            <g key={row.element}>
              <line x1="10" y1={y - 13} x2="338" y2={y - 13} stroke="var(--border)" strokeWidth="0.9" />
              <text x="24" y={y} fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
                {row.element}
              </text>
              <text x="150" y={y} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
                {row.left}
              </text>
              <text x="225" y={y} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
                {row.right}
              </text>
              <text
                x="315"
                y={y}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill={row.balanced ? 'var(--ok)' : 'var(--danger)'}
              >
                {row.balanced ? '✓ =' : '✕ ≠'}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
