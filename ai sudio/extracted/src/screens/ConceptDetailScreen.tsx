import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CONCEPTS_BY_ID, getCasesForConcept } from '../engine/knowledge';
import { buildConceptIllustration } from '../engine/figureBuilder';
import { getCaseTitle } from '../engine/solver';
import { getTopicLabel, pickLoc, t } from '../i18n/translations';
import type { Lang } from '../types/lumen';
import { FigureViewport } from '../components/figures/FigureViewport';
import { ConceptMapSvg } from '../components/figures/ConceptMapSvg';

interface Props {
  conceptId: string;
  lang: Lang;
  onBack: () => void;
  onOpenConcept: (id: string) => void;
  onOpenTask: (caseId: string) => void;
}

export function ConceptDetailScreen({
  conceptId,
  lang,
  onBack,
  onOpenConcept,
  onOpenTask,
}: Props) {
  const concept = CONCEPTS_BY_ID.get(conceptId);

  if (!concept) {
    return (
      <div className="lumen-card p-8 text-center space-y-3">
        <p className="text-[var(--muted)]">{t(lang, 'concepts_empty')}</p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-5 rounded-[10px] bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-semibold cursor-pointer"
        >
          {t(lang, 'concepts_back')}
        </button>
      </div>
    );
  }

  const illustration = buildConceptIllustration(concept.id);
  const linkedCases = getCasesForConcept(concept);
  const prereqs = concept.prerequisites
    .map((id) => CONCEPTS_BY_ID.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const related = concept.related
    .map((id) => CONCEPTS_BY_ID.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="space-y-8 lumen-anim-in">
      <header className="space-y-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(lang, 'concepts_back')}</span>
        </button>

        <p className="text-xs font-semibold tracking-wide text-[var(--accent)]">
          {getTopicLabel(lang, concept.topic)}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text)]">
          {pickLoc(concept.title, lang)}
        </h1>
        <p className="text-base sm:text-lg text-[var(--text)]/90 max-w-[65ch] leading-relaxed pt-1">
          {pickLoc(concept.definition, lang)}
        </p>
      </header>

      {/* Illustration + Examples split */}
      <section className={`grid grid-cols-1 ${illustration ? 'lg:grid-cols-12' : ''} gap-6 items-start`}>
        {illustration && (
          <div className="lg:col-span-5">
            <FigureViewport figure={illustration} lang={lang} compact hideToolbar={false} />
          </div>
        )}
        <div className={`${illustration ? 'lg:col-span-7' : ''} space-y-5`}>
          {concept.examples.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="font-display text-xl font-semibold text-[var(--text)]">
                {t(lang, 'concepts_examples')}
              </h2>
              <div className="space-y-2">
                {concept.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="px-4 py-3 rounded-[10px] bg-[var(--surface-2)] border border-[var(--border)] font-mono text-sm text-[var(--text)]"
                  >
                    {pickLoc(ex, lang)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {linkedCases.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="font-display text-xl font-semibold text-[var(--text)]">
                {t(lang, 'concepts_tasks_title')}
              </h2>
              <div className="space-y-2">
                {linkedCases.map((gc) => (
                  <button
                    key={gc.id}
                    type="button"
                    onClick={() => onOpenTask(gc.id)}
                    className="w-full lumen-card px-4 py-3 flex items-center justify-between gap-3 text-left hover:border-[var(--accent)] transition-colors cursor-pointer group"
                  >
                    <span className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                      {pickLoc(getCaseTitle(gc), lang)}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Concept Dependency Map (LUMEN_03 §6.3 & §7.6) */}
      {(prereqs.length > 0 || related.length > 0) && (
        <section className="lumen-card p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[var(--text)]">
              {t(lang, 'concepts_map_title')}
            </h2>
            <p className="text-xs text-[var(--muted)]">{t(lang, 'concepts_map_hint')}</p>
          </div>
          <ConceptMapSvg concept={concept} lang={lang} onSelectConcept={onOpenConcept} />
        </section>
      )}

      {/* Prerequisite & related cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[var(--text)]">
            {t(lang, 'concepts_prereq')}
          </h2>
          {prereqs.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{t(lang, 'concepts_none_prereq')}</p>
          ) : (
            <div className="space-y-2">
              {prereqs.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenConcept(p.id)}
                  className="w-full lumen-card-flat p-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
                >
                  <p className="font-semibold text-sm text-[var(--accent)]">
                    {pickLoc(p.title, lang)}
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">
                    {pickLoc(p.definition, lang)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[var(--text)]">
            {t(lang, 'concepts_related')}
          </h2>
          {related.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">{t(lang, 'concepts_none_related')}</p>
          ) : (
            <div className="space-y-2">
              {related.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onOpenConcept(r.id)}
                  className="w-full lumen-card-flat p-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer"
                >
                  <p className="font-semibold text-sm text-[var(--accent)]">
                    {pickLoc(r.title, lang)}
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">
                    {pickLoc(r.definition, lang)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
