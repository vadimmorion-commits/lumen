import { Fragment, type ReactNode } from 'react';
import { parseMathFormula, type MathAst } from '../engine/mathFormula';

interface Props {
  source: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const CMP_MAP: Record<string, string> = {
  '=': '=',
  '<': '<',
  '>': '>',
  '<=': '≤',
  '>=': '≥',
  '!=': '≠',
};

function needsParens(parent: MathAst, child: MathAst, side: 'left' | 'right'): boolean {
  if (parent.kind === 'binary' && parent.op === '^') {
    if (side === 'left') {
      return child.kind === 'binary' || child.kind === 'unary';
    }
    return false;
  }
  if (parent.kind === 'binary' && parent.op === '*') {
    return child.kind === 'binary' && (child.op === '+' || child.op === '-');
  }
  if (parent.kind === 'binary' && parent.op === '-' && side === 'right') {
    return child.kind === 'binary' && (child.op === '+' || child.op === '-');
  }
  if (parent.kind === 'unary') {
    return child.kind === 'binary' && (child.op === '+' || child.op === '-');
  }
  return false;
}

function renderNode(node: MathAst, keyPrefix: string): ReactNode {
  switch (node.kind) {
    case 'num':
      return (
        <span key={keyPrefix} className="tabular-nums not-italic">
          {node.value}
        </span>
      );
    case 'const':
      return (
        <span key={keyPrefix} className="not-italic">
          π
        </span>
      );
    case 'sym':
      return (
        <span key={keyPrefix} className="italic font-medium tracking-[0.01em]">
          {node.name}
          {node.sub && (
            <sub className="not-italic text-[0.68em] leading-none ml-[0.5px] -bottom-[0.22em]">
              {node.sub}
            </sub>
          )}
        </span>
      );
    case 'unary': {
      const inner = renderNode(node.arg, `${keyPrefix}u`);
      return (
        <span key={keyPrefix} className="inline-flex items-baseline">
          <span className="mr-[1px]">{node.op === '-' ? '−' : '+'}</span>
          {needsParens(node, node.arg, 'right') ? (
            <>
              <span>(</span>
              {inner}
              <span>)</span>
            </>
          ) : (
            inner
          )}
        </span>
      );
    }
    case 'func': {
      const inner = renderNode(node.arg, `${keyPrefix}f`);
      if (node.name === 'sqrt') {
        return (
          <span
            key={keyPrefix}
            className="inline-flex items-stretch align-middle mx-[1px]"
          >
            <svg
              viewBox="0 0 11 22"
              className="w-[0.62em] h-[1.28em] shrink-0 self-stretch text-current -mr-[1px]"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M1 12.5 L3.8 19.5 L10 2.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span className="border-t-[1.5px] border-current px-[3px] pt-[1px] leading-[1.2]">
              {inner}
            </span>
          </span>
        );
      }
      if (node.name === 'abs') {
        return (
          <span key={keyPrefix} className="inline-flex items-center mx-[1px]">
            <span className="px-[1px] opacity-85">|</span>
            {inner}
            <span className="px-[1px] opacity-85">|</span>
          </span>
        );
      }
      return (
        <span key={keyPrefix} className="inline-flex items-baseline">
          <span className="not-italic mr-[1px]">{node.name}</span>
          <span>(</span>
          {inner}
          <span>)</span>
        </span>
      );
    }
    case 'binary': {
      if (node.op === '/') {
        return (
          <span
            key={keyPrefix}
            className="inline-flex flex-col items-center align-middle mx-[3px] leading-[1.08] text-[0.88em]"
          >
            <span className="px-[4px] pb-[2px] border-b-[1.4px] border-current w-full text-center">
              {renderNode(node.left, `${keyPrefix}n`)}
            </span>
            <span className="px-[4px] pt-[2px] text-center">
              {renderNode(node.right, `${keyPrefix}d`)}
            </span>
          </span>
        );
      }
      if (node.op === '^') {
        const leftNode = renderNode(node.left, `${keyPrefix}b`);
        return (
          <span key={keyPrefix} className="inline-flex items-baseline">
            {needsParens(node, node.left, 'left') ? (
              <>
                <span>(</span>
                {leftNode}
                <span>)</span>
              </>
            ) : (
              leftNode
            )}
            <sup className="text-[0.68em] leading-none ml-[0.5px] -top-[0.42em] font-medium">
              {renderNode(node.right, `${keyPrefix}e`)}
            </sup>
          </span>
        );
      }
      if (node.op === '*') {
        // Hide dot between number and variable/const/func for textbook elegance (2x, 3√5, 2π)
        const hideDot =
          node.left.kind === 'num' &&
          (node.right.kind === 'sym' ||
            node.right.kind === 'const' ||
            node.right.kind === 'func');
        const l = renderNode(node.left, `${keyPrefix}l`);
        const r = renderNode(node.right, `${keyPrefix}r`);
        return (
          <Fragment key={keyPrefix}>
            {needsParens(node, node.left, 'left') ? <>({l})</> : l}
            {hideDot ? (
              <span className="mx-[0.5px]" />
            ) : (
              <span className="mx-[3px] opacity-80">·</span>
            )}
            {needsParens(node, node.right, 'right') ? <>({r})</> : r}
          </Fragment>
        );
      }
      const l = renderNode(node.left, `${keyPrefix}l`);
      const r = renderNode(node.right, `${keyPrefix}r`);
      return (
        <Fragment key={keyPrefix}>
          {needsParens(node, node.left, 'left') ? <>({l})</> : l}
          <span className="mx-[4px]">{node.op === '-' ? '−' : '+'}</span>
          {needsParens(node, node.right, 'right') ? <>({r})</> : r}
        </Fragment>
      );
    }
    case 'compare':
      return (
        <span key={keyPrefix} className="inline-flex items-center flex-wrap gap-y-1">
          <span>{renderNode(node.left, `${keyPrefix}L`)}</span>
          <span className="mx-[6px] font-semibold text-[var(--accent)]">
            {CMP_MAP[node.op] ?? node.op}
          </span>
          <span>{renderNode(node.right, `${keyPrefix}R`)}</span>
        </span>
      );
  }
}

export function MathFormula({ source, size = 'md', className = '' }: Props) {
  const trimmed = source.trim();
  if (!trimmed) return null;

  const { ast } = parseMathFormula(trimmed);
  const sizeClass =
    size === 'xl'
      ? 'text-[1.45rem] sm:text-[1.7rem]'
      : size === 'lg'
        ? 'text-[1.18rem]'
        : size === 'sm'
          ? 'text-[0.88rem]'
          : 'text-[1.02rem]';

  if (!ast) {
    // Graceful inline typographic fallback even while the user is mid-typing
    const fallback = trimmed
      .replace(/\*/g, ' · ')
      .replace(/-/g, '−')
      .replace(/pi/gi, 'π')
      .replace(/<=/g, '≤')
      .replace(/>=/g, '≥');
    return (
      <span
        className={`font-display inline-flex items-center leading-[1.35] ${sizeClass} ${className}`}
      >
        {fallback}
      </span>
    );
  }

  return (
    <span
      className={`font-display inline-flex items-center leading-[1.35] ${sizeClass} ${className}`}
    >
      {renderNode(ast, 'm')}
    </span>
  );
}
