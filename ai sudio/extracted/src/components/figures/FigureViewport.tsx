import { useRef, useState } from 'react';
import { Download, Move, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { FigureSpec, Lang } from '../../types/lumen';
import { pickLoc, t } from '../../i18n/translations';
import { GeometryPlaneSvg } from './GeometryPlaneSvg';
import { Solid3dSvg } from './Solid3dSvg';
import { FunctionGraphSvg } from './FunctionGraphSvg';
import { NumberLineSvg } from './NumberLineSvg';
import { ForceDiagramSvg } from './ForceDiagramSvg';
import { CircuitSvg } from './CircuitSvg';
import { OpticsRaySvg } from './OpticsRaySvg';
import { MoleculeSvg } from './MoleculeSvg';
import { ReactionSchemeSvg } from './ReactionSchemeSvg';
import { StoichTableSvg } from './StoichTableSvg';

interface Props {
  figure: FigureSpec | null;
  lang: Lang;
  highlightedIds?: Set<string>;
  errorIds?: Set<string>;
  onElementClick?: (id: string) => void;
  compact?: boolean;
  hideToolbar?: boolean;
}

export function FigureViewport({
  figure,
  lang,
  highlightedIds,
  errorIds,
  onElementClick,
  compact = false,
  hideToolbar = false,
}: Props) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  if (!figure) {
    return (
      <div className="lumen-card-dashed p-5 text-center">
        <p className="font-display font-semibold text-[var(--text)] text-sm">
          {t(lang, 'solution_fig_fallback')}
        </p>
        <p className="text-xs text-[var(--muted)] mt-1">
          {t(lang, 'solution_fig_fallback_reason')}
        </p>
      </div>
    );
  }

  const is3D = figure.kind === 'solid_3d';
  const hasAux = Boolean(figure.auxIds && figure.auxIds.length > 0);

  const handleExportSvg = () => {
    const svgEl = containerRef.current?.querySelector('svg');
    if (!svgEl) return;
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const style = getComputedStyle(document.documentElement);
    // Resolve CSS variables so exported SVG opens cleanly anywhere
    const vars = [
      '--bg',
      '--surface',
      '--surface-2',
      '--border',
      '--border-strong',
      '--fig-bg',
      '--fig-grid',
      '--fig-grid-major',
      '--text',
      '--muted',
      '--accent',
      '--accent-soft',
      '--ink-line',
      '--ink-line-soft',
      '--ink-line-aux',
      '--highlight',
      '--highlight-soft',
      '--ok',
      '--ok-soft',
      '--warn',
      '--danger',
      '--danger-soft',
      '--font-mono',
      '--font-display',
    ];
    let serialized = new XMLSerializer().serializeToString(clone);
    for (const v of vars) {
      const resolved = style.getPropertyValue(v).trim();
      if (resolved) serialized = serialized.split(`var(${v})`).join(resolved);
    }
    const bgColor = style.getPropertyValue('--fig-bg').trim() || '#FCF8EE';
    serialized = serialized.replace(
      '<svg ',
      `<svg style="background:${bgColor}" `
    );
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumen-${figure.kind}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (is3D || zoom <= 1.01) return;
    panRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panRef.current) return;
    setPan({
      x: panRef.current.px + (e.clientX - panRef.current.x),
      y: panRef.current.py + (e.clientY - panRef.current.y),
    });
  };
  const onPointerUp = () => {
    panRef.current = null;
  };

  const title = pickLoc(figure.title, lang);
  const alt = pickLoc(figure.alt, lang);

  return (
    <figure
      className="lumen-card overflow-hidden m-0"
      role="img"
      aria-label={alt}
    >
      {/* Header strip */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface)]">
        <span className="font-display text-sm font-semibold text-[var(--text)] truncate">
          {title}
        </span>
        {!hideToolbar && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              aria-label={t(lang, 'solution_fig_zoom_out')}
              title={t(lang, 'solution_fig_zoom_out')}
              className="w-8 h-8 flex items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
              aria-label={t(lang, 'solution_fig_zoom_in')}
              title={t(lang, 'solution_fig_zoom_in')}
              className="w-8 h-8 flex items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label={t(lang, 'solution_fig_reset')}
              title={t(lang, 'solution_fig_reset')}
              className="w-8 h-8 flex items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <span className="w-px h-4 bg-[var(--border)] mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={handleExportSvg}
              title={t(lang, 'solution_fig_export_title')}
              className="h-8 px-2.5 flex items-center gap-1 rounded-md text-xs font-medium text-[var(--muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t(lang, 'solution_fig_export')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Drafting surface */}
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`lumen-fig-surface relative overflow-hidden flex items-center justify-center ${
          compact ? 'h-48 sm:h-52 p-3' : figure.kind === 'number_line' ? 'h-48 sm:h-56 p-3' : 'h-64 sm:h-80 p-4'
        } ${!is3D && zoom > 1.01 ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <div
          className="w-full h-full flex items-center justify-center transition-transform duration-150"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          {figure.kind === 'geometry_plane' && figure.elements && figure.viewBox && (
            <GeometryPlaneSvg
              elements={figure.elements}
              viewBox={figure.viewBox}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
              onElementClick={onElementClick}
            />
          )}
          {figure.kind === 'solid_3d' && figure.solid && (
            <Solid3dSvg
              solid={figure.solid}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
            />
          )}
          {figure.kind === 'function_graph' && figure.graph && (
            <FunctionGraphSvg
              graph={figure.graph}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
              onElementClick={onElementClick}
            />
          )}
          {figure.kind === 'number_line' && figure.numberLine && (
            <NumberLineSvg
              spec={figure.numberLine}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
              onElementClick={onElementClick}
            />
          )}
          {figure.kind === 'force_diagram' && figure.forceDiagram && (
            <ForceDiagramSvg
              spec={figure.forceDiagram}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
              onElementClick={onElementClick}
            />
          )}
          {figure.kind === 'circuit' && figure.circuit && (
            <CircuitSvg
              spec={figure.circuit}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
              onElementClick={onElementClick}
            />
          )}
          {figure.kind === 'optics_ray' && figure.optics && (
            <OpticsRaySvg
              spec={figure.optics}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
              onElementClick={onElementClick}
            />
          )}
          {figure.kind === 'molecule' && figure.molecule && (
            <MoleculeSvg
              spec={figure.molecule}
              highlightedIds={highlightedIds}
              errorIds={errorIds}
              onElementClick={onElementClick}
            />
          )}
          {figure.kind === 'reaction_scheme' && figure.reaction && (
            <ReactionSchemeSvg
              spec={figure.reaction}
              highlightedIds={highlightedIds}
            />
          )}
          {figure.kind === 'stoich_table' && figure.stoich && (
            <StoichTableSvg
              spec={figure.stoich}
              highlightedIds={highlightedIds}
            />
          )}
        </div>
      </div>

      {/* Caption & concise legend */}
      {!compact && (
        <figcaption className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <span>{alt}</span>
          <span className="flex items-center gap-3 shrink-0">
            {is3D && (
              <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                <Move className="w-3 h-3" />
                {t(lang, 'solution_fig_drag_hint')}
              </span>
            )}
            {hasAux && !is3D && <span>{t(lang, 'solution_aux_legend')}</span>}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
