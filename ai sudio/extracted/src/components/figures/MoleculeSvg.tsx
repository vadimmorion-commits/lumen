import type { MoleculeSpec } from '../../types/lumen';

interface Props {
  spec: MoleculeSpec;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
}

function atomColor(el: string): { fill: string; stroke: string; text: string } {
  switch (el) {
    case 'O':
      return { fill: 'var(--danger-soft)', stroke: 'var(--danger)', text: 'var(--danger)' };
    case 'H':
      return { fill: 'var(--surface)', stroke: 'var(--ink-line)', text: 'var(--text)' };
    case 'C':
      return { fill: 'var(--surface-2)', stroke: 'var(--ink-line)', text: 'var(--text)' };
    case 'Na':
      return { fill: 'var(--highlight-soft)', stroke: 'var(--highlight)', text: 'var(--highlight)' };
    case 'Cl':
      return { fill: 'var(--ok-soft)', stroke: 'var(--ok)', text: 'var(--ok)' };
    default:
      return { fill: 'var(--accent-soft)', stroke: 'var(--accent)', text: 'var(--accent)' };
  }
}

export function MoleculeSvg({ spec, highlightedIds, errorIds, onElementClick }: Props) {
  const atomMap = new Map(spec.atoms.map((a) => [a.id, a]));
  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);

  return (
    <svg
      viewBox="0 0 420 265"
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Top formula header */}
      <text x="210" y="26" textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
        {spec.formula}
        {spec.geometryLabel ? `  ·  ${spec.geometryLabel}` : ''}
      </text>

      {/* Bond angle arc */}
      {spec.angleArc && (() => {
        const v = atomMap.get(spec.angleArc.vertexId);
        const a = atomMap.get(spec.angleArc.aId);
        const b = atomMap.get(spec.angleArc.bId);
        if (!v || !a || !b) return null;
        const r = spec.angleArc.radius ?? 46;
        const a1 = Math.atan2(a.y - v.y, a.x - v.x);
        const a2 = Math.atan2(b.y - v.y, b.x - v.x);
        const sx = v.x + Math.cos(a1) * r;
        const sy = v.y + Math.sin(a1) * r;
        const ex = v.x + Math.cos(a2) * r;
        const ey = v.y + Math.sin(a2) * r;
        const mid = (a1 + a2) / 2;
        const diff = Math.abs(a2 - a1);
        const sweep = a2 > a1 ? (diff > Math.PI ? 0 : 1) : diff > Math.PI ? 1 : 0;
        return (
          <g opacity={hasFilter && !highlightedIds?.has(spec.angleArc.id) ? 0.35 : 1}>
            <path
              d={`M ${sx} ${sy} A ${r} ${r} 0 0 ${sweep} ${ex} ${ey}`}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <text
              x={v.x + Math.cos(mid) * (r + 16)}
              y={v.y + Math.sin(mid) * (r + 16) + 4}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              fill="var(--accent)"
            >
              {spec.angleArc.label}
            </text>
          </g>
        );
      })()}

      {/* Bonds (single, double, wedge, dash) */}
      {spec.bonds.map((b) => {
        const a1 = atomMap.get(b.from);
        const a2 = atomMap.get(b.to);
        if (!a1 || !a2) return null;
        const dx = a2.x - a1.x;
        const dy = a2.y - a1.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const isHi = highlightedIds?.has(b.id) ?? false;
        const isErr = errorIds?.has(b.id) ?? false;
        const col = isErr ? 'var(--danger)' : isHi ? 'var(--highlight)' : 'var(--ink-line)';
        const opacity = hasFilter && !isHi && !isErr ? 0.32 : 1;

        if (b.stereo === 'wedge') {
          const halfW = 7;
          const p1x = a2.x + nx * halfW;
          const p1y = a2.y + ny * halfW;
          const p2x = a2.x - nx * halfW;
          const p2y = a2.y - ny * halfW;
          return (
            <polygon
              key={b.id}
              points={`${a1.x},${a1.y} ${p1x},${p1y} ${p2x},${p2y}`}
              fill={col}
              opacity={opacity}
            />
          );
        }

        if (b.stereo === 'dash') {
          const steps = 6;
          return (
            <g key={b.id} opacity={opacity}>
              {Array.from({ length: steps }, (_, i) => {
                const t = (i + 1.5) / (steps + 2);
                const cx = a1.x + dx * t;
                const cy = a1.y + dy * t;
                const hw = 2 + t * 5;
                return (
                  <line
                    key={i}
                    x1={cx - nx * hw}
                    y1={cy - ny * hw}
                    x2={cx + nx * hw}
                    y2={cy + ny * hw}
                    stroke={col}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          );
        }

        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-4.2, 4.2] : [-6, 0, 6];
        return (
          <g key={b.id} opacity={opacity}>
            {offsets.map((off, idx) => (
              <line
                key={idx}
                x1={a1.x + nx * off}
                y1={a1.y + ny * off}
                x2={a2.x + nx * off}
                y2={a2.y + ny * off}
                stroke={col}
                strokeWidth={isHi ? 3.2 : 2.3}
                strokeLinecap="round"
              />
            ))}
            {b.label && (
              <text
                x={(a1.x + a2.x) / 2 + nx * 16}
                y={(a1.y + a2.y) / 2 + ny * 16 + 4}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-mono)"
                fill="var(--muted)"
              >
                {b.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Atoms + lone pairs + partial charges */}
      {spec.atoms.map((atom) => {
        const r = atom.radius ?? (atom.element === 'H' ? 20 : 25);
        const isHi = highlightedIds?.has(atom.id) ?? false;
        const isErr = errorIds?.has(atom.id) ?? false;
        const st = atomColor(atom.element);
        const stroke = isErr ? 'var(--danger)' : isHi ? 'var(--highlight)' : st.stroke;
        return (
          <g
            key={atom.id}
            transform={`translate(${atom.x}, ${atom.y})`}
            opacity={hasFilter && !isHi && !isErr ? 0.36 : 1}
            className={onElementClick ? 'fig-interactive' : undefined}
            onClick={onElementClick ? () => onElementClick(atom.id) : undefined}
          >
            {/* Lone electron pairs */}
            {(atom.lonePairs ?? []).map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const px = Math.cos(rad) * (r + 9);
              const py = Math.sin(rad) * (r + 9);
              const tx = -Math.sin(rad) * 4;
              const ty = Math.cos(rad) * 4;
              return (
                <g key={idx}>
                  <circle cx={px + tx} cy={py + ty} r="2.2" fill="var(--accent)" />
                  <circle cx={px - tx} cy={py - ty} r="2.2" fill="var(--accent)" />
                </g>
              );
            })}
            <circle cx="0" cy="0" r={r} fill={st.fill} stroke={stroke} strokeWidth={isHi || isErr ? 3 : 2} />
            <text
              x="0"
              y="5.5"
              textAnchor="middle"
              fontSize={atom.element === 'H' ? '15' : '17'}
              fontWeight="700"
              fontFamily="var(--font-display)"
              fill={isHi ? 'var(--highlight)' : st.text}
            >
              {atom.element}
            </text>
            {atom.charge && (
              <text
                x={r - 2}
                y={-r + 5}
                textAnchor="start"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--accent)"
              >
                {atom.charge}
              </text>
            )}
          </g>
        );
      })}

      {spec.dipoleLabel && (
        <text x="210" y="246" textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)" fill="var(--muted)">
          {spec.dipoleLabel}
        </text>
      )}
    </svg>
  );
}
