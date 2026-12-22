import type { ElementRole, OpticsRaySpec } from '../../types/lumen';

interface Props {
  spec: OpticsRaySpec;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
}

function colFor(roles: ElementRole[] | undefined, isHi: boolean, isErr: boolean, hasFilter: boolean) {
  if (isErr) return 'var(--danger)';
  if (isHi) return 'var(--highlight)';
  if (hasFilter) return 'var(--ink-line-soft)';
  if (roles?.includes('target')) return 'var(--accent)';
  if (roles?.includes('error')) return 'var(--danger)';
  if (roles?.includes('aux')) return 'var(--ink-line-aux)';
  return 'var(--ink-line)';
}

export function OpticsRaySvg({ spec, highlightedIds, errorIds, onElementClick }: Props) {
  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);
  const cx = 210;
  const cy = 138;

  return (
    <svg
      viewBox="0 0 420 276"
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id="opt-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent)" />
        </marker>
        <marker id="opt-obj" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-line)" />
        </marker>
        <marker id="opt-img" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--highlight)" />
        </marker>
      </defs>

      {spec.mode === 'lens' && (
        <g>
          {/* Principal optical axis */}
          <line x1="16" y1={cy} x2="404" y2={cy} stroke="var(--ink-line-soft)" strokeWidth="1.3" strokeDasharray="6 4" />
          {/* Converging lens symbol (double-headed vertical arrow) */}
          <line x1={cx} y1={28} x2={cx} y2={248} stroke="var(--ink-line)" strokeWidth="2.4" />
          <path d={`M ${cx - 8} 38 L ${cx} 26 L ${cx + 8} 38`} fill="none" stroke="var(--ink-line)" strokeWidth="2" />
          <path d={`M ${cx - 8} 238 L ${cx} 250 L ${cx + 8} 238`} fill="none" stroke="var(--ink-line)" strokeWidth="2" />
          {/* Focal points F and 2F */}
          {spec.focalPx && [1, 2].map((mult) => (
            <g key={mult}>
              <circle cx={cx - spec.focalPx! * mult} cy={cy} r="3" fill="var(--ink-line)" />
              <circle cx={cx + spec.focalPx! * mult} cy={cy} r="3" fill="var(--ink-line)" />
              <text x={cx - spec.focalPx! * mult} y={cy + 16} textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="var(--font-display)" fontStyle="italic" fill="var(--muted)">
                {mult === 1 ? 'F' : '2F'}
              </text>
              <text x={cx + spec.focalPx! * mult} y={cy + 16} textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="var(--font-display)" fontStyle="italic" fill="var(--muted)">
                {mult === 1 ? "F'" : "2F'"}
              </text>
            </g>
          ))}
          {/* Object AB */}
          {spec.objectDistPx && spec.objectHeightPx && (
            <g>
              <line
                x1={cx - spec.objectDistPx}
                y1={cy}
                x2={cx - spec.objectDistPx}
                y2={cy - spec.objectHeightPx}
                stroke="var(--ink-line)"
                strokeWidth="2.6"
                markerEnd="url(#opt-obj)"
              />
              <text x={cx - spec.objectDistPx - 6} y={cy - spec.objectHeightPx - 8} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-display)" fill="var(--text)">
                B
              </text>
              <text x={cx - spec.objectDistPx - 8} y={cy + 15} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="var(--font-display)" fill="var(--text)">
                A
              </text>
            </g>
          )}
          {/* Image A'B' */}
          {spec.imageDistPx !== undefined && spec.imageDistPx !== null && spec.imageHeightPx !== undefined && spec.imageHeightPx !== null && (
            <g>
              <line
                x1={cx + spec.imageDistPx}
                y1={cy}
                x2={cx + spec.imageDistPx}
                y2={cy - spec.imageHeightPx}
                stroke="var(--highlight)"
                strokeWidth="2.8"
                strokeDasharray={spec.imageDistPx < 0 ? '4 3' : undefined}
                markerEnd="url(#opt-img)"
              />
              <text
                x={cx + spec.imageDistPx}
                y={spec.imageHeightPx < 0 ? cy - spec.imageHeightPx + 15 : cy - spec.imageHeightPx - 10}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="var(--font-display)"
                fill="var(--highlight)"
              >
                B'
              </text>
            </g>
          )}
        </g>
      )}

      {spec.mode === 'snell' && (
        <g>
          {/* Medium 2 shaded region */}
          <rect x="16" y={cy} width="388" height="122" fill="var(--highlight)" fillOpacity="0.09" />
          {/* Interface boundary */}
          <line x1="16" y1={cy} x2="404" y2={cy} stroke="var(--ink-line)" strokeWidth="2.2" />
          {/* Normal line */}
          <line x1={cx} y1={24} x2={cx} y2={252} stroke="var(--ink-line-soft)" strokeWidth="1.4" strokeDasharray="5 4" />
          {/* Incident angle arc */}
          {spec.angleInDeg !== undefined && (() => {
            const rad = (spec.angleInDeg * Math.PI) / 180;
            const r = 44;
            return (
              <g>
                <path
                  d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx - Math.sin(rad) * r} ${cy - Math.cos(rad) * r}`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.6"
                />
                <text
                  x={cx - Math.sin(rad / 2) * (r + 16)}
                  y={cy - Math.cos(rad / 2) * (r + 16) + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--accent)"
                >
                  α={spec.angleInDeg}°
                </text>
              </g>
            );
          })()}
          {/* Refracted angle arc */}
          {spec.angleOutDeg !== null && spec.angleOutDeg !== undefined && (() => {
            const rad = (spec.angleOutDeg * Math.PI) / 180;
            const r = 48;
            return (
              <g>
                <path
                  d={`M ${cx} ${cy + r} A ${r} ${r} 0 0 0 ${cx + Math.sin(rad) * r} ${cy + Math.cos(rad) * r}`}
                  fill="none"
                  stroke="var(--highlight)"
                  strokeWidth="1.6"
                />
                <text
                  x={cx + Math.sin(rad / 2) * (r + 18)}
                  y={cy + Math.cos(rad / 2) * (r + 18) + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--highlight)"
                >
                  β={spec.angleOutDeg.toFixed(1)}°
                </text>
              </g>
            );
          })()}
        </g>
      )}

      {/* Light rays */}
      {spec.rays.map((ray) => {
        const isHi = highlightedIds?.has(ray.id) ?? false;
        const isErr = errorIds?.has(ray.id) ?? false;
        const col = colFor(ray.roles, isHi, isErr, Boolean(hasFilter));
        const d = ray.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
        return (
          <path
            key={ray.id}
            d={d}
            fill="none"
            stroke={col}
            strokeWidth={isHi || isErr ? 2.8 : 1.9}
            strokeDasharray={ray.dashed ? '5 4' : undefined}
            opacity={hasFilter && !isHi && !isErr ? 0.34 : 0.95}
            markerMid={ray.arrowMid ? 'url(#opt-arr)' : undefined}
            className={onElementClick ? 'fig-interactive' : undefined}
            onClick={onElementClick ? () => onElementClick(ray.id) : undefined}
          />
        );
      })}

      {/* Labels */}
      {spec.labels.map((lb) => (
        <text
          key={lb.id}
          x={lb.x}
          y={lb.y}
          textAnchor={lb.anchor ?? 'middle'}
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-mono)"
          fill={colFor(lb.roles, highlightedIds?.has(lb.id) ?? false, false, false)}
          paintOrder="stroke"
          stroke="var(--fig-bg)"
          strokeWidth="3.5"
        >
          {lb.text}
        </text>
      ))}
    </svg>
  );
}
