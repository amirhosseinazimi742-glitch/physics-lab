import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface KinematicsChartProps {
  mode: 'linear' | 'decay';
  v0?: number;
  a?: number;
  tMax?: number;
  n0?: number;
  halfLife?: number;
}

interface ChartPoint {
  t: number;
  x?: number;
  v?: number;
  remaining?: number;
}

export function PhysicsAnalysisChart({
  mode,
  v0 = 0,
  a = 2,
  tMax = 10,
  n0 = 1000,
  halfLife = 4,
}: KinematicsChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const data: ChartPoint[] = useMemo(() => {
    const steps = 24;
    if (mode === 'linear') {
      const maxT = Math.max(1, Math.min(100, tMax));
      return Array.from({ length: steps + 1 }, (_, i) => {
        const t = (i / steps) * maxT;
        return {
          t: Number(t.toFixed(2)),
          x: Number((0.5 * a * t * t + v0 * t).toFixed(2)),
          v: Number((v0 + a * t).toFixed(2)),
        };
      });
    } else {
      const maxT = Math.max(1, halfLife * 5);
      return Array.from({ length: steps + 1 }, (_, i) => {
        const t = (i / steps) * maxT;
        return {
          t: Number(t.toFixed(2)),
          remaining: Number((n0 * Math.pow(0.5, t / Math.max(0.1, halfLife))).toFixed(1)),
        };
      });
    }
  }, [mode, v0, a, tMax, n0, halfLife]);

  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#475569';

  return (
    <div className="h-64 w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0B1221]">
      <div className="mb-2 flex items-center justify-between px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
        <span>
          {mode === 'linear' ? 'نمودار تغییرات مکان (x) و سرعت (v) بر حسب زمان' : 'منحنی واپاشی نمایی هسته‌های پرتوزا N(t)'}
        </span>
        <span dir="ltr" className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
          {mode === 'linear' ? 'x(m) · v(m/s)' : 'N(t) vs t'}
        </span>
      </div>
      <ResponsiveContainer width="100%" height="86%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="4 4" stroke={gridColor} />
          <XAxis
            dataKey="t"
            tick={{ fill: tickColor, fontSize: 11 }}
            stroke={gridColor}
          />
          <YAxis tick={{ fill: tickColor, fontSize: 11 }} stroke={gridColor} width={44} />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#334155' : '#cbd5e1',
              borderRadius: '0.5rem',
              fontSize: '12px',
              direction: 'ltr',
            }}
          />
          {mode === 'linear' ? (
            <>
              <Line
                type="monotone"
                dataKey="x"
                name="x (m)"
                stroke="#06b6d4"
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="v"
                name="v (m/s)"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />
            </>
          ) : (
            <Line
              type="monotone"
              dataKey="remaining"
              name="N(t)"
              stroke="#f43f5e"
              strokeWidth={2.5}
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
