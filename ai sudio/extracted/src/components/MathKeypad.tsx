import { Delete, X } from 'lucide-react';
import type { Lang } from '../types/lumen';
import { t } from '../i18n/translations';

interface Props {
  lang: Lang;
  onInsert: (token: string, cursorBack?: number) => void;
  onBackspace: () => void;
  onApplyTemplate: (templateId: 'ex_quad' | 'ex_pythagoras' | 'ex_ineq') => void;
  onClose?: () => void;
  compact?: boolean;
}

type KeyDef = {
  label: string;
  insert: string;
  cursorBack?: number;
  tone?: 'op' | 'var' | 'fn' | 'num';
  aria?: string;
};

const ROW_VARS: KeyDef[] = [
  { label: 'x', insert: 'x', tone: 'var' },
  { label: 'y', insert: 'y', tone: 'var' },
  { label: 'a', insert: 'a', tone: 'var' },
  { label: 'b', insert: 'b', tone: 'var' },
  { label: 'c', insert: 'c', tone: 'var' },
  { label: '_', insert: '_', tone: 'fn', aria: 'Подстрочный индекс' },
  { label: 'π', insert: 'pi', tone: 'fn' },
];

const ROW_OPS: KeyDef[] = [
  { label: '(', insert: '(', tone: 'fn' },
  { label: ')', insert: ')', tone: 'fn' },
  { label: 'a/b', insert: '()/()', cursorBack: 4, tone: 'fn', aria: 'Дробь' },
  { label: '√', insert: 'sqrt()', cursorBack: 1, tone: 'fn', aria: 'Квадратный корень' },
  { label: '^', insert: '^', tone: 'op', aria: 'Степень' },
  { label: '≤', insert: '<=', tone: 'op' },
  { label: '≥', insert: '>=', tone: 'op' },
];

const ROW_NUMS_1: KeyDef[] = [
  { label: '7', insert: '7', tone: 'num' },
  { label: '8', insert: '8', tone: 'num' },
  { label: '9', insert: '9', tone: 'num' },
  { label: '÷', insert: '/', tone: 'op' },
  { label: '+', insert: '+', tone: 'op' },
];

const ROW_NUMS_2: KeyDef[] = [
  { label: '4', insert: '4', tone: 'num' },
  { label: '5', insert: '5', tone: 'num' },
  { label: '6', insert: '6', tone: 'num' },
  { label: '×', insert: '*', tone: 'op' },
  { label: '−', insert: '-', tone: 'op' },
];

const ROW_NUMS_3: KeyDef[] = [
  { label: '1', insert: '1', tone: 'num' },
  { label: '2', insert: '2', tone: 'num' },
  { label: '3', insert: '3', tone: 'num' },
  { label: '0', insert: '0', tone: 'num' },
  { label: '.', insert: '.', tone: 'num' },
];

export function MathKeypad({
  lang,
  onInsert,
  onBackspace,
  onApplyTemplate,
  onClose,
  compact = false,
}: Props) {
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();

  const btnStyle = (tone: KeyDef['tone']) => {
    if (tone === 'op') {
      return 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--border-strong)] font-semibold hover:brightness-95';
    }
    if (tone === 'var') {
      return 'bg-[var(--surface)] text-[var(--text)] border-[var(--border-strong)] font-display italic font-semibold text-base hover:border-[var(--accent)]';
    }
    if (tone === 'fn') {
      return 'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)] font-medium hover:border-[var(--accent)]';
    }
    return 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] font-mono font-semibold hover:border-[var(--accent)]';
  };

  const renderKey = (k: KeyDef) => (
    <button
      key={k.label}
      type="button"
      onMouseDown={keepFocus}
      onClick={() => onInsert(k.insert, k.cursorBack)}
      aria-label={k.aria ?? k.label}
      className={`${compact ? 'min-h-[44px] text-sm' : 'min-h-[44px] text-[15px]'} rounded-[var(--r-sm)] border transition-colors active:scale-[0.97] cursor-pointer flex items-center justify-center select-none ${btnStyle(k.tone)}`}
    >
      {k.label}
    </button>
  );

  return (
    <div
      className="lumen-card p-3 sm:p-4 space-y-2.5 bg-[var(--bg-accent)]"
      role="group"
      aria-label={t(lang, 'custom_keypad_title')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          {t(lang, 'custom_keypad_title')}
        </span>
        {onClose && (
          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={onClose}
            aria-label={t(lang, 'custom_keypad_hide')}
            className="w-8 h-8 rounded-[var(--r-sm)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick templates strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => onApplyTemplate('ex_quad')}
          className="min-h-[34px] px-2.5 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] cursor-pointer"
        >
          x² − 5x + 6 = 0
        </button>
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => onApplyTemplate('ex_pythagoras')}
          className="min-h-[34px] px-2.5 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] cursor-pointer"
        >
          {t(lang, 'custom_tpl_pythagoras')}
        </button>
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => onApplyTemplate('ex_ineq')}
          className="min-h-[34px] px-2.5 rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] cursor-pointer"
        >
          3x − 6 &gt; 0
        </button>
      </div>

      {/* Variables row */}
      <div className="grid grid-cols-7 gap-1.5">{ROW_VARS.map(renderKey)}</div>
      {/* Functions & comparisons row */}
      <div className="grid grid-cols-7 gap-1.5">{ROW_OPS.map(renderKey)}</div>
      {/* Numbers & basic operators */}
      <div className="grid grid-cols-5 gap-1.5">{ROW_NUMS_1.map(renderKey)}</div>
      <div className="grid grid-cols-5 gap-1.5">{ROW_NUMS_2.map(renderKey)}</div>
      <div className="grid grid-cols-5 gap-1.5">{ROW_NUMS_3.map(renderKey)}</div>

      {/* Bottom equals + backspace row */}
      <div className="grid grid-cols-5 gap-1.5">
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => onInsert(' = ')}
          className="col-span-3 min-h-[44px] rounded-[var(--r-sm)] bg-[var(--accent)] text-[var(--accent-ink)] font-mono text-base font-bold hover:bg-[var(--accent-hover)] transition-colors active:scale-[0.98] cursor-pointer"
        >
          =
        </button>
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={onBackspace}
          aria-label="Backspace"
          className="col-span-2 min-h-[44px] rounded-[var(--r-sm)] bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text)] hover:border-[var(--danger)] hover:text-[var(--danger)] transition-colors active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 text-sm font-medium"
        >
          <Delete className="w-4 h-4" />
          <span>⌫</span>
        </button>
      </div>
    </div>
  );
}
