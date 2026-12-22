import type { ElementRole, ForceDiagramSpec } from '../../types/lumen';

interface Props {
  spec: ForceDiagramSpec;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
}

function colorFor(
  roles: ElementRole[] | undefined,
  isHi: boolean,
  isErr: boolean,
  hasFilter: boolean
): string {
  if (isErr) return 'var(--danger)';
  if (isHi) return 'var(--highlight)';
  if (hasFilter) return 'var(--ink-line-soft)';
  if (roles?.includes('target')) return 'var(--accent)';
  if (roles?.includes('aux')) return 'var(--ink-line-aux)';
  if (roles?.includes('error')) return 'var(--danger)';
  return 'var(--ink-line)';
}

export function ForceDiagramSvg({ spec, highlightedIds, errorIds, onElementClick }: Props) {
  const [vx, vy, vw, vh] = spec.viewBox;
  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);
  const angleRad = ((spec.angleDeg ?? 30) * Math.PI) / 180;

  return (
    <svg
      viewBox={`${vx} ${vy} ${vw} ${vh}`}
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id="fd-arrow-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--ink-line)" />
        </marker>
        <marker id="fd-arrow-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent)" />
        </marker>
        <marker id="fd-arrow-hi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--highlight)" />
        </marker>
        <marker id="fd-arrow-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--danger)" />
        </marker>
        <marker id="fd-arrow-aux" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--ink-line-aux)" />
        </marker>
        <pattern id="fd-ground-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--ink-line-soft)" strokeWidth="1.2" strokeOpacity="0.45" />
        </pattern>
      </defs>

      {/* Inclined plane wedge */}
      {spec.mode === 'incline' && (() => {
        const x0 = 56;
        const y0 = 232;
        const baseLen = 280;
        const topY = y0 - Math.tan(angleRad) * baseLen;
        const clampedTopY = Math.max(46, topY);
        const effBase = (y0 - clampedTopY) / Math.max(Math.tan(angleRad), 0.15);
        return (
          <g>
            {/* Ground hatching */}
            <rect x={x0 - 24} y={y0} width={baseLen + 52} height={10} fill="url(#fd-ground-hatch)" />
            <polygon
              points={`${x0},${y0} ${x0 + effBase},${y0} ${x0 + effBase},${clampedTopY}`}
              fill="var(--surface-2)"
              fillOpacity="0.7"
              stroke="var(--ink-line)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1={x0 - 24} y1={y0} x2={x0 + baseLen + 28} y2={y0} stroke="var(--ink-line)" strokeWidth="2" />
            {/* Angle arc */}
            <path
              d={`M ${x0 + 46} ${y0} A 46 46 0 0 0 ${x0 + 46 * Math.cos(angleRad)} ${y0 - 46 * Math.sin(angleRad)}`}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.5"
            />
            <text
              x={x0 + 58 * Math.cos(angleRad / 2)}
              y={y0 - 58 * Math.sin(angleRad / 2) + 4}
              fill="var(--accent)"
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-display)"
              fontStyle="italic"
            >
              α = {spec.angleDeg}°
            </text>
          </g>
        );
      })()}

      {/* Auxiliary dashed lines (e.g., parallelogram completion, projections) */}
      {(spec.auxLines ?? []).map((line) => (
        <g key={line.id} opacity={hasFilter ? 0.35 : 0.78}>
          <line
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="var(--ink-line-aux)"
            strokeWidth="1.4"
            strokeDasharray={line.dashed !== false ? '5 4' : undefined}
          />
          {line.label && (
            <text
              x={(line.x1 + line.x2) / 2}
              y={(line.y1 + line.y2) / 2 - 6}
              fill="var(--muted)"
              fontSize="11"
              fontFamily="var(--font-mono)"
              textAnchor="middle"
            >
              {line.label}
            </text>
          )}
        </g>
      ))}

      {/* Body rectangle (block on incline) */}
      {spec.bodyRect && (
        <g transform={`translate(${spec.bodyRect.x}, ${spec.bodyRect.y}) rotate(${spec.bodyRect.rotateDeg ?? 0})`}>
          <rect
            x={-spec.bodyRect.w / 2}
            y={-spec.bodyRect.h / 2}
            width={spec.bodyRect.w}
            height={spec.bodyRect.h}
            rx="4"
            fill="var(--surface)"
            stroke="var(--ink-line)"
            strokeWidth="2"
          />
          {spec.bodyRect.label && (
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              fill="var(--text)"
            >
              {spec.bodyRect.label}
            </text>
          )}
        </g>
      )}

      {/* Resultant angle arc */}
      {spec.mode === 'resultant' && spec.angleLabel && (
        <g>
          <path
            d={`M ${spec.angleLabel.cx + 42} ${spec.angleLabel.cy} A 42 42 0 0 0 ${
              spec.angleLabel.cx + 42 * Math.cos((spec.angleLabel.deg * Math.PI) / 180)
            } ${spec.angleLabel.cy - 42 * Math.sin((spec.angleLabel.deg * Math.PI) / 180)}`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <text
            x={spec.angleLabel.cx + 56 * Math.cos(((spec.angleLabel.deg / 2) * Math.PI) / 180)}
            y={spec.angleLabel.cy - 56 * Math.sin(((spec.angleLabel.deg / 2) * Math.PI) / 180) + 4}
            fill="var(--accent)"
            fontSize="12"
            fontWeight="700"
            fontFamily="var(--font-mono)"
            textAnchor="middle"
          >
            {spec.angleLabel.text}
          </text>
        </g>
      )}

      {/* Force vectors */}
      {spec.vectors.map((vec) => {
        const isHi = highlightedIds?.has(vec.id) ?? false;
        const isErr = errorIds?.has(vec.id) ?? false;
        const col = colorFor(vec.roles, isHi, isErr, Boolean(hasFilter));
        const marker = isErr
          ? 'url(#fd-arrow-err)'
          : isHi
            ? 'url(#fd-arrow-hi)'
            : vec.roles?.includes('target') && !hasFilter
              ? 'url(#fd-arrow-acc)'
              : vec.roles?.includes('aux')
                ? 'url(#fd-arrow-aux)'
                : 'url(#fd-arrow-ink)';
        const x2 = vec.ox + vec.dx;
        const y2 = vec.oy + vec.dy;
        const len = Math.hypot(vec.dx, vec.dy) || 1;
        const lx = x2 + (vec.dx / len) * 18;
        const ly = y2 + (vec.dy / len) * 18;
        return (
          <g
            key={vec.id}
            opacity={hasFilter && !isHi && !isErr ? 0.34 : 1}
            className={onElementClick ? 'fig-interactive' : undefined}
            onClick={onElementClick ? () => onElementClick(vec.id) : undefined}
          >
            <line
              x1={vec.ox}
              y1={vec.oy}
              x2={x2}
              y2={y2}
              stroke={col}
              strokeWidth={isHi || isErr ? 3.4 : vec.roles?.includes('target') ? 2.8 : 2.1}
              strokeDasharray={vec.dashed ? '5 3' : undefined}
              strokeLinecap="round"
              markerEnd={marker}
            />
            <text
              x={lx}
              y={ly + 4}
              fill={col}
              fontSize="11.5"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              textAnchor="middle"
              paintOrder="stroke"
              stroke="var(--fig-bg)"
              strokeWidth="4"
            >
              {vec.label}
            </text>
          </g>
        );
      })}

      {/* Center origin dot */}
      {spec.vectors[0] && (
        <circle cx={spec.vectors[0].ox} cy={spec.vectors[0].oy} r="3.6" fill="var(--ink-line)" />
      )}
    </svg>
  );
}
