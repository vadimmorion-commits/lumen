import type { CircuitSpec, ElementRole } from '../../types/lumen';

interface Props {
  spec: CircuitSpec;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
}

function strokeOf(roles: ElementRole[] | undefined, isHi: boolean, isErr: boolean, hasFilter: boolean) {
  if (isErr) return 'var(--danger)';
  if (isHi) return 'var(--highlight)';
  if (hasFilter) return 'var(--ink-line-soft)';
  if (roles?.includes('target')) return 'var(--accent)';
  if (roles?.includes('aux')) return 'var(--ink-line-aux)';
  return 'var(--ink-line)';
}

export function CircuitSvg({ spec, highlightedIds, errorIds, onElementClick }: Props) {
  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);

  return (
    <svg
      viewBox="0 0 420 260"
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Wires */}
      {spec.wires.map((w) => {
        const isHi = highlightedIds?.has(w.id) ?? false;
        const isErr = errorIds?.has(w.id) ?? false;
        return (
          <path
            key={w.id}
            d={w.d}
            fill="none"
            stroke={strokeOf(w.roles, isHi, isErr, Boolean(hasFilter))}
            strokeWidth={isHi || isErr ? 3 : 2}
            strokeDasharray={w.dashed ? '5 4' : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={hasFilter && !isHi && !isErr ? 0.36 : 1}
          />
        );
      })}

      {/* Current direction arrows */}
      {(spec.currentArrows ?? []).map((ca) => {
        const isHi = highlightedIds?.has(ca.id) ?? false;
        const col = isHi ? 'var(--highlight)' : 'var(--accent)';
        const path =
          ca.dir === 'right'
            ? `M ${ca.x - 5} ${ca.y - 4} L ${ca.x + 4} ${ca.y} L ${ca.x - 5} ${ca.y + 4}`
            : ca.dir === 'left'
              ? `M ${ca.x + 5} ${ca.y - 4} L ${ca.x - 4} ${ca.y} L ${ca.x + 5} ${ca.y + 4}`
              : ca.dir === 'up'
                ? `M ${ca.x - 4} ${ca.y + 5} L ${ca.x} ${ca.y - 4} L ${ca.x + 4} ${ca.y + 5}`
                : `M ${ca.x - 4} ${ca.y - 5} L ${ca.x} ${ca.y + 4} L ${ca.x + 4} ${ca.y - 5}`;
        return (
          <g key={ca.id}>
            <path d={path} fill="none" stroke={col} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            {ca.label && (
              <text
                x={ca.x}
                y={ca.dir === 'right' || ca.dir === 'left' ? ca.y - 10 : ca.y + 4}
                dx={ca.dir === 'up' || ca.dir === 'down' ? 20 : 0}
                fill={col}
                fontSize="11"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                textAnchor="middle"
              >
                {ca.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Circuit components */}
      {spec.components.map((c) => {
        const isHi = highlightedIds?.has(c.id) ?? false;
        const isErr = errorIds?.has(c.id) ?? false;
        const col = strokeOf(c.roles, isHi, isErr, Boolean(hasFilter));
        const clickProps = onElementClick
          ? { onClick: () => onElementClick(c.id), className: 'fig-interactive' }
          : {};

        if (c.type === 'node') {
          return <circle key={c.id} cx={c.x} cy={c.y} r="4.2" fill={col} />;
        }

        if (c.type === 'battery') {
          return (
            <g key={c.id} transform={`translate(${c.x},${c.y})`} opacity={hasFilter && !isHi && !isErr ? 0.36 : 1} {...clickProps}>
              <rect x="-10" y="-22" width="20" height="44" fill="var(--fig-bg)" />
              {/* Long positive plate & short thick negative plate */}
              <line x1="-6" y1="-18" x2="-6" y2="18" stroke={col} strokeWidth="2" />
              <line x1="6" y1="-10" x2="6" y2="10" stroke={col} strokeWidth="3.6" />
              <text x="-14" y="-12" fontSize="11" fontWeight="700" fill={col} fontFamily="var(--font-mono)" textAnchor="middle">
                +
              </text>
              <text x="14" y="-12" fontSize="11" fontWeight="700" fill="var(--muted)" fontFamily="var(--font-mono)" textAnchor="middle">
                −
              </text>
              {c.label && (
                <text x="0" y="34" fontSize="11.5" fontWeight="700" fill={col} fontFamily="var(--font-mono)" textAnchor="middle">
                  {c.label}
                </text>
              )}
            </g>
          );
        }

        if (c.type === 'resistor') {
          const isH = c.horizontal !== false;
          return (
            <g key={c.id} transform={`translate(${c.x},${c.y})`} opacity={hasFilter && !isHi && !isErr ? 0.36 : 1} {...clickProps}>
              {isH ? (
                <rect
                  x="-32"
                  y="-12"
                  width="64"
                  height="24"
                  rx="2"
                  fill="var(--surface)"
                  stroke={col}
                  strokeWidth={isHi || isErr ? 2.8 : 2}
                />
              ) : (
                <rect
                  x="-12"
                  y="-30"
                  width="24"
                  height="60"
                  rx="2"
                  fill="var(--surface)"
                  stroke={col}
                  strokeWidth={isHi || isErr ? 2.8 : 2}
                />
              )}
              {c.label && (
                <text
                  x={0}
                  y={isH ? 4 : 4}
                  fontSize="11"
                  fontWeight="700"
                  fill={col}
                  fontFamily="var(--font-mono)"
                  textAnchor="middle"
                >
                  {c.label}
                </text>
              )}
              {c.sublabel && (
                <text
                  x={isH ? 0 : 28}
                  y={isH ? -18 : 4}
                  fontSize="11"
                  fontWeight="600"
                  fill="var(--muted)"
                  fontFamily="var(--font-mono)"
                  textAnchor={isH ? 'middle' : 'start'}
                >
                  {c.sublabel}
                </text>
              )}
            </g>
          );
        }

        // Ammeter / Voltmeter circle
        const sym = c.type === 'ammeter' ? 'A' : 'V';
        return (
          <g key={c.id} transform={`translate(${c.x},${c.y})`} opacity={hasFilter && !isHi && !isErr ? 0.36 : 1} {...clickProps}>
            <circle cx="0" cy="0" r="18" fill="var(--surface)" stroke={col} strokeWidth={isHi || isErr ? 2.8 : 2} />
            <text x="0" y="5" fontSize="14" fontWeight="700" fill={col} fontFamily="var(--font-display)" textAnchor="middle">
              {sym}
            </text>
            {c.label && (
              <text x="0" y="-24" fontSize="11" fontWeight="700" fill={col} fontFamily="var(--font-mono)" textAnchor="middle" paintOrder="stroke" stroke="var(--fig-bg)" strokeWidth="4">
                {c.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
