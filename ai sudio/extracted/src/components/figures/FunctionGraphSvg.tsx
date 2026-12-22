import type { ElementRole, FunctionGraphSpec } from '../../types/lumen';

interface Props {
  graph: FunctionGraphSpec;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
}

const fmtTick = (n: number): string => {
  if (Math.abs(n) < 1e-9) return '0';
  if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
  return Number(n.toFixed(1)).toString();
};

function chooseTickStep(span: number): number {
  const raw = span / 6;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-6))));
  const norm = raw / pow;
  if (norm <= 1.5) return pow;
  if (norm <= 3.5) return 2 * pow;
  if (norm <= 7.5) return 5 * pow;
  return 10 * pow;
}

function strokeColor(roles: ElementRole[] | undefined, isHi: boolean, isErr: boolean, hasFilter: boolean) {
  if (isErr) return 'var(--danger)';
  if (isHi) return 'var(--highlight)';
  if (hasFilter) return 'var(--ink-line-soft)';
  if (roles?.includes('error')) return 'var(--danger)';
  if (roles?.includes('target')) return 'var(--accent)';
  if (roles?.includes('aux')) return 'var(--ink-line-aux)';
  return 'var(--ink-line)';
}

export function FunctionGraphSvg({
  graph,
  highlightedIds,
  errorIds,
  onElementClick,
}: Props) {
  const W = 420;
  const H = 290;
  const padL = 38;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const { xMin, xMax, yMin, yMax } = graph;
  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const xStep = chooseTickStep(xMax - xMin);
  const yStep = chooseTickStep(yMax - yMin);
  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax + 1e-6; x += xStep) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax + 1e-6; y += yStep) yTicks.push(y);

  const axisY = Math.min(Math.max(0, yMin), yMax);
  const axisX = Math.min(Math.max(0, xMin), xMax);
  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full select-none"
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <clipPath id="lumen-graph-clip">
          <rect x={padL} y={padT} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {/* Grid lines */}
      <g stroke="var(--fig-grid-major)" strokeWidth="1">
        {xTicks.map((x) => (
          <line key={`gx-${x}`} x1={sx(x)} y1={padT} x2={sx(x)} y2={padT + plotH} />
        ))}
        {yTicks.map((y) => (
          <line key={`gy-${y}`} x1={padL} y1={sy(y)} x2={padL + plotW} y2={sy(y)} />
        ))}
      </g>

      {/* Axes */}
      <g stroke="var(--ink-line-soft)" strokeWidth="1.4">
        <line x1={padL} y1={sy(axisY)} x2={padL + plotW} y2={sy(axisY)} />
        <line x1={sx(axisX)} y1={padT} x2={sx(axisX)} y2={padT + plotH} />
        {/* Arrowheads */}
        <path d={`M ${padL + plotW - 6} ${sy(axisY) - 4} L ${padL + plotW} ${sy(axisY)} L ${padL + plotW - 6} ${sy(axisY) + 4}`} fill="none" />
        <path d={`M ${sx(axisX) - 4} ${padT + 6} L ${sx(axisX)} ${padT} L ${sx(axisX) + 4} ${padT + 6}`} fill="none" />
      </g>

      {/* Tick labels */}
      <g fill="var(--muted)" fontSize="10" fontFamily="var(--font-mono)">
        {xTicks.map((x) =>
          Math.abs(x) < 1e-6 && yMin < 0 && yMax > 0 ? null : (
            <text key={`tx-${x}`} x={sx(x)} y={Math.min(H - 12, sy(axisY) + 14)} textAnchor="middle">
              {fmtTick(x)}
            </text>
          )
        )}
        {yTicks.map((y) =>
          Math.abs(y) < 1e-6 && xMin < 0 && xMax > 0 ? null : (
            <text key={`ty-${y}`} x={Math.max(padL - 7, sx(axisX) - 6)} y={sy(y) + 3.5} textAnchor="end">
              {fmtTick(y)}
            </text>
          )
        )}
        <text x={padL + plotW - 2} y={sy(axisY) - 8} textAnchor="end" fontWeight="700" fill="var(--text)">
          x
        </text>
        <text x={sx(axisX) + 9} y={padT + 10} fontWeight="700" fill="var(--text)">
          y
        </text>
      </g>

      {/* Clipped curves & vertical lines */}
      <g clipPath="url(#lumen-graph-clip)">
        {(graph.verticalLines ?? []).map((vl) => {
          const isHi = highlightedIds?.has(vl.id) ?? false;
          const isErr = errorIds?.has(vl.id) ?? false;
          const col = strokeColor(vl.roles, isHi, isErr, Boolean(hasFilter));
          return (
            <g key={vl.id}>
              <line
                x1={sx(vl.x)}
                y1={padT}
                x2={sx(vl.x)}
                y2={padT + plotH}
                stroke={col}
                strokeWidth={isHi ? 2.4 : 1.5}
                strokeDasharray={vl.dashed ? '5 4' : undefined}
                opacity={hasFilter && !isHi ? 0.35 : 0.9}
              />
              {vl.label && (
                <text
                  x={sx(vl.x) + 5}
                  y={padT + 14}
                  fill={col}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {vl.label}
                </text>
              )}
            </g>
          );
        })}

        {graph.curves.map((curve) => {
          const samples = 220;
          const segments: string[] = [];
          let current: string[] = [];
          for (let i = 0; i <= samples; i++) {
            const x = xMin + (i / samples) * (xMax - xMin);
            const y = curve.fn(x);
            if (!Number.isFinite(y) || y < yMin - (yMax - yMin) * 2 || y > yMax + (yMax - yMin) * 2) {
              if (current.length > 1) segments.push(`M ${current.join(' L ')}`);
              current = [];
            } else {
              current.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
            }
          }
          if (current.length > 1) segments.push(`M ${current.join(' L ')}`);

          const isHi = highlightedIds?.has(curve.id) ?? false;
          const isErr = errorIds?.has(curve.id) ?? false;
          const col = strokeColor(curve.roles, isHi, isErr, Boolean(hasFilter));
          return (
            <path
              key={curve.id}
              d={segments.join(' ')}
              fill="none"
              stroke={col}
              strokeWidth={isHi || isErr ? 3.2 : 2.3}
              strokeDasharray={curve.dashed ? '6 4' : undefined}
              strokeLinecap="round"
              opacity={hasFilter && !isHi ? 0.35 : 1}
              className={onElementClick ? 'fig-interactive' : undefined}
              onClick={onElementClick ? () => onElementClick(curve.id) : undefined}
            />
          );
        })}
      </g>

      {/* Markers */}
      {graph.markers.map((m) => {
        const px = sx(m.x);
        const py = sy(m.y);
        const isHi = highlightedIds?.has(m.id) ?? false;
        const isErr = errorIds?.has(m.id) ?? false;
        const col = strokeColor(m.roles, isHi, isErr, Boolean(hasFilter));
        const labelX = Math.min(Math.max(px, padL + 34), padL + plotW - 34);
        const labelY = py - 12 < padT + 8 ? py + 18 : py - 12;
        return (
          <g
            key={m.id}
            opacity={hasFilter && !isHi ? 0.4 : 1}
            className={onElementClick ? 'fig-interactive' : undefined}
            onClick={onElementClick ? () => onElementClick(m.id) : undefined}
          >
            {m.dropToX && (
              <line x1={px} y1={py} x2={px} y2={sy(axisY)} stroke={col} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
            )}
            {m.dropToY && (
              <line x1={px} y1={py} x2={sx(axisX)} y2={py} stroke={col} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
            )}
            <circle
              cx={px}
              cy={py}
              r={isHi || isErr ? 5.6 : 4.4}
              fill={m.hollow ? 'var(--fig-bg)' : col}
              stroke={col}
              strokeWidth="2"
            />
            <text
              x={labelX}
              y={labelY}
              fill={col}
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--font-mono)"
              textAnchor="middle"
              paintOrder="stroke"
              stroke="var(--fig-bg)"
              strokeWidth="4"
            >
              {m.label}
            </text>
          </g>
        );
      })}

      {/* Curve labels footer */}
      {graph.curves.some((c) => c.label) && (
        <g fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="600">
          {graph.curves
            .filter((c) => c.label)
            .map((c, idx) => {
              const col = strokeColor(c.roles, highlightedIds?.has(c.id) ?? false, false, false);
              return (
                <g key={`leg-${c.id}`} transform={`translate(${padL + idx * 145}, ${H - 6})`}>
                  <line x1="0" y1="-4" x2="14" y2="-4" stroke={col} strokeWidth="2.2" strokeDasharray={c.dashed ? '4 2' : undefined} />
                  <text x="19" y="0" fill="var(--text)">
                    {c.label}
                  </text>
                </g>
              );
            })}
        </g>
      )}
    </svg>
  );
}
