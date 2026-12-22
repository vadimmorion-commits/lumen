import { Check } from 'lucide-react';
import type { DesignStyle, Lang, Theme } from '../types/lumen';
import { t, type I18nKey } from '../i18n/translations';

export const THEME_OPTIONS: Array<{
  id: Theme;
  labelKey: I18nKey;
  isDark: boolean;
  bg: string;
  surface: string;
  accent: string;
}> = [
  { id: 'parchment', labelKey: 'theme_parchment', isDark: false, bg: '#F4EEE2', surface: '#FFFCF5', accent: '#96470A' },
  { id: 'blueprint', labelKey: 'theme_blueprint', isDark: false, bg: '#EEF3F8', surface: '#FAFCFF', accent: '#13508C' },
  { id: 'botanical', labelKey: 'theme_botanical', isDark: false, bg: '#EFF4F1', surface: '#FAFCFA', accent: '#186446' },
  { id: 'study', labelKey: 'theme_study', isDark: true, bg: '#14110C', surface: '#1E1A13', accent: '#EFB15C' },
  { id: 'slate', labelKey: 'theme_slate', isDark: true, bg: '#0D141F', surface: '#151F2E', accent: '#6DC3F5' },
  { id: 'chalkboard', labelKey: 'theme_chalkboard', isDark: true, bg: '#101A15', surface: '#17261F', accent: '#82D6A7' },
];

export const STYLE_OPTIONS: Array<{
  id: DesignStyle;
  labelKey: I18nKey;
  descKey: I18nKey;
}> = [
  { id: 'notebook', labelKey: 'style_notebook', descKey: 'style_notebook_desc' },
  { id: 'drafting', labelKey: 'style_drafting', descKey: 'style_drafting_desc' },
  { id: 'editorial', labelKey: 'style_editorial', descKey: 'style_editorial_desc' },
];

export const isDarkTheme = (theme: Theme): boolean =>
  theme === 'study' || theme === 'slate' || theme === 'chalkboard';

export function ThemeSwatchesCompact({
  lang,
  theme,
  onSelectTheme,
}: {
  lang: Lang;
  theme: Theme;
  onSelectTheme: (next: Theme) => void;
}) {
  return (
    <div
      className="grid grid-cols-6 gap-1.5"
      role="radiogroup"
      aria-label={t(lang, 'theme_picker_label')}
    >
      {THEME_OPTIONS.map((opt) => {
        const active = opt.id === theme;
        const label = t(lang, opt.labelKey);
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => onSelectTheme(opt.id)}
            className={`relative h-7 rounded-[6px] border transition-transform cursor-pointer flex items-center justify-center overflow-hidden ${
              active
                ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)] scale-105'
                : 'border-[var(--border-strong)] hover:scale-105'
            }`}
            style={{ backgroundColor: opt.bg }}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: opt.accent }}
            />
          </button>
        );
      })}
    </div>
  );
}

export function ThemeStudioStrip({
  lang,
  theme,
  designStyle,
  onSelectTheme,
  onSelectStyle,
}: {
  lang: Lang;
  theme: Theme;
  designStyle: DesignStyle;
  onSelectTheme: (next: Theme) => void;
  onSelectStyle: (next: DesignStyle) => void;
}) {
  return (
    <section className="lumen-card-flat p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <h2 className="font-display text-xl font-semibold text-[var(--text)]">
          {t(lang, 'studio_title')}
        </h2>
        <p className="text-xs text-[var(--muted)]">{t(lang, 'studio_subtitle')}</p>
      </div>

      {/* 3 layout styles */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          {t(lang, 'style_picker_label')}
        </p>
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          role="radiogroup"
          aria-label={t(lang, 'style_picker_label')}
        >
          {STYLE_OPTIONS.map((opt) => {
            const active = opt.id === designStyle;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectStyle(opt.id)}
                className={`p-3.5 text-left border transition-colors cursor-pointer rounded-[var(--r-sm)] ${
                  active
                    ? 'bg-[var(--accent-soft)]/55 border-[var(--accent)]'
                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-sm text-[var(--text)]">
                    {t(lang, opt.labelKey)}
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />}
                </div>
                <p className="text-xs text-[var(--muted)] mt-1 leading-snug">
                  {t(lang, opt.descKey)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 color themes */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          {t(lang, 'theme_picker_label')}
        </p>
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
          role="radiogroup"
          aria-label={t(lang, 'theme_picker_label')}
        >
          {THEME_OPTIONS.map((opt) => {
            const active = opt.id === theme;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectTheme(opt.id)}
                className={`p-2.5 text-left border rounded-[var(--r-sm)] transition-colors cursor-pointer flex items-center gap-2.5 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]/45'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-[5px] border shrink-0 flex items-center justify-center"
                  style={{
                    backgroundColor: opt.bg,
                    borderColor: active ? opt.accent : 'rgba(128,128,128,0.35)',
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: opt.accent }}
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-[var(--text)] truncate">
                    {t(lang, opt.labelKey)}
                  </span>
                  <span className="block text-[10px] text-[var(--muted)]">
                    {opt.isDark ? t(lang, 'theme_mode_dark') : t(lang, 'theme_mode_light')}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
