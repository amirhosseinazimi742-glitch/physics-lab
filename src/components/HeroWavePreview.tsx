import { useEffect, useRef } from 'react';

export function HeroWavePreview() {
  const pathRef = useRef<SVGPathElement | null>(null);
  const path2Ref = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let phase = 0;

    const buildWave = (amp: number, freq: number, shift: number) => {
      const pts: string[] = [];
      for (let x = 0; x <= 600; x += 10) {
        const y = 70 + amp * Math.sin((x / 600) * Math.PI * 2 * freq - shift);
        pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const update = () => {
      if (pathRef.current) {
        pathRef.current.setAttribute('d', buildWave(32, 2.5, phase));
      }
      if (path2Ref.current) {
        path2Ref.current.setAttribute('d', buildWave(20, 2.5, phase + 1.2));
      }
    };

    update();
    if (prefersReduced) return;

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phase += dt * 2.8;
      update();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3 dark:border-slate-700/70 dark:bg-slate-900/90">
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-300">
        <span>پیش‌نمایش زنده نوسان موج سینوسی</span>
        <span dir="ltr" className="font-mono text-cyan-600 dark:text-cyan-400">
          y(x,t) = A sin(kx - ωt)
        </span>
      </div>
      <svg viewBox="0 0 600 140" className="h-24 w-full">
        <line x1="0" y1="70" x2="600" y2="70" stroke="rgba(148,163,184,0.35)" strokeDasharray="4 4" />
        <path ref={path2Ref} fill="none" stroke="#8b5cf6" strokeOpacity="0.45" strokeWidth="2" />
        <path ref={pathRef} fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
