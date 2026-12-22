import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { GOLDEN_CASES, TOPICS } from '../engine/knowledge';
import { getCaseFigureKind } from '../engine/figureBuilder';
import { getCaseTitle } from '../engine/solver';
import { getTopicLabel, pickLoc, t } from '../i18n/translations';
import type { FigureKind, Lang, TopicId } from '../types/lumen';
import { FigureKindIcon } from '../components/figures/SubjectIcons';

interface Props {
  lang: Lang;
  initialTopic?: TopicId | 'all';
  onOpenTask: (caseId: string) => void;
}

function figKindLabel(lang: Lang, kind: FigureKind | null): string {
  switch (kind) {
    case 'geometry_plane':
      return t(lang, 'fig_kind_geometry_plane');
    case 'solid_3d':
      return t(lang, 'fig_kind_solid_3d');
    case 'function_graph':
      return t(lang, 'fig_kind_function_graph');
    case 'number_line':
      return t(lang, 'fig_kind_number_line');
    case 'solution_map':
      return t(lang, 'fig_kind_solution_map');
    case 'force_diagram':
      return t(lang, 'fig_kind_force_diagram');
    case 'circuit':
      return t(lang, 'fig_kind_circuit');
    case 'optics_ray':
      return t(lang, 'fig_kind_optics_ray');
    case 'molecule':
      return t(lang, 'fig_kind_molecule');
    case 'reaction_scheme':
      return t(lang, 'fig_kind_reaction_scheme');
    case 'stoich_table':
      return t(lang, 'fig_kind_stoich_table');
    default:
      return '';
  }
}

export function TasksScreen({ lang, initialTopic = 'all', onOpenTask }: Props) {
  const [topic, setTopic] = useState<TopicId | 'all'>(initialTopic);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setTopic(initialTopic);
  }, [initialTopic]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOLDEN_CASES.filter((c) => {
      if (topic !== 'all' && c.model.topic !== topic) return false;
      if (!q) return true;
      const title = pickLoc(getCaseTitle(c), lang).toLowerCase();
      const desc = c.description.toLowerCase();
      const topicTxt = getTopicLabel(lang, c.model.topic).toLowerCase();
      const fk = getCaseFigureKind(c.id);
      const fkTxt = figKindLabel(lang, fk).toLowerCase();
      return (
        title.includes(q) ||
        desc.includes(q) ||
        topicTxt.includes(q) ||
        c.id.toLowerCase().includes(q) ||
        fkTxt.includes(q)
      );
    });
  }, [lang, query, topic]);

  return (
    <div className="space-y-6 lumen-anim-in">
      <header className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text)]">
          {t(lang, 'tasks_title')}
        </h1>
        <p className="text-[var(--muted)] max-w-[65ch]">
          {t(lang, 'tasks_lead', { count: GOLDEN_CASES.length })}
        </p>
      </header>

      {/* Search & topic filter controls */}
      <div className="space-y-3">
        <label className="relative block max-w-md">
          <span className="sr-only">{t(lang, 'tasks_search_label')}</span>
          <Search
            className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'tasks_search_placeholder')}
            className="w-full min-h-[44px] pl-10 pr-9 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t(lang, 'tasks_reset')}
              className="w-8 h-8 flex items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--text)] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </label>

        {/* Interactive filter bar */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label={t(lang, 'tasks_title')}
        >
          <button
            type="button"
            role="tab"
            aria-selected={topic === 'all'}
            onClick={() => setTopic('all')}
            className={`min-h-[40px] px-4 py-1.5 rounded-[8px] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              topic === 'all'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--border-strong)]'
            }`}
          >
            {t(lang, 'tasks_all')} · {GOLDEN_CASES.length}
          </button>
          {TOPICS.map((tid) => {
            const count = GOLDEN_CASES.filter((c) => c.model.topic === tid).length;
            const active = topic === tid;
            return (
              <button
                key={tid}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTopic(tid)}
                className={`min-h-[40px] px-4 py-1.5 rounded-[8px] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                    : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                {getTopicLabel(lang, tid)} · {count}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--muted)] tabular-nums">
          {t(lang, 'tasks_shown', { shown: filtered.length, total: GOLDEN_CASES.length })}
        </p>
      </div>

      {/* Results list */}
      {filtered.length === 0 ? (
        <div className="lumen-card-dashed p-8 text-center space-y-3">
          <p className="text-sm text-[var(--muted)]">{t(lang, 'tasks_empty')}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTopic('all');
            }}
            className="min-h-[40px] px-4 py-2 rounded-[8px] bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
          >
            {t(lang, 'tasks_reset')}
          </button>
        </div>
      ) : (
        <ul className="space-y-2.5 list-none p-0 m-0">
          {filtered.map((item, idx) => {
            const figKind = getCaseFigureKind(item.id);
            const isUnsolved = item.expected_status === 'not_solved';
            const title = pickLoc(getCaseTitle(item), lang);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onOpenTask(item.id)}
                  className="w-full lumen-card px-5 py-4 text-left flex items-center justify-between gap-4 hover:border-[var(--accent)] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-mono text-xs text-[var(--muted)] w-6 shrink-0 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="font-semibold text-[var(--text)] truncate group-hover:text-[var(--accent)] transition-colors">
                        {title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                        <span>{getTopicLabel(lang, item.model.topic)}</span>
                        {figKind && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                              <FigureKindIcon kind={figKind} size={13} />
                              {figKindLabel(lang, figKind)}
                            </span>
                          </>
                        )}
                        {isUnsolved && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[var(--danger)]">
                              {t(lang, 'status_not_solved')}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
