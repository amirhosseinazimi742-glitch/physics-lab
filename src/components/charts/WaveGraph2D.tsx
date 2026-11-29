import { useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import {
  WaveParameters,
  evaluateTransverseVelocity,
  evaluateTravelingWaveY,
  generateWaveProfile,
} from '../../physics/waveEngine';

interface WaveGraph2DProps {
  params: WaveParameters;
  simTime: number;
  showMarkedParticle: boolean;
}

const SVG_W = 760;
const SVG_H = 290;
const PAD_L = 56;
const PAD_R = 24;
const PAD_T = 24;
const PAD_B = 42;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;
const X_MIN = 0;
const X_MAX = 12;
const Y_RANGE = 2.2; // -2.2m to +2.2m

function mapX(x: number): number {
  return PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
}

function mapY(y: number): number {
  const clamped = Math.max(-Y_RANGE, Math.min(Y_RANGE, y));
  return PAD_T + ((Y_RANGE - clamped) / (2 * Y_RANGE)) * PLOT_H;
}

export function WaveGraph2D({ params, simTime, showMarkedParticle }: WaveGraph2DProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const profile = useMemo(
    () => generateWaveProfile(simTime, params, X_MIN, X_MAX, 180),
    [simTime, params],
  );

  const wavePath = useMemo(() => {
    if (profile.length === 0) return '';
    return profile
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(2)} ${mapY(pt.y).toFixed(2)}`)
      .join(' ');
  }, [profile]);

  const markedY = useMemo(
    () => evaluateTravelingWaveY(6.0, simTime, params),
    [simTime, params],
  );

  const hoverPoint = useMemo(() => {
    if (hoverX === null) return null;
    const y = evaluateTravelingWaveY(hoverX, simTime, params);
    const vy = evaluateTransverseVelocity(hoverX, simTime, params);
    return { x: hoverX, y, vy };
  }, [hoverX, simTime, params]);

  // First crest indicator for wavelength visual bracket
  const wavelengthGuide = useMemo(() => {
    const startX = 1.0;
    const endX = startX + params.wavelength;
    if (endX > X_MAX - 0.3) return null;
    return {
      x1: mapX(startX),
      x2: mapX(endX),
      y: mapY(Y_RANGE * 0.85),
    };
  }, [params.wavelength]);

  const handleExportSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wave-graph-t${simTime.toFixed(2)}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1526]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            نمودار همگام دوبعدی مکان-مکان موج در لحظه <span dir="ltr" className="font-mono text-cyan-600 dark:text-cyan-400">t = {simTime.toFixed(2)} s</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            نشانگر ماوس را روی نمودار حرکت دهید تا مختصات لحظه‌ای و تندی عرضی ذره را ببینید.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportSvg}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Download className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
          <span>خروجی SVG نمودار</span>
        </button>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-slate-200/80 bg-slate-50 dark:border-slate-800 dark:bg-[#080E1B]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full cursor-crosshair select-none"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const svgX = ((e.clientX - rect.left) / rect.width) * SVG_W;
            const physX = X_MIN + ((svgX - PAD_L) / PLOT_W) * (X_MAX - X_MIN);
            if (physX >= X_MIN && physX <= X_MAX) {
              setHoverX(physX);
            } else {
              setHoverX(null);
            }
          }}
          onMouseLeave={() => setHoverX(null)}
        >
          {/* Horizontal grid lines */}
          {[-2, -1, 0, 1, 2].map((yVal) => {
            const py = mapY(yVal);
            return (
              <g key={yVal}>
                <line
                  x1={PAD_L}
                  y1={py}
                  x2={SVG_W - PAD_R}
                  y2={py}
                  stroke={yVal === 0 ? 'rgba(148,163,184,0.65)' : 'rgba(148,163,184,0.2)'}
                  strokeWidth={yVal === 0 ? 1.5 : 1}
                  strokeDasharray={yVal === 0 ? undefined : '4 4'}
                />
                <text
                  x={PAD_L - 8}
                  y={py + 4}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {yVal > 0 ? `+${yVal}` : yVal}m
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines */}
          {[0, 2, 4, 6, 8, 10, 12].map((xVal) => {
            const px = mapX(xVal);
            return (
              <g key={xVal}>
                <line
                  x1={px}
                  y1={PAD_T}
                  x2={px}
                  y2={SVG_H - PAD_B}
                  stroke="rgba(148,163,184,0.2)"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
                <text
                  x={px}
                  y={SVG_H - PAD_B + 18}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {xVal}m
                </text>
              </g>
            );
          })}

          {/* Axis Labels */}
          <text x={SVG_W / 2} y={SVG_H - 6} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">
            x (m)
          </text>
          <text
            x={14}
            y={SVG_H / 2}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            transform={`rotate(-90 14 ${SVG_H / 2})`}
          >
            y(x,t) [m]
          </text>

          {/* Amplitude Envelope Reference Lines (+A and -A) */}
          <line
            x1={PAD_L}
            y1={mapY(params.amplitude)}
            x2={SVG_W - PAD_R}
            y2={mapY(params.amplitude)}
            stroke="#06b6d4"
            strokeOpacity="0.35"
            strokeDasharray="6 4"
          />
          <line
            x1={PAD_L}
            y1={mapY(-params.amplitude)}
            x2={SVG_W - PAD_R}
            y2={mapY(-params.amplitude)}
            stroke="#06b6d4"
            strokeOpacity="0.35"
            strokeDasharray="6 4"
          />

          {/* Wavelength visual bracket */}
          {wavelengthGuide && (
            <g>
              <line
                x1={wavelengthGuide.x1}
                y1={wavelengthGuide.y}
                x2={wavelengthGuide.x2}
                y2={wavelengthGuide.y}
                stroke="#8b5cf6"
                strokeWidth="2"
              />
              <line x1={wavelengthGuide.x1} y1={wavelengthGuide.y - 5} x2={wavelengthGuide.x1} y2={wavelengthGuide.y + 5} stroke="#8b5cf6" strokeWidth="2" />
              <line x1={wavelengthGuide.x2} y1={wavelengthGuide.y - 5} x2={wavelengthGuide.x2} y2={wavelengthGuide.y + 5} stroke="#8b5cf6" strokeWidth="2" />
              <text
                x={(wavelengthGuide.x1 + wavelengthGuide.x2) / 2}
                y={wavelengthGuide.y - 6}
                textAnchor="middle"
                fill="#8b5cf6"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                λ = {params.wavelength.toFixed(2)} m
              </text>
            </g>
          )}

          {/* Main Wave Curve */}
          <path d={wavePath} fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />

          {/* Marked Particle at x = 6m (syncs with golden 3D sphere) */}
          {showMarkedParticle && (
            <g>
              <line
                x1={mapX(6)}
                y1={mapY(0)}
                x2={mapX(6)}
                y2={mapY(markedY)}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <circle
                cx={mapX(6)}
                cy={mapY(markedY)}
                r="6"
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Hover Crosshair */}
          {hoverPoint && (
            <g>
              <line
                x1={mapX(hoverPoint.x)}
                y1={PAD_T}
                x2={mapX(hoverPoint.x)}
                y2={SVG_H - PAD_B}
                stroke="#38bdf8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={mapX(hoverPoint.x)}
                cy={mapY(hoverPoint.y)}
                r="5"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          )}
        </svg>

        {hoverPoint && (
          <div
            dir="ltr"
            className="pointer-events-none absolute top-2 left-2 rounded-md border border-slate-300 bg-white/95 px-2.5 py-1 font-mono text-[11px] text-slate-800 shadow-xs tabular-nums dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100"
          >
            x = {hoverPoint.x.toFixed(2)} m | y = {hoverPoint.y.toFixed(3)} m | v_y = {hoverPoint.vy.toFixed(2)} m/s
          </div>
        )}
      </div>
    </div>
  );
}
