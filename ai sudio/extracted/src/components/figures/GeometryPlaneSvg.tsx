import type { ElementRole, PlaneElement, PlanePoint } from '../../types/lumen';

interface Props {
  elements: PlaneElement[];
  viewBox: [number, number, number, number];
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
}

function getStrokeColor(
  roles: ElementRole[] | undefined,
  isHighlighted: boolean,
  isError: boolean,
  hasActiveFilter: boolean
): string {
  if (isError) return 'var(--danger)';
  if (isHighlighted) return 'var(--highlight)';
  if (hasActiveFilter) return 'var(--ink-line-soft)';
  if (roles?.includes('target')) return 'var(--accent)';
  if (roles?.includes('error')) return 'var(--danger)';
  if (roles?.includes('aux')) return 'var(--ink-line-aux)';
  return 'var(--ink-line)';
}

export function GeometryPlaneSvg({
  elements,
  viewBox,
  highlightedIds,
  errorIds,
  onElementClick,
}: Props) {
  const [vx, vy, vw, vh] = viewBox;
  // Flip Y axis so mathematical coordinates point UP cleanly
  const topY = vy + vh;
  const tx = (x: number) => x;
  const ty = (y: number) => topY - y + vy;

  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);
  // Scale stroke width & font size proportionally to viewBox so thin drawings stay crisp on 360px & 1440px
  const unit = Math.max(vw, vh) / 8.5;
  const swBase = 0.042 * unit;
  const swActive = 0.072 * unit;
  const fsMd = 0.36 * unit;
  const fsSm = 0.29 * unit;
  const ptR = 0.088 * unit;

  const clsFor = (id: string) => {
    const isHi = highlightedIds?.has(id) || errorIds?.has(id);
    if (!hasFilter) return 'fig-el';
    return isHi ? 'fig-el fig-el-active' : 'fig-el fig-el-dimmed';
  };

  return (
    <svg
      viewBox={`${vx} ${vy} ${vw} ${vh}`}
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker
          id="lumen-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="currentColor" />
        </marker>
        <pattern
          id="lumen-hatch-target"
          width={0.32 * unit}
          height={0.32 * unit}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2={0.32 * unit}
            stroke="var(--accent)"
            strokeOpacity="0.16"
            strokeWidth={0.055 * unit}
          />
        </pattern>
        <pattern
          id="lumen-hatch-hi"
          width={0.28 * unit}
          height={0.28 * unit}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2={0.28 * unit}
            stroke="var(--highlight)"
            strokeOpacity="0.24"
            strokeWidth={0.06 * unit}
          />
        </pattern>
      </defs>

      {elements.map((el) => {
        const isHi = highlightedIds?.has(el.id) ?? false;
        const isErr = errorIds?.has(el.id) ?? false;
        const clickProps = onElementClick
          ? {
              onClick: () => onElementClick(el.id),
              className: `${clsFor(el.id)} fig-interactive`,
            }
          : { className: clsFor(el.id) };

        if (el.type === 'axis') {
          const tickLen = 0.1 * unit;
          const xTicks: number[] = [];
          for (let x = Math.ceil(el.xMin); x <= Math.floor(el.xMax); x++) {
            if (x !== 0) xTicks.push(x);
          }
          const yTicks: number[] = [];
          for (let y = Math.ceil(el.yMin); y <= Math.floor(el.yMax); y++) {
            if (y !== 0) yTicks.push(y);
          }
          return (
            <g key={el.id} stroke="var(--ink-line-soft)" opacity="0.72">
              <line
                x1={tx(el.xMin)}
                y1={ty(0)}
                x2={tx(el.xMax)}
                y2={ty(0)}
                strokeWidth={swBase * 0.65}
              />
              <line
                x1={tx(0)}
                y1={ty(el.yMin)}
                x2={tx(0)}
                y2={ty(el.yMax)}
                strokeWidth={swBase * 0.65}
              />
              {xTicks.map((x) => (
                <line
                  key={`xt-${x}`}
                  x1={tx(x)}
                  y1={ty(-tickLen)}
                  x2={tx(x)}
                  y2={ty(tickLen)}
                  strokeWidth={swBase * 0.45}
                />
              ))}
              {yTicks.map((y) => (
                <line
                  key={`yt-${y}`}
                  x1={tx(-tickLen)}
                  y1={ty(y)}
                  x2={tx(tickLen)}
                  y2={ty(y)}
                  strokeWidth={swBase * 0.45}
                />
              ))}
              <text
                x={tx(el.xMax) - 0.1 * unit}
                y={ty(0) - 0.16 * unit}
                fill="var(--muted)"
                stroke="none"
                fontSize={fsSm * 0.85}
                textAnchor="end"
                fontFamily="var(--font-mono)"
              >
                x
              </text>
              <text
                x={tx(0) + 0.18 * unit}
                y={ty(el.yMax) + 0.25 * unit}
                fill="var(--muted)"
                stroke="none"
                fontSize={fsSm * 0.85}
                fontFamily="var(--font-mono)"
              >
                y
              </text>
            </g>
          );
        }

        if (el.type === 'polygon') {
          const pts = el.points.map((p) => `${tx(p.x)},${ty(p.y)}`).join(' ');
          const stroke = getStrokeColor(el.roles, isHi, isErr, Boolean(hasFilter));
          const fill = el.fill
            ? isHi
              ? 'url(#lumen-hatch-hi)'
              : isErr
                ? 'var(--danger-soft)'
                : el.roles?.includes('target')
                  ? 'url(#lumen-hatch-target)'
                  : 'var(--accent-soft)'
            : 'none';
          return (
            <polygon
              key={el.id}
              points={pts}
              fill={fill}
              fillOpacity={el.fill && !el.roles?.includes('target') && !isHi ? 0.42 : 1}
              stroke={stroke}
              strokeWidth={isHi || isErr ? swActive : swBase}
              strokeLinejoin="round"
              {...clickProps}
            />
          );
        }

        if (el.type === 'circle') {
          const stroke = getStrokeColor(el.roles, isHi, isErr, Boolean(hasFilter));
          return (
            <circle
              key={el.id}
              cx={tx(el.c.x)}
              cy={ty(el.c.y)}
              r={el.r}
              fill={
                el.fill
                  ? isHi
                    ? 'url(#lumen-hatch-hi)'
                    : 'url(#lumen-hatch-target)'
                  : 'none'
              }
              stroke={stroke}
              strokeWidth={isHi || isErr ? swActive : swBase}
              strokeDasharray={el.dashed ? `${0.16 * unit} ${0.12 * unit}` : undefined}
              {...clickProps}
            />
          );
        }

        if (el.type === 'segment') {
          const stroke = getStrokeColor(el.roles, isHi, isErr, Boolean(hasFilter));
          const midX = (el.a.x + el.b.x) / 2 + (el.labelOffset?.x ?? 0);
          const midY = (el.a.y + el.b.y) / 2 + (el.labelOffset?.y ?? 0);
          return (
            <g key={el.id} {...clickProps} style={{ color: stroke }}>
              <line
                x1={tx(el.a.x)}
                y1={ty(el.a.y)}
                x2={tx(el.b.x)}
                y2={ty(el.b.y)}
                stroke={stroke}
                strokeWidth={isHi || isErr ? swActive * 1.15 : el.roles?.includes('target') ? swBase * 1.35 : swBase}
                strokeLinecap="round"
                strokeDasharray={
                  el.dashed || el.roles?.includes('aux')
                    ? `${0.18 * unit} ${0.13 * unit}`
                    : undefined
                }
                markerEnd={el.arrowEnd ? 'url(#lumen-arrow)' : undefined}
              />
              {el.label && (
                <text
                  x={tx(midX)}
                  y={ty(midY)}
                  fill={isErr ? 'var(--danger)' : isHi ? 'var(--highlight)' : el.roles?.includes('target') ? 'var(--accent)' : 'var(--text)'}
                  fontSize={fsSm}
                  fontWeight={isHi || el.roles?.includes('target') ? 700 : 600}
                  fontFamily="var(--font-mono)"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  paintOrder="stroke"
                  stroke="var(--fig-bg)"
                  strokeWidth={0.13 * unit}
                  strokeLinejoin="round"
                >
                  {el.label}
                </text>
              )}
            </g>
          );
        }

        if (el.type === 'right_angle') {
          const size = (el.size ?? 0.34) * (unit / 1.05);
          const la = Math.hypot(el.dirA.x, el.dirA.y) || 1;
          const lb = Math.hypot(el.dirB.x, el.dirB.y) || 1;
          const uA: PlanePoint = { x: (el.dirA.x / la) * size, y: (el.dirA.y / la) * size };
          const uB: PlanePoint = { x: (el.dirB.x / lb) * size, y: (el.dirB.y / lb) * size };
          const p1 = { x: el.vertex.x + uA.x, y: el.vertex.y + uA.y };
          const p2 = { x: el.vertex.x + uA.x + uB.x, y: el.vertex.y + uA.y + uB.y };
          const p3 = { x: el.vertex.x + uB.x, y: el.vertex.y + uB.y };
          const stroke = getStrokeColor(el.roles, isHi, isErr, Boolean(hasFilter));
          return (
            <path
              key={el.id}
              d={`M ${tx(p1.x)} ${ty(p1.y)} L ${tx(p2.x)} ${ty(p2.y)} L ${tx(p3.x)} ${ty(p3.y)}`}
              fill="none"
              stroke={stroke}
              strokeWidth={swBase * 0.78}
              {...clickProps}
            />
          );
        }

        if (el.type === 'angle_arc') {
          const r = el.radius ?? 0.85;
          const a1 = (el.startAngle * Math.PI) / 180;
          const a2 = (el.endAngle * Math.PI) / 180;
          const sx = el.vertex.x + Math.cos(a1) * r;
          const sy = el.vertex.y + Math.sin(a1) * r;
          const ex = el.vertex.x + Math.cos(a2) * r;
          const ey = el.vertex.y + Math.sin(a2) * r;
          const midA = (a1 + a2) / 2;
          const lx = el.vertex.x + Math.cos(midA) * (r + 0.34 * unit);
          const ly = el.vertex.y + Math.sin(midA) * (r + 0.34 * unit);
          const stroke = getStrokeColor(el.roles, isHi, isErr, Boolean(hasFilter));
          return (
            <g key={el.id} {...clickProps}>
              <path
                d={`M ${tx(sx)} ${ty(sy)} A ${r} ${r} 0 0 0 ${tx(ex)} ${ty(ey)}`}
                fill="none"
                stroke={stroke}
                strokeWidth={isHi ? swActive * 0.85 : swBase * 0.9}
              />
              {el.label && (
                <text
                  x={tx(lx)}
                  y={ty(ly)}
                  fill={isHi ? 'var(--highlight)' : 'var(--accent)'}
                  fontSize={fsSm}
                  fontWeight={700}
                  fontFamily="var(--font-display)"
                  fontStyle="italic"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {el.label}
                </text>
              )}
            </g>
          );
        }

        if (el.type === 'ticks') {
          const dx = el.b.x - el.a.x;
          const dy = el.b.y - el.a.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const txu = dx / len;
          const tyu = dy / len;
          const mx = (el.a.x + el.b.x) / 2;
          const my = (el.a.y + el.b.y) / 2;
          const tHalf = 0.13 * unit;
          const gap = 0.12 * unit;
          const offsets =
            el.count === 1 ? [0] : el.count === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap];
          const stroke = getStrokeColor(el.roles, isHi, isErr, Boolean(hasFilter));
          return (
            <g key={el.id} {...clickProps}>
              {offsets.map((off, idx) => {
                const cx = mx + txu * off;
                const cy = my + tyu * off;
                return (
                  <line
                    key={idx}
                    x1={tx(cx - nx * tHalf)}
                    y1={ty(cy - ny * tHalf)}
                    x2={tx(cx + nx * tHalf)}
                    y2={ty(cy + ny * tHalf)}
                    stroke={stroke}
                    strokeWidth={swBase * 0.72}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          );
        }

        if (el.type === 'point') {
          const stroke = getStrokeColor(el.roles, isHi, isErr, Boolean(hasFilter));
          const ox = el.labelOffset?.x ?? 0.25 * unit;
          const oy = el.labelOffset?.y ?? 0.25 * unit;
          return (
            <g key={el.id} {...clickProps}>
              <circle
                cx={tx(el.p.x)}
                cy={ty(el.p.y)}
                r={isHi || isErr ? ptR * 1.35 : ptR}
                fill={el.hollow ? 'var(--fig-bg)' : stroke}
                stroke={stroke}
                strokeWidth={swBase * 0.7}
              />
              {el.label && (
                <text
                  x={tx(el.p.x + ox)}
                  y={ty(el.p.y + oy)}
                  fill={isErr ? 'var(--danger)' : isHi ? 'var(--highlight)' : el.roles?.includes('target') ? 'var(--accent)' : 'var(--text)'}
                  fontSize={fsSm}
                  fontWeight={700}
                  fontFamily="var(--font-display)"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  paintOrder="stroke"
                  stroke="var(--fig-bg)"
                  strokeWidth={0.12 * unit}
                >
                  {el.label}
                </text>
              )}
            </g>
          );
        }

        if (el.type === 'text') {
          return (
            <text
              key={el.id}
              x={tx(el.p.x)}
              y={ty(el.p.y)}
              fill={
                isErr
                  ? 'var(--danger)'
                  : isHi
                    ? 'var(--highlight)'
                    : el.roles?.includes('target')
                      ? 'var(--accent)'
                      : el.roles?.includes('aux')
                        ? 'var(--muted)'
                        : 'var(--text)'
              }
              fontSize={el.size === 'md' ? fsMd : fsSm}
              fontWeight={el.size === 'md' || el.roles?.includes('target') ? 700 : 600}
              fontFamily="var(--font-mono)"
              textAnchor={el.anchor ?? 'middle'}
              dominantBaseline="middle"
              paintOrder="stroke"
              stroke="var(--fig-bg)"
              strokeWidth={0.13 * unit}
              {...clickProps}
            >
              {el.text}
            </text>
          );
        }

        return null;
      })}
    </svg>
  );
}
