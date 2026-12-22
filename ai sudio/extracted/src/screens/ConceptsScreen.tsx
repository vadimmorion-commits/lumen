import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CONCEPTS, TOPICS } from '../engine/knowledge';
import { buildConceptIllustration } from '../engine/figureBuilder';
import { getTopicLabel, pickLoc, t } from '../i18n/translations';
import type { Lang, TopicId } from '../types/lumen';
import { FigureKindIcon } from '../components/figures/SubjectIcons';

interface Props {
  lang: Lang;
  onOpenConcept: (conceptId: string) => void;
}

export function ConceptsScreen({ lang, onOpenConcept }: Props) {
  const [topic, setTopic] = useState<TopicId | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONCEPTS.filter((c) => {
      if (topic !== 'all' && c.topic !== topic) return false;
      if (!q) return true;
      return (
        pickLoc(c.title, lang).toLowerCase().includes(q) ||
        pickLoc(c.definition, lang).toLowerCase().includes(q) ||
        getTopicLabel(lang, c.topic).toLowerCase().includes(q)
      );
    });
  }, [lang, query, topic]);

  return (
    <div className="space-y-6 lumen-anim-in">
      <header className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text)]">
          {t(lang, 'concepts_title')}
        </h1>
        <p className="text-[var(--muted)] max-w-[65ch]">{t(lang, 'concepts_lead')}</p>
      </header>

      <div className="space-y-3">
        <label className="relative block max-w-md">
          <span className="sr-only">{t(lang, 'concepts_search_label')}</span>
          <Search
            className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'concepts_search_placeholder')}
            className="w-full min-h-[44px] pl-10 pr-9 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none"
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

        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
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
            {t(lang, 'tasks_all')} · {CONCEPTS.length}
          </button>
          {TOPICS.map((tid) => {
            const count = CONCEPTS.filter((c) => c.topic === tid).length;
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
      </div>

      {filtered.length === 0 ? (
        <div className="lumen-card-dashed p-8 text-center">
          <p className="text-sm text-[var(--muted)]">{t(lang, 'concepts_empty')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filtered.map((c) => {
            const fig = buildConceptIllustration(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenConcept(c.id)}
                className="lumen-card p-5 text-left flex flex-col gap-2.5 hover:border-[var(--accent)] transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wide uppercase">
                  <span className="text-[var(--accent)]">{getTopicLabel(lang, c.topic)}</span>
                  {fig && (
                    <span className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors">
                      <FigureKindIcon kind={fig.kind} size={15} />
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                  {pickLoc(c.title, lang)}
                </h2>
                <p className="text-sm text-[var(--muted)] line-clamp-3 leading-relaxed">
                  {pickLoc(c.definition, lang)}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
