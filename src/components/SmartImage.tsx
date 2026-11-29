import { useState } from 'react';
import { Atom } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  accentColor?: string;
  fallbackTitle?: string;
  customDiagram?: 'kinematics';
}

export function KinematicsTrackSvg() {
  return (
    <svg
      viewBox="0 0 800 500"
      className="h-full w-full bg-slate-900 dark:bg-[#091120]"
      role="img"
      aria-label="نمودار استروبوسکوپی حرکت با شتاب ثابت روی ریل هوا"
    >
      <defs>
        <linearGradient id="railGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.15" />
        </linearGradient>
        <pattern id="labGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="800" height="500" fill="url(#labGrid)" />

      {/* Parabolic x-t preview curve in background */}
      <path
        d="M 80 390 Q 420 370 720 120"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        opacity="0.45"
      />

      {/* Air Track Rail */}
      <rect x="60" y="340" width="680" height="22" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
      <rect x="60" y="340" width="680" height="8" rx="2" fill="url(#railGrad)" />

      {/* Support pillars */}
      <rect x="130" y="362" width="24" height="56" fill="#0f172a" stroke="#334155" />
      <rect x="646" y="362" width="24" height="56" fill="#0f172a" stroke="#334155" />
      <rect x="108" y="418" width="68" height="8" rx="2" fill="#334155" />
      <rect x="624" y="418" width="68" height="8" rx="2" fill="#334155" />

      {/* Ruler ticks */}
      {Array.from({ length: 17 }).map((_, i) => {
        const x = 80 + i * 40;
        return (
          <g key={i}>
            <line x1={x} y1="362" x2={x} y2={i % 4 === 0 ? 378 : 371} stroke="#64748b" strokeWidth="1.5" />
            {i % 4 === 0 && (
              <text
                x={x}
                y="394"
                fill="#94a3b8"
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                {i * 2}m
              </text>
            )}
          </g>
        );
      })}

      {/* Stroboscopic Glider snapshots showing increasing spacing x ~ t^2 */}
      {[
        { x: 95, opacity: 0.3, vLen: 26, label: 't₀' },
        { x: 165, opacity: 0.45, vLen: 46, label: 't₁' },
        { x: 285, opacity: 0.65, vLen: 72, label: 't₂' },
        { x: 465, opacity: 0.85, vLen: 100, label: 't₃' },
        { x: 660, opacity: 1, vLen: 124, label: 't₄' },
      ].map((snap, idx) => (
        <g key={idx} opacity={snap.opacity}>
          <rect
            x={snap.x - 24}
            y="302"
            width="48"
            height="34"
            rx="6"
            fill="#0284c7"
            stroke="#7dd3fc"
            strokeWidth="1.5"
          />
          <circle cx={snap.x - 12} cy="336" r="4" fill="#e2e8f0" />
          <circle cx={snap.x + 12} cy="336" r="4" fill="#e2e8f0" />
          {/* Velocity vector arrow */}
          <line
            x1={snap.x}
            y1="286"
            x2={snap.x + snap.vLen * 0.65}
            y2="286"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <polygon
            points={`${snap.x + snap.vLen * 0.65},281 ${snap.x + snap.vLen * 0.65 + 9},286 ${snap.x + snap.vLen * 0.65},291`}
            fill="#38bdf8"
          />
          <text
            x={snap.x}
            y="270"
            fill="#bae6fd"
            fontSize="12"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            {snap.label}
          </text>
        </g>
      ))}

      {/* Constant acceleration indicator */}
      <g transform="translate(86, 74)">
        <rect width="230" height="68" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(56, 189, 248, 0.35)" />
        <text x="18" y="28" fill="#38bdf8" fontSize="13" fontFamily="JetBrains Mono, monospace">
          a = const &gt; 0
        </text>
        <text x="18" y="50" fill="#cbd5e1" fontSize="12" fontFamily="JetBrains Mono, monospace">
          Δx(t) = ½at² + v₀t
        </text>
      </g>
    </svg>
  );
}

export function SmartImage({
  src,
  alt,
  className = '',
  accentColor = '#06b6d4',
  fallbackTitle = 'آزمایشگاه فیزیک',
  customDiagram,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (customDiagram === 'kinematics' && !src) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <KinematicsTrackSvg />
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 p-6 text-center text-slate-200 ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 30% 30%, ${accentColor}26, transparent 60%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <Atom className="h-10 w-10 text-cyan-400" strokeWidth={1.6} />
        <span className="text-sm font-medium text-slate-200">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
