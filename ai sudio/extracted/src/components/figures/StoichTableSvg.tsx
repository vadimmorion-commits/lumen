import type { StoichTableSpec } from '../../types/lumen';

interface Props {
  spec: StoichTableSpec;
  highlightedIds?: Set<string>;
}

const fmt = (n: number) => (Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : n.toFixed(2));

export function StoichTableSvg({ spec, highlightedIds }: Props) {
  const barMaxW = 164;
  const barX = 112;
  const rowStartY = 66;
  const rowH = 56;
  const scale = (v: number) => Math.max(0, (v / Math.max(spec.maxVal, 0.1)) * barMaxW);

  return (
    <svg
      viewBox="0 0 430 250"
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      <text x="215" y="25" textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
        {spec.equation}
      </text>

      {/* Column headers */}
      <text x="24" y="49" fontSize="10" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)">
        SPECIES
      </text>
      <text x={barX} y="49" fontSize="10" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)">
        BEFORE / USED / LEFT
      </text>
      <text x="398" y="49" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)">
        FINAL
      </text>

      {spec.rows.map((row, idx) => {
        const y = rowStartY + idx * rowH;
        const isHi = highlightedIds?.has(row.id) ?? false;
        const initW = scale(row.initial);
        const usedW = scale(row.used);
        const finW = scale(row.final);
        return (
          <g key={row.id}>
            <line x1="20" y1={y - 8} x2="410" y2={y - 8} stroke="var(--border)" strokeWidth="1" />
            <text x="24" y={y + 18} fontSize="14" fontWeight="700" fontFamily="var(--font-mono)" fill={row.isProduct ? 'var(--ok)' : row.isLimiting ? 'var(--accent)' : 'var(--text)'}>
              {row.formula}
            </text>
            <text x="24" y={y + 33} fontSize="9.5" fontWeight="600" fill={row.isLimiting ? 'var(--accent)' : row.isProduct ? 'var(--ok)' : 'var(--muted)'}>
              {row.isLimiting ? '★ LIMIT' : row.isProduct ? '→ PROD' : 'EXCESS'}
            </text>

            {/* Track */}
            <rect x={barX} y={y + 6} width={barMaxW} height="22" rx="5" fill="var(--surface-2)" />

            {row.isProduct ? (
              <rect
                x={barX}
                y={y + 6}
                width={finW}
                height="22"
                rx="5"
                fill={isHi ? 'var(--highlight)' : 'var(--ok)'}
                fillOpacity="0.82"
              />
            ) : (
              <>
                {/* Initial ghost */}
                <rect x={barX} y={y + 6} width={initW} height="22" rx="5" fill="var(--border-strong)" fillOpacity="0.45" />
                {/* Consumed bar */}
                <rect
                  x={barX}
                  y={y + 6}
                  width={usedW}
                  height="22"
                  rx="5"
                  fill={isHi ? 'var(--highlight)' : row.isLimiting ? 'var(--accent)' : 'var(--ink-line-soft)'}
                  fillOpacity="0.85"
                />
              </>
            )}

            <text x="398" y={y + 17} textAnchor="end" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
              {fmt(row.final)} {row.unit}
            </text>
            <text x="398" y={y + 32} textAnchor="end" fontSize="9.5" fontFamily="var(--font-mono)" fill="var(--muted)">
              {row.isProduct ? `+${fmt(row.final)}` : `${fmt(row.initial)} → −${fmt(row.used)}`}
            </text>
          </g>
        );
      })}

      {/* Summary footer */}
      <text x="215" y="240" textAnchor="middle" fontSize="10.5" fontWeight="600" fontFamily="var(--font-mono)" fill="var(--muted)">
        LIMIT: {spec.limitingFormula}  ·  PRODUCT: {spec.productFormula}
      </text>
    </svg>
  );
}
