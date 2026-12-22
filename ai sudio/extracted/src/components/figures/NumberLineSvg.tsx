import type { NumberLineSpec } from '../../types/lumen';

interface Props {
  spec: NumberLineSpec;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
}

export function NumberLineSvg({ spec, highlightedIds, errorIds, onElementClick }: Props) {
  const W = 440;
  const H = 165;
  const padL = 32;
  const padR = 36;
  const axisY = 88;
  const span = Math.max(spec.max - spec.min, 1);
  const sx = (v: number) => padL + ((v - spec.min) / span) * (W - padL - padR);
  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);

  const ticks: number[] = [];
  for (let v = Math.ceil(spec.min); v <= Math.floor(spec.max); v += spec.step) ticks.push(v);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern
          id="lumen-nl-hatch"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--accent)" strokeWidth="2" strokeOpacity="0.55" />
        </pattern>
        <pattern
          id="lumen-nl-hatch-hi"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="7" stroke="var(--highlight)" strokeWidth="2.4" strokeOpacity="0.85" />
        </pattern>
      </defs>

      {spec.expressionLabel && (
        <text
          x={W / 2}
          y="24"
          textAnchor="middle"
          fill="var(--text)"
          fontSize="13"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          {spec.expressionLabel}
        </text>
      )}

      {/* Hatched solution intervals */}
      {spec.intervals.map((iv) => {
        const x1 = iv.from === null ? padL - 6 : sx(iv.from);
        const x2 = iv.to === null ? W - padR + 4 : sx(iv.to);
        const isHi = highlightedIds?.has(iv.id) ?? false;
        const isErr = errorIds?.has(iv.id) ?? false;
        const col = isErr ? 'var(--danger)' : isHi ? 'var(--highlight)' : 'var(--accent)';
        return (
          <g
            key={iv.id}
            opacity={hasFilter && !isHi ? 0.32 : 1}
            className={onElementClick ? 'fig-interactive' : undefined}
            onClick={onElementClick ? () => onElementClick(iv.id) : undefined}
          >
            <rect
              x={x1}
              y={axisY - 22}
              width={Math.max(4, x2 - x1)}
              height={22}
              fill={isHi ? 'url(#lumen-nl-hatch-hi)' : 'url(#lumen-nl-hatch)'}
            />
            <line x1={x1} y1={axisY} x2={x2} y2={axisY} stroke={col} strokeWidth={isHi ? 5 : 4} strokeLinecap="round" />
            {iv.label && (
              <text
                x={(x1 + x2) / 2}
                y={axisY + 48}
                fill={col}
                fontSize="11.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                textAnchor="middle"
              >
                {iv.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Sign regions (+ / −) */}
      {(spec.signRegions ?? []).map((sr, i) => {
        const x1 = sr.from === null ? padL : sx(sr.from);
        const x2 = sr.to === null ? W - padR : sx(sr.to);
        const cx = (x1 + x2) / 2;
        return (
          <text
            key={i}
            x={cx}
            y={axisY - 32}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fontFamily="var(--font-mono)"
            fill={sr.sign === '+' ? 'var(--ok)' : 'var(--muted)'}
          >
            {sr.sign}
          </text>
        );
      })}

      {/* Main axis */}
      <g stroke="var(--ink-line)" strokeWidth="2">
        <line x1={padL - 8} y1={axisY} x2={W - padR + 14} y2={axisY} />
        <path d={`M ${W - padR + 6} ${axisY - 5} L ${W - padR + 14} ${axisY} L ${W - padR + 6} ${axisY + 5}`} fill="none" />
      </g>
      <text x={W - 14} y={axisY + 5} fill="var(--text)" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)">
        {spec.variable}
      </text>

      {/* Ticks */}
      {ticks.map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1={axisY - 5} x2={sx(v)} y2={axisY + 5} stroke="var(--ink-line-soft)" strokeWidth="1.2" />
          <text x={sx(v)} y={axisY + 22} textAnchor="middle" fontSize="10.5" fill="var(--muted)" fontFamily="var(--font-mono)">
            {v}
          </text>
        </g>
      ))}

      {/* Endpoints (hollow for strict, filled for inclusive) */}
      {spec.points.map((pt) => {
        const px = sx(pt.value);
        const isHi = highlightedIds?.has(pt.id) ?? false;
        const isErr = errorIds?.has(pt.id) ?? false;
        const col = isErr ? 'var(--danger)' : isHi ? 'var(--highlight)' : 'var(--accent)';
        return (
          <g
            key={pt.id}
            className={onElementClick ? 'fig-interactive' : undefined}
            onClick={onElementClick ? () => onElementClick(pt.id) : undefined}
          >
            <circle
              cx={px}
              cy={axisY}
              r={isHi || isErr ? 7.5 : 6.2}
              fill={pt.inclusive ? col : 'var(--fig-bg)'}
              stroke={col}
              strokeWidth="2.5"
            />
          </g>
        );
      })}
    </svg>
  );
}
