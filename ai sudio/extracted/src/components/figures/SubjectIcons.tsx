import type { FigureKind } from '../../types/lumen';

export function LumenBrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M16 4v4M7.5 7.5l2.8 2.8M24.5 7.5l-2.8 2.8M4 14h4M24 14h4" />
      <path d="M10 22a6 6 0 0 1 12 0" />
      <path d="M6 26h20" />
    </svg>
  );
}

export function SubjectIcon({
  subject,
  size = 24,
}: {
  subject: 'math' | 'physics' | 'chemistry';
  size?: number;
}) {
  if (subject === 'math') {
    // Drafting compass + right triangle pictogram
    return (
      <svg
        viewBox="0 0 28 28"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 23h20L4 5v18z" />
        <path d="M4 19h4v4" />
        <path d="M19 4l-3 7m3-7l3 7m-4.6-2.5h3.2" opacity="0.65" />
      </svg>
    );
  }
  if (subject === 'physics') {
    // Pendulum / harmonic wave pictogram
    return (
      <svg
        viewBox="0 0 28 28"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 16c2.5-7 5-7 7.5 0s5 7 7.5 0 5-7 7 0" />
        <path d="M14 4v5" opacity="0.6" />
        <circle cx="14" cy="11" r="2.2" opacity="0.6" />
      </svg>
    );
  }
  // Chemistry flask / molecular bond pictogram
  return (
    <svg
      viewBox="0 0 28 28"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 4h6M12 4v6l-6.5 11a2 2 0 0 0 1.7 3h13.6a2 2 0 0 0 1.7-3L16 10V4" />
      <path d="M8.5 18h11" opacity="0.65" />
      <circle cx="12" cy="21" r="1" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="20.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FigureKindIcon({
  kind,
  size = 16,
}: {
  kind: FigureKind | null;
  size?: number;
}) {
  if (kind === 'geometry_plane') {
    return (
      <svg
        viewBox="0 0 20 20"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 16h14L3 4v12z" />
        <path d="M3 13h3v3" />
      </svg>
    );
  }
  if (kind === 'solid_3d') {
    return (
      <svg
        viewBox="0 0 20 20"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10 2.5l6.5 3.6v7.8L10 17.5l-6.5-3.6V6.1L10 2.5z" />
        <path d="M10 10l6.5-3.9M10 10L3.5 6.1M10 10v7.5" />
      </svg>
    );
  }
  if (kind === 'function_graph') {
    return (
      <svg
        viewBox="0 0 20 20"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 16V4M3 16h14" opacity="0.65" />
        <path d="M4.5 5.5c2 8.5 5 10.5 11 0" />
      </svg>
    );
  }
  if (kind === 'number_line') {
    return (
      <svg
        viewBox="0 0 20 20"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 10h16M15.5 7.5L18 10l-2.5 2.5" />
        <circle cx="7" cy="10" r="2.2" fill="var(--surface)" />
        <path d="M9.2 10H16" strokeWidth="2.4" />
      </svg>
    );
  }
  if (kind === 'solution_map') {
    return (
      <svg
        viewBox="0 0 20 20"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="4" cy="10" r="2" />
        <circle cx="10" cy="10" r="2" />
        <circle cx="16" cy="10" r="2" />
        <path d="M6 10h2M12 10h2" />
      </svg>
    );
  }
  if (kind === 'force_diagram') {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 16h14M10 10V3M7.5 5.5L10 3l2.5 2.5" />
        <path d="M10 10l6-3" opacity="0.7" />
        <circle cx="10" cy="10" r="2" />
      </svg>
    );
  }
  if (kind === 'circuit') {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="14" height="12" rx="1.5" />
        <rect x="7" y="2.2" width="6" height="3.6" fill="var(--surface)" />
        <path d="M8 14v4M12 15v2" />
      </svg>
    );
  }
  if (kind === 'optics_ray') {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 2v16M8 4l2-2 2 2M8 16l2 2 2-2" />
        <path d="M2 7h8l7 6" />
      </svg>
    );
  }
  if (kind === 'molecule') {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="10" cy="6" r="2.6" />
        <circle cx="4.8" cy="14.5" r="2" />
        <circle cx="15.2" cy="14.5" r="2" />
        <path d="M8.6 8.3L5.9 12.7M11.4 8.3l2.7 4.4" />
      </svg>
    );
  }
  if (kind === 'reaction_scheme') {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="6" width="5" height="8" rx="1.2" />
        <path d="M8.5 10h3.5M10.5 8l2 2-2 2" />
        <rect x="13" y="6" width="5" height="8" rx="1.2" />
      </svg>
    );
  }
  if (kind === 'stoich_table') {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M3 5h14M3 10h9M3 15h12" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="14" height="12" rx="2" />
      <path d="M6.5 8h7M6.5 12h4.5" />
    </svg>
  );
}
