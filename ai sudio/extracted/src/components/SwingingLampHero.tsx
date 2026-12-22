import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { DesignStyle, Lang } from '../types/lumen';
import { t } from '../i18n/translations';

interface Props {
  lang: Lang;
  designStyle: DesignStyle;
  onOpenTask: () => void;
}

const MOTES = [
  { x: 132, y: 120, r: 1.6, delay: '0s', dur: '5.2s' },
  { x: 196, y: 102, r: 1.2, delay: '1.1s', dur: '6.1s' },
  { x: 162, y: 158, r: 1.4, delay: '2.4s', dur: '4.8s' },
  { x: 214, y: 146, r: 1.1, delay: '0.6s', dur: '5.8s' },
  { x: 118, y: 178, r: 1.3, delay: '3.2s', dur: '6.4s' },
  { x: 178, y: 92, r: 1.0, delay: '1.8s', dur: '5.0s' },
];

export function SwingingLampHero({ lang, designStyle, onOpenTask }: Props) {
  // Pendulum state: natural gentle sway + interactive nudge impulse
  const [angleDeg, setAngleDeg] = useState(0);
  const [dimmed, setDimmed] = useState(false);
  const physicsRef = useRef({
    extraAngle: 0,
    extraVel: 0,
    t: 0,
    dragging: false,
    lastX: 0,
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = physicsRef.current;
      p.t += dt;

      if (!p.dragging) {
        // Damped harmonic spring back to gentle ambient pendulum sway
        const stiffness = 8.5;
        const damping = 1.6;
        const acc = -stiffness * p.extraAngle - damping * p.extraVel;
        p.extraVel += acc * dt;
        p.extraAngle += p.extraVel * dt;
      }

      // Gentle ambient pendulum sway (±4.8 deg, natural ~4.4s period)
      const baseSway = Math.sin(p.t * 1.42) * 4.8 + Math.sin(p.t * 0.61) * 0.9;
      const combined = Math.max(-22, Math.min(22, baseSway + p.extraAngle));
      setAngleDeg(combined);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const nudgeLamp = (dir = 1) => {
    physicsRef.current.extraVel += dir * 24;
  };

  const handlePointerEnter = () => {
    if (Math.abs(physicsRef.current.extraVel) < 4) {
      physicsRef.current.extraVel += (angleDeg >= 0 ? -1 : 1) * 14;
    }
  };

  // Compute dynamic light geometry from current swing angle
  const rad = (angleDeg * Math.PI) / 180;
  // Lamp pivot is at (170, 0), bulb hangs at distance ~46px
  const bulbX = 170 - Math.sin(rad) * 46;
  const bulbY = Math.cos(rad) * 46;
  // Projected light pool center on the notebook desk surface (y ≈ 180..255)
  const beamShiftX = -Math.sin(rad) * 195;
  const poolCx = 170 + beamShiftX * 0.68;
  // Sheet shadow slides subtly opposite to the light
  const shadowShiftX = -beamShiftX * 0.08;
  // Brightness breathes slightly with swing angle & dimmer toggle
  const intensityBase = dimmed ? 0.36 : 1;
  const angleFactor = 1 - Math.abs(angleDeg) / 60;
  const beamOpacity = (0.48 + 0.14 * Math.sin(rad * 3)) * intensityBase * angleFactor;
  const sheetRotation = designStyle === 'drafting' ? -1.5 : designStyle === 'editorial' ? 0 : -3.5;

  return (
    <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-2">
      <div
        className="relative w-full max-w-[350px] select-none"
        onPointerEnter={handlePointerEnter}
      >
        <svg
          viewBox="0 0 340 318"
          className="w-full h-auto block cursor-pointer"
          role="img"
          aria-label={t(lang, 'lamp_aria')}
          onClick={() => {
            nudgeLamp(angleDeg >= 0 ? -1 : 1);
            onOpenTask();
          }}
        >
          <defs>
            {/* Dynamic light pool that tracks the swinging lamp */}
            <radialGradient
              id="lumen-swing-glow"
              cx={`${Math.max(12, Math.min(88, (poolCx / 340) * 100))}%`}
              cy="44%"
              r="58%"
            >
              <stop offset="0%" stopColor="var(--glow-strong)" stopOpacity={intensityBase} />
              <stop offset="50%" stopColor="var(--glow-soft)" stopOpacity={intensityBase * 0.85} />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>

            {/* Light cone gradient */}
            <linearGradient id="lumen-swing-cone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--glow-strong)" stopOpacity={beamOpacity} />
              <stop offset="58%" stopColor="var(--glow-soft)" stopOpacity={beamOpacity * 0.5} />
              <stop offset="100%" stopColor="var(--glow-soft)" stopOpacity="0" />
            </linearGradient>

            {/* Warm bulb filament halo */}
            <radialGradient id="lumen-bulb-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--accent-soft)" stopOpacity={intensityBase} />
              <stop offset="45%" stopColor="var(--glow-strong)" stopOpacity={0.75 * intensityBase} />
              <stop offset="100%" stopColor="var(--glow-soft)" stopOpacity="0" />
            </radialGradient>

            {/* Soft clipping mask for drifting dust motes */}
            <clipPath id="lumen-beam-clip">
              <polygon
                points={`${bulbX - 24},${bulbY} ${bulbX + 24},${bulbY} ${
                  170 + beamShiftX + 135
                },276 ${170 + beamShiftX - 135},276`}
              />
            </clipPath>
          </defs>

          {/* Subtle ambient glow pool behind the notebook sheet */}
          <ellipse
            cx={poolCx}
            cy="168"
            rx="148"
            ry="128"
            fill="url(#lumen-swing-glow)"
          />

          {/* Sweeping desk highlight ellipse near the bottom of the sheet */}
          <ellipse
            cx={poolCx}
            cy="264"
            rx={116 + Math.abs(angleDeg) * 1.4}
            ry="22"
            fill="var(--glow-soft)"
            opacity={0.75 * intensityBase}
          />

          {/* Dynamic shadow beneath worksheet shifting opposite to the lamp */}
          <g transform={`translate(${shadowShiftX}, 8) rotate(${sheetRotation} 170 178)`}>
            <rect
              x="76"
              y="84"
              width="188"
              height="194"
              rx={designStyle === 'drafting' ? 2 : designStyle === 'editorial' ? 0 : 14}
              fill="var(--ink-line)"
              opacity="0.09"
            />
          </g>

          {/* Interactive worksheet sheet */}
          <g transform={`rotate(${sheetRotation} 170 178)`}>
            <rect
              x="76"
              y="82"
              width="188"
              height="196"
              rx={designStyle === 'drafting' ? 2 : designStyle === 'editorial' ? 0 : 14}
              fill="var(--surface)"
              stroke={designStyle === 'editorial' ? 'var(--ink-line)' : 'var(--border-strong)'}
              strokeWidth={designStyle === 'editorial' ? '1.8' : '1.2'}
            />
            {designStyle === 'drafting' && (
              <>
                <line x1="76" y1="98" x2="264" y2="98" stroke="var(--fig-grid-major)" strokeWidth="0.7" />
                <line x1="76" y1="146" x2="264" y2="146" stroke="var(--fig-grid)" strokeWidth="0.6" />
                <line x1="76" y1="194" x2="264" y2="194" stroke="var(--fig-grid)" strokeWidth="0.6" />
                <path d="M72 88v-10h10M258 78h10v10M72 272v10h10M258 282h10v-10" fill="none" stroke="var(--accent)" strokeWidth="1.2" opacity="0.7" />
              </>
            )}
            <line x1="94" y1="130" x2="246" y2="130" stroke="var(--border)" strokeWidth="0.9" />
            <text
              x="170"
              y="116"
              textAnchor="middle"
              fill="var(--text)"
              fontFamily="var(--font-mono)"
              fontSize="14.5"
              fontWeight="700"
            >
              x² − 5x + 6 = 0
            </text>

            <circle cx="106" cy="156" r="9" fill="var(--accent-soft)" stroke="var(--border)" />
            <text x="106" y="159.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--accent)">1</text>
            <rect x="124" y="151" width="108" height="9" rx={designStyle === 'drafting' ? 1 : 4.5} fill="var(--surface-2)" />

            <circle cx="106" cy="186" r="9" fill="var(--accent-soft)" stroke="var(--border)" />
            <text x="106" y="189.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--accent)">2</text>
            <rect x="124" y="181" width="84" height="9" rx={designStyle === 'drafting' ? 1 : 4.5} fill="var(--surface-2)" />

            {/* Live parabola preview */}
            <path
              d="M124 222 Q170 198 216 222"
              fill="none"
              stroke="var(--highlight)"
              strokeWidth="1.7"
              strokeDasharray="3 2"
              opacity="0.85"
            />
            <circle cx="146" cy="212" r="2.7" fill="var(--highlight)" />
            <circle cx="194" cy="212" r="2.7" fill="var(--highlight)" />

            {/* Sheet highlight sweep from moving lamp */}
            <rect
              x="76"
              y="82"
              width="188"
              height="196"
              rx={designStyle === 'drafting' ? 2 : designStyle === 'editorial' ? 0 : 14}
              fill="url(#lumen-swing-glow)"
              opacity={dimmed ? 0.14 : 0.32}
              pointerEvents="none"
            />

            <text
              x="100"
              y="252"
              fill="var(--accent)"
              fontFamily="var(--font-mono)"
              fontSize="14"
              fontWeight="700"
            >
              x = 2, x = 3
            </text>
            <line x1="98" y1="258" x2="210" y2="258" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* Moving light beam cone layered smoothly above sheet */}
          <polygon
            points={`${bulbX - 24},${bulbY} ${bulbX + 24},${bulbY} ${
              170 + beamShiftX + 135
            },276 ${170 + beamShiftX - 135},276`}
            fill="url(#lumen-swing-cone)"
            pointerEvents="none"
          />

          {/* Floating dust motes illuminated inside the beam */}
          {!dimmed && (
            <g clipPath="url(#lumen-beam-clip)" pointerEvents="none">
              {MOTES.map((m, i) => (
                <circle
                  key={i}
                  cx={m.x + beamShiftX * 0.25}
                  cy={m.y}
                  r={m.r}
                  fill="var(--accent)"
                  className="lamp-mote"
                  style={{
                    animationDelay: m.delay,
                    animationDuration: m.dur,
                  }}
                />
              ))}
            </g>
          )}

          {/* Swinging pendant lamp assembly anchored cleanly at (170, 0) */}
          <g transform={`rotate(${angleDeg.toFixed(2)} 170 0)`}>
            {/* Ceiling canopy mount */}
            <rect x="161" y="0" width="18" height="4" rx="2" fill="var(--border-strong)" />
            {/* Braided cord */}
            <line x1="170" y1="4" x2="170" y2="22" stroke="var(--accent)" strokeWidth="2.4" />
            {/* Brass collar */}
            <rect x="163" y="20" width="14" height="5" rx="2" fill="var(--border-strong)" />
            {/* Lamp shade */}
            <path d="M138 44h64l-12-20h-40z" fill="var(--accent)" />
            {/* Subtle highlight rim on shade */}
            <line x1="141" y1="42" x2="199" y2="42" stroke="var(--accent-soft)" strokeWidth="1.2" opacity="0.6" />
            {/* Bulb halo breathing */}
            <circle
              cx="170"
              cy="47"
              r="22"
              fill="url(#lumen-bulb-halo)"
              className={dimmed ? undefined : 'lamp-filament-breathe'}
            />
            {/* Glowing bulb */}
            <circle
              cx="170"
              cy="46"
              r="6.5"
              fill={dimmed ? 'var(--surface-2)' : 'var(--accent-soft)'}
              stroke="var(--accent)"
              strokeWidth="1"
            />
          </g>

          {/* Verified stamp badge */}
          <g transform="translate(262, 236)">
            <circle cx="0" cy="0" r="26" fill="var(--surface)" stroke="var(--ok)" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="21" fill="none" stroke="var(--ok)" strokeWidth="1" strokeDasharray="3 2" />
            <path d="M-8 1l5.5 5.5L9 -6" fill="none" stroke="var(--ok)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>

      {/* Subtle interactive lamp controls directly below */}
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <button
          type="button"
          onClick={() => nudgeLamp(angleDeg >= 0 ? -1.2 : 1.2)}
          className="px-2.5 py-1 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          {t(lang, 'lamp_nudge')}
        </button>
        <button
          type="button"
          onClick={() => setDimmed((d) => !d)}
          className="px-2.5 py-1 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1 cursor-pointer"
          aria-pressed={dimmed}
        >
          <Sparkles className="w-3 h-3" />
          <span>{dimmed ? t(lang, 'lamp_bright') : t(lang, 'lamp_dim')}</span>
        </button>
      </div>
    </div>
  );
}
