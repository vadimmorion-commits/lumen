import { useRef, useState } from 'react';
import type { Solid3DSpec, SolidPoint3D } from '../../types/lumen';

interface Props {
  solid: Solid3DSpec;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
}

const fmt = (n: number) => (Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : n.toFixed(1));

function rotate3D(p: SolidPoint3D, yaw: number, pitch: number): SolidPoint3D {
  // Rotate around Y (yaw), then around X (pitch)
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;
  return { x: x1, y: y2, z: z2 };
}

function project(p: SolidPoint3D, yaw: number, pitch: number, scale = 58): { x: number; y: number; z: number } {
  const r = rotate3D(p, yaw, pitch);
  const dist = 7.5;
  const factor = dist / (dist - r.z);
  return { x: r.x * scale * factor, y: -r.y * scale * factor, z: r.z };
}

export function Solid3dSvg({ solid, highlightedIds, errorIds }: Props) {
  const [angles, setAngles] = useState({ yaw: -0.58, pitch: 0.44 });
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, yaw: angles.yaw, pitch: angles.pitch };
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setAngles({
      yaw: dragRef.current.yaw + dx * 0.011,
      pitch: Math.max(-1.2, Math.min(1.2, dragRef.current.pitch + dy * 0.011)),
    });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const hasFilter = (highlightedIds && highlightedIds.size > 0) || (errorIds && errorIds.size > 0);
  const strokeFor = (id: string, isHidden = false) => {
    if (errorIds?.has(id)) return 'var(--danger)';
    if (highlightedIds?.has(id)) return 'var(--highlight)';
    if (hasFilter) return 'var(--ink-line-soft)';
    return isHidden ? 'var(--ink-line-aux)' : 'var(--ink-line)';
  };

  const renderPolyhedron = () => {
    if (!solid.vertices || !solid.edges) return null;
    const projected = solid.vertices.map((v) => project(v, angles.yaw, angles.pitch, 62));

    // Determine visibility of each edge via face normal Z sign (painter's / back-face test)
    const faceVisible = (solid.faces ?? []).map((f) => {
      const p0 = projected[f.indices[0]];
      const p1 = projected[f.indices[1]];
      const p2 = projected[f.indices[2]];
      const v1x = p1.x - p0.x;
      const v1y = p1.y - p0.y;
      const v2x = p2.x - p0.x;
      const v2y = p2.y - p0.y;
      // Average depth for sorting
      const avgZ = f.indices.reduce((s, idx) => s + projected[idx].z, 0) / f.indices.length;
      return { f, cross: v1x * v2y - v1y * v2x, avgZ };
    });

    const sortedFaces = [...faceVisible].sort((a, b) => a.avgZ - b.avgZ);

    // Check which edges belong solely to back faces (approximate hidden-edge detection)
    const frontEdgeKeys = new Set<string>();
    for (const fv of faceVisible) {
      if (fv.f.indices.reduce((s, idx) => s + projected[idx].z, 0) / fv.f.indices.length > -0.15) {
        const idx = fv.f.indices;
        for (let i = 0; i < idx.length; i++) {
          const a = idx[i];
          const b = idx[(i + 1) % idx.length];
          frontEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
        }
      }
    }

    return (
      <>
        {sortedFaces.map(({ f }, idx) => (
          <polygon
            key={`face-${idx}`}
            points={f.indices.map((i) => `${projected[i].x},${projected[i].y}`).join(' ')}
            fill="var(--accent)"
            fillOpacity={Math.max(0.03, (f.shade ?? 0.08) * 0.65)}
            stroke="none"
          />
        ))}
        {solid.edges.map((edge) => {
          const pa = projected[edge.a];
          const pb = projected[edge.b];
          const key = `${Math.min(edge.a, edge.b)}-${Math.max(edge.a, edge.b)}`;
          const isBack = !frontEdgeKeys.has(key);
          const isHi = highlightedIds?.has(edge.id) || errorIds?.has(edge.id);
          return (
            <g key={edge.id}>
              <line
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={strokeFor(edge.id, isBack)}
                strokeWidth={isHi ? 3.2 : isBack ? 1.4 : 2.1}
                strokeDasharray={isBack ? '5 4' : undefined}
                strokeLinecap="round"
                opacity={hasFilter && !isHi ? 0.35 : 1}
              />
              {edge.label && (
                <text
                  x={(pa.x + pb.x) / 2}
                  y={(pa.y + pb.y) / 2 + 16}
                  fill={isHi ? 'var(--highlight)' : 'var(--accent)'}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  textAnchor="middle"
                  paintOrder="stroke"
                  stroke="var(--fig-bg)"
                  strokeWidth="4"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}
        {projected.map((p, i) => (
          <circle
            key={`v-${i}`}
            cx={p.x}
            cy={p.y}
            r={3.1}
            fill="var(--ink-line)"
            opacity={0.75}
          />
        ))}
      </>
    );
  };

  const renderRevolution = () => {
    const r = solid.params.r ?? 2;
    const h = solid.params.h ?? 4;
    const segs = 40;
    const maxD = Math.max(r * 2, h, 1);
    const R = (r / maxD) * 2.15;
    const H = (h / maxD) * 2.2;
    const ringPoints = (y: number) =>
      Array.from({ length: segs }, (_, i) => {
        const th = (i / segs) * Math.PI * 2;
        return project({ x: Math.cos(th) * R, y, z: Math.sin(th) * R }, angles.yaw, angles.pitch, 62);
      });

    const ringPath = (pts: Array<{ x: number; y: number }>, front: boolean) => {
      const chunks: string[] = [];
      for (let i = 0; i < pts.length; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const isFront = rotate3D(
          {
            x: Math.cos(((i + 0.5) / segs) * Math.PI * 2) * R,
            y: 0,
            z: Math.sin(((i + 0.5) / segs) * Math.PI * 2) * R,
          },
          angles.yaw,
          angles.pitch
        ).z >= 0;
        if (isFront === front) {
          chunks.push(`M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`);
        }
      }
      return chunks.join(' ');
    };

    if (solid.shape === 'cylinder') {
      const bot = ringPoints(-H / 2);
      const top = ringPoints(H / 2);
      const cBot = project({ x: 0, y: -H / 2, z: 0 }, angles.yaw, angles.pitch, 62);
      const cTop = project({ x: 0, y: H / 2, z: 0 }, angles.yaw, angles.pitch, 62);
      const rEnd = project({ x: R, y: -H / 2, z: 0 }, angles.yaw, angles.pitch, 62);
      // Extreme left/right silhouettes
      let leftIdx = 0;
      let rightIdx = 0;
      bot.forEach((p, idx) => {
        if (p.x < bot[leftIdx].x) leftIdx = idx;
        if (p.x > bot[rightIdx].x) rightIdx = idx;
      });
      return (
        <>
          <polygon
            points={bot.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="var(--accent)"
            fillOpacity="0.09"
          />
          <polygon
            points={top.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="var(--accent)"
            fillOpacity="0.06"
          />
          <path d={ringPath(bot, false)} fill="none" stroke="var(--ink-line-aux)" strokeWidth="1.4" strokeDasharray="5 4" />
          <path d={ringPath(bot, true)} fill="none" stroke="var(--ink-line)" strokeWidth="2.1" />
          <path d={ringPath(top, false)} fill="none" stroke="var(--ink-line)" strokeWidth="1.9" />
          <path d={ringPath(top, true)} fill="none" stroke="var(--ink-line)" strokeWidth="2.1" />
          <line x1={bot[leftIdx].x} y1={bot[leftIdx].y} x2={top[leftIdx].x} y2={top[leftIdx].y} stroke="var(--ink-line)" strokeWidth="2.1" />
          <line x1={bot[rightIdx].x} y1={bot[rightIdx].y} x2={top[rightIdx].x} y2={top[rightIdx].y} stroke="var(--ink-line)" strokeWidth="2.1" />
          {/* Axis height h */}
          <line
            x1={cBot.x}
            y1={cBot.y}
            x2={cTop.x}
            y2={cTop.y}
            stroke={strokeFor('cyl_h', true)}
            strokeWidth={highlightedIds?.has('cyl_h') ? 3 : 1.7}
            strokeDasharray="4 4"
          />
          <text x={cBot.x - 16} y={(cBot.y + cTop.y) / 2} fill="var(--accent)" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" textAnchor="end">
            h = {fmt(h)}
          </text>
          {/* Radius r */}
          <line
            x1={cBot.x}
            y1={cBot.y}
            x2={rEnd.x}
            y2={rEnd.y}
            stroke={strokeFor('cyl_r')}
            strokeWidth={highlightedIds?.has('cyl_r') ? 3.2 : 2.3}
          />
          <circle cx={cBot.x} cy={cBot.y} r="3.2" fill="var(--accent)" />
          <text x={(cBot.x + rEnd.x) / 2} y={(cBot.y + rEnd.y) / 2 + 16} fill="var(--accent)" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" textAnchor="middle">
            r = {fmt(r)}
          </text>
        </>
      );
    }

    if (solid.shape === 'cone') {
      const bot = ringPoints(-H / 2);
      const apex = project({ x: 0, y: H / 2, z: 0 }, angles.yaw, angles.pitch, 62);
      const cBot = project({ x: 0, y: -H / 2, z: 0 }, angles.yaw, angles.pitch, 62);
      const rEnd = project({ x: R, y: -H / 2, z: 0 }, angles.yaw, angles.pitch, 62);
      let leftIdx = 0;
      let rightIdx = 0;
      bot.forEach((p, idx) => {
        if (p.x < bot[leftIdx].x) leftIdx = idx;
        if (p.x > bot[rightIdx].x) rightIdx = idx;
      });
      return (
        <>
          <polygon points={bot.map((p) => `${p.x},${p.y}`).join(' ')} fill="var(--accent)" fillOpacity="0.1" />
          <path d={ringPath(bot, false)} fill="none" stroke="var(--ink-line-aux)" strokeWidth="1.4" strokeDasharray="5 4" />
          <path d={ringPath(bot, true)} fill="none" stroke="var(--ink-line)" strokeWidth="2.1" />
          <line x1={bot[leftIdx].x} y1={bot[leftIdx].y} x2={apex.x} y2={apex.y} stroke="var(--ink-line)" strokeWidth="2.1" />
          <line x1={bot[rightIdx].x} y1={bot[rightIdx].y} x2={apex.x} y2={apex.y} stroke="var(--ink-line)" strokeWidth="2.1" />
          <line
            x1={cBot.x}
            y1={cBot.y}
            x2={apex.x}
            y2={apex.y}
            stroke={strokeFor('cone_h', true)}
            strokeWidth={highlightedIds?.has('cone_h') ? 3 : 1.8}
            strokeDasharray="4 4"
          />
          <text x={cBot.x - 16} y={(cBot.y + apex.y) / 2 + 8} fill="var(--accent)" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" textAnchor="end">
            h = {fmt(h)}
          </text>
          <line
            x1={cBot.x}
            y1={cBot.y}
            x2={rEnd.x}
            y2={rEnd.y}
            stroke={strokeFor('cone_r')}
            strokeWidth={highlightedIds?.has('cone_r') ? 3.2 : 2.3}
          />
          <circle cx={cBot.x} cy={cBot.y} r="3.2" fill="var(--accent)" />
          <circle cx={apex.x} cy={apex.y} r="3" fill="var(--ink-line)" />
          <text x={(cBot.x + rEnd.x) / 2} y={(cBot.y + rEnd.y) / 2 + 16} fill="var(--accent)" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" textAnchor="middle">
            r = {fmt(r)}
          </text>
        </>
      );
    }

    // Sphere
    const eq = ringPoints(0);
    const mer = Array.from({ length: segs }, (_, i) => {
      const th = (i / segs) * Math.PI * 2;
      return project({ x: Math.cos(th) * R, y: Math.sin(th) * R, z: 0 }, angles.yaw, angles.pitch, 62);
    });
    const center = project({ x: 0, y: 0, z: 0 }, angles.yaw, angles.pitch, 62);
    const rTip = project({ x: R * 0.96, y: 0, z: 0 }, angles.yaw, angles.pitch, 62);
    const radPx = 62 * 1.15;
    return (
      <>
        <defs>
          <radialGradient id="lumen-sphere-grad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.03" />
          </radialGradient>
        </defs>
        <circle cx={0} cy={0} r={radPx} fill="url(#lumen-sphere-grad)" stroke="var(--ink-line)" strokeWidth="2.1" />
        <path d={ringPath(eq, false)} fill="none" stroke="var(--ink-line-aux)" strokeWidth="1.4" strokeDasharray="5 4" />
        <path d={ringPath(eq, true)} fill="none" stroke="var(--ink-line-soft)" strokeWidth="1.6" />
        <polygon points={mer.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--ink-line-soft)" strokeWidth="1.1" strokeDasharray="3 4" opacity="0.55" />
        <line
          x1={center.x}
          y1={center.y}
          x2={rTip.x}
          y2={rTip.y}
          stroke={strokeFor('sphere_r')}
          strokeWidth={highlightedIds?.has('sphere_r') ? 3.2 : 2.5}
        />
        <circle cx={center.x} cy={center.y} r="3.4" fill="var(--accent)" />
        <text x={(center.x + rTip.x) / 2} y={(center.y + rTip.y) / 2 - 12} fill="var(--accent)" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)" textAnchor="middle">
          r = {fmt(r)}
        </text>
      </>
    );
  };

  return (
    <svg
      viewBox="-150 -130 300 260"
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
      role="presentation"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {solid.shape === 'cube' || solid.shape === 'parallelepiped'
        ? renderPolyhedron()
        : renderRevolution()}
      {solid.dimension_note && (
        <text
          x="0"
          y="112"
          fill="var(--accent)"
          fontSize="13"
          fontWeight="700"
          fontFamily="var(--font-mono)"
          textAnchor="middle"
        >
          {solid.dimension_note}
        </text>
      )}
    </svg>
  );
}
