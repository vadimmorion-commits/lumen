import { ArrowRight, Check } from 'lucide-react';
import { CONCEPTS, GOLDEN_CASES, RULES } from '../engine/knowledge';
import { t } from '../i18n/translations';
import type { DesignStyle, Lang, Theme } from '../types/lumen';
import { SubjectIcon } from '../components/figures/SubjectIcons';
import { SwingingLampHero } from '../components/SwingingLampHero';
import { ThemeStudioStrip } from '../components/ThemeStudioPicker';

interface Props {
  lang: Lang;
  theme: Theme;
  designStyle: DesignStyle;
  onSelectTheme: (next: Theme) => void;
  onSelectStyle: (next: DesignStyle) => void;
  onGoTasks: (topic?: string) => void;
  onGoTrain: () => void;
  onGoTask: (caseId: string) => void;
}

export function HomeScreen({
  lang,
  theme,
  designStyle,
  onSelectTheme,
  onSelectStyle,
  onGoTasks,
  onGoTrain,
  onGoTask,
}: Props) {
  const mathTasksCount = GOLDEN_CASES.filter((c) => c.model.domain === 'mathematics').length;
  return (
    <div className="space-y-14 sm:space-y-16 lumen-anim-in">
      {/* Hero section preserving LUMEN warm lamp beam + equation sheet */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-2 sm:pt-4">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[var(--accent)]">
            {t(lang, 'home_eyebrow')}
          </p>
          <h1 className="font-display font-semibold text-[var(--text)] text-[clamp(2.4rem,4.5vw,3.9rem)] leading-[1.06]">
            {t(lang, 'home_title_a')}{' '}
            <span className="italic text-[var(--accent)]">{t(lang, 'home_title_b')}</span>
          </h1>
          <p className="text-[1.05rem] leading-relaxed text-[var(--muted)] max-w-[54ch]">
            {t(lang, 'home_lead')}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onGoTasks()}
              className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t(lang, 'home_cta_tasks')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onGoTrain}
              className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-[var(--surface)] hover:bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border-strong)] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'home_cta_train')}
            </button>
          </div>
        </div>

        {/* Interactive swinging pendulum lamp with dynamic light cone & motes */}
        <SwingingLampHero
          lang={lang}
          designStyle={designStyle}
          onOpenTask={() => onGoTask('alg.quadratic_equation')}
        />
      </section>

      {/* Live Desk Appearance Studio (3 design styles × 6 color themes) */}
      <ThemeStudioStrip
        lang={lang}
        theme={theme}
        designStyle={designStyle}
        onSelectTheme={onSelectTheme}
        onSelectStyle={onSelectStyle}
      />

      {/* Subjects section (FIX: subject_math_title properly localized!) */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[var(--text)]">
          {t(lang, 'home_subjects_title')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {/* Math (active) */}
          <button
            type="button"
            onClick={() => onGoTasks('all')}
            className="lumen-card p-6 text-left flex flex-col justify-between gap-5 hover:border-[var(--accent)] transition-colors cursor-pointer group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <span className="w-10 h-10 rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <SubjectIcon subject="math" size={22} />
                </span>
                <span className="text-xs font-semibold text-[var(--ok)] inline-flex items-center gap-1 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5" />
                  {t(lang, 'available')}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                {t(lang, 'subject_math_title')}
              </h3>
              <p className="text-sm text-[var(--muted)] tabular-nums">
                {t(lang, 'subject_math_desc', { rules: RULES.length, tasks: mathTasksCount })}
              </p>
            </div>
            <span className="text-sm font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
              {t(lang, 'subject_math_cta')}
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          {/* Physics (active examples) */}
          <button
            type="button"
            onClick={() => onGoTasks('physics')}
            className="lumen-card p-6 text-left flex flex-col justify-between gap-5 hover:border-[var(--accent)] transition-colors cursor-pointer group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <span className="w-10 h-10 rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <SubjectIcon subject="physics" size={22} />
                </span>
                <span className="text-xs font-semibold text-[var(--ok)] inline-flex items-center gap-1 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5" />
                  {t(lang, 'available')}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                {t(lang, 'subject_physics_title')}
              </h3>
              <p className="text-sm text-[var(--muted)]">{t(lang, 'subject_physics_desc')}</p>
            </div>
            <span className="text-sm font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
              {t(lang, 'subject_physics_cta')}
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          {/* Chemistry (active examples) */}
          <button
            type="button"
            onClick={() => onGoTasks('chemistry')}
            className="lumen-card p-6 text-left flex flex-col justify-between gap-5 hover:border-[var(--accent)] transition-colors cursor-pointer group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <span className="w-10 h-10 rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <SubjectIcon subject="chemistry" size={22} />
                </span>
                <span className="text-xs font-semibold text-[var(--ok)] inline-flex items-center gap-1 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5" />
                  {t(lang, 'available')}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[var(--text)]">
                {t(lang, 'subject_chemistry_title')}
              </h3>
              <p className="text-sm text-[var(--muted)]">{t(lang, 'subject_chemistry_desc')}</p>
            </div>
            <span className="text-sm font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
              {t(lang, 'subject_chemistry_cta')}
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Unboxed corpus stats row (tabular-nums) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[var(--border)]">
          <div>
            <p className="font-display text-3xl font-semibold text-[var(--text)] tabular-nums">
              {GOLDEN_CASES.length}
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">{t(lang, 'stat_problems')}</p>
          </div>
          <div>
            <p className="font-display text-3xl font-semibold text-[var(--text)] tabular-nums">
              {RULES.length}
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">{t(lang, 'stat_rules')}</p>
          </div>
          <div>
            <p className="font-display text-3xl font-semibold text-[var(--text)] tabular-nums">
              {CONCEPTS.length}
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">{t(lang, 'stat_concepts')}</p>
          </div>
          <div>
            <p className="font-display text-3xl font-semibold text-[var(--text)] tabular-nums">3</p>
            <p className="text-xs text-[var(--muted)] mt-1">{t(lang, 'stat_langs')}</p>
          </div>
        </div>
      </section>

      {/* How it works + mini solution map (LUMEN_03 §7.1) */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[var(--text)]">
          {t(lang, 'how_title')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { n: '01', title: t(lang, 'how_1_title'), text: t(lang, 'how_1_text') },
            { n: '02', title: t(lang, 'how_2_title'), text: t(lang, 'how_2_text') },
            { n: '03', title: t(lang, 'how_3_title'), text: t(lang, 'how_3_text') },
          ].map((item) => (
            <div key={item.n} className="pt-4 border-t border-[var(--border-strong)] space-y-2">
              <p className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
                {item.n}.
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--text)]">{item.title}</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Mini solution map strip */}
        <div className="lumen-card-flat p-5 sm:p-6">
          <p className="text-xs font-medium text-[var(--muted)] mb-3">
            {t(lang, 'how_map_caption')}
          </p>
          <svg
            viewBox="0 0 680 76"
            className="w-full h-auto max-w-[680px]"
            role="img"
            aria-label={t(lang, 'how_map_caption')}
          >
            <defs>
              <marker id="home-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ink-line-soft)" />
              </marker>
            </defs>
            <rect x="8" y="14" width="128" height="48" rx="10" fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth="1.2" />
            <text x="72" y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--muted)">
              {t(lang, 'how_map_given')}
            </text>
            <text x="72" y="51" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
              a = 3, b = 4
            </text>

            <line x1="138" y1="38" x2="178" y2="38" stroke="var(--ink-line-soft)" strokeWidth="1.5" markerEnd="url(#home-arr)" />

            <rect x="184" y="14" width="136" height="48" rx="10" fill="var(--surface)" stroke="var(--highlight)" strokeWidth="1.5" />
            <text x="252" y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--highlight)">
              {t(lang, 'how_map_step')} 1
            </text>
            <text x="252" y="51" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
              c = √(a² + b²)
            </text>

            <line x1="322" y1="38" x2="362" y2="38" stroke="var(--ink-line-soft)" strokeWidth="1.5" markerEnd="url(#home-arr)" />

            <rect x="368" y="14" width="128" height="48" rx="10" fill="var(--surface)" stroke="var(--ok)" strokeWidth="1.4" />
            <text x="432" y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ok)">
              ✓ {t(lang, 'how_map_verify')}
            </text>
            <text x="432" y="51" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
              5² = 3² + 4²
            </text>

            <line x1="498" y1="38" x2="538" y2="38" stroke="var(--ink-line-soft)" strokeWidth="1.5" markerEnd="url(#home-arr)" />

            <rect x="544" y="14" width="128" height="48" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" strokeWidth="1.6" />
            <text x="608" y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ok)">
              ✓ {t(lang, 'how_map_answer')}
            </text>
            <text x="608" y="51" textAnchor="middle" fontSize="12.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--text)">
              c = 5
            </text>
          </svg>
        </div>
      </section>

      {/* Platforms overview */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[var(--text)]">
          {t(lang, 'platforms_title')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="lumen-card p-6 space-y-2">
            <p className="text-xs font-semibold text-[var(--accent)]">
              {t(lang, 'platform_desktop_status')}
            </p>
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              {t(lang, 'platform_desktop_title')}
            </h3>
            <p className="text-sm text-[var(--muted)]">{t(lang, 'platform_desktop_text')}</p>
          </div>
          <div className="lumen-card p-6 space-y-2">
            <p className="text-xs font-semibold text-[var(--muted)]">
              {t(lang, 'platform_mobile_status')}
            </p>
            <h3 className="font-display text-lg font-semibold text-[var(--text)]">
              {t(lang, 'platform_mobile_title')}
            </h3>
            <p className="text-sm text-[var(--muted)]">{t(lang, 'platform_mobile_text')}</p>
          </div>
        </div>
      </section>

      <footer className="pt-6 border-t border-[var(--border)] text-xs text-[var(--muted)]">
        {t(lang, 'footer_note')}
      </footer>
    </div>
  );
}
