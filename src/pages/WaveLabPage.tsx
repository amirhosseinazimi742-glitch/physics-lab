import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  DEFAULT_WAVE_PARAMS,
  WaveParameters,
  computeWaveDerived,
} from '../physics/waveEngine';
import { Wave3DScene } from '../components/three/Wave3DScene';
import { WaveGraph2D } from '../components/charts/WaveGraph2D';
import { MathFormula } from '../components/MathFormula';
import { ErrorBoundary } from '../components/ErrorBoundary';

const WAVE_PRESETS: { label: string; params: WaveParameters }[] = [
  {
    label: 'حالت استاندارد',
    params: DEFAULT_WAVE_PARAMS,
  },
  {
    label: 'طول موج کوتاه و بسامد بالا',
    params: { amplitude: 0.7, wavelength: 2.2, frequency: 1.4, timeScale: 1.0 },
  },
  {
    label: 'دامنه بلند و حرکت آهسته',
    params: { amplitude: 1.45, wavelength: 5.5, frequency: 0.5, timeScale: 0.6 },
  },
];

export function WaveLabPage() {
  const [params, setParams] = useState<WaveParameters>(DEFAULT_WAVE_PARAMS);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simTime, setSimTime] = useState(0);
  const [showMarkedParticle, setShowMarkedParticle] = useState(true);
  const [showWaveRibbon, setShowWaveRibbon] = useState(true);
  const simTimeRef = useRef(0);

  const derived = useMemo(() => computeWaveDerived(params), [params]);

  const handleReset = () => {
    simTimeRef.current = 0;
    setSimTime(0);
    setParams(DEFAULT_WAVE_PARAMS);
  };

  const updateParam = <K extends keyof WaveParameters>(key: K, value: WaveParameters[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end dark:border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-cyan-700 dark:text-cyan-400">
            <Link to="/chapters/3" className="inline-flex items-center gap-1 hover:underline">
              <ArrowRight className="h-3.5 w-3.5" />
              <span>بازگشت به فصل ۳: نوسان و موج</span>
            </Link>
            <span aria-hidden="true">·</span>
            <span>آزمایشگاه پیشرفته موج پیشرو</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            آزمایشگاه کامل موج عرضی سینوسی
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            بررسی هم‌زمان موج پیشرو در فضای سه‌بعدی و نمودار دوبعدی. با تغییر هر پارامتر، شکل موج، تندی انتشار و نوسان ذره شاخص به صورت آنی به‌روزرسانی می‌شوند.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {WAVE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setParams(preset.params)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-cyan-500 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300 whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Asymmetric Split Console */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left/Right Main Stage: 3D Scene + Synchronized 2D Graph */}
        <div className="space-y-6 lg:col-span-8">
          <ErrorBoundary fallbackTitle="خطا در بارگذاری شبیه‌ساز سه‌بعدی موج">
            <Wave3DScene
              params={params}
              isPlaying={isPlaying}
              simTimeRef={simTimeRef}
              onTimeTick={(t) => setSimTime(t)}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onReset={handleReset}
              showMarkedParticle={showMarkedParticle}
              showWaveRibbon={showWaveRibbon}
            />
          </ErrorBoundary>

          <WaveGraph2D
            params={params}
            simTime={simTime}
            showMarkedParticle={showMarkedParticle}
          />
        </div>

        {/* Control Deck & Scientific Readouts */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Interactive Sliders */}
          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1526]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                تنظیم پارامترهای موج
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>مقادیر پیش‌فرض</span>
              </button>
            </div>

            <ParamSlider
              label="دامنه موج (A)"
              value={params.amplitude}
              min={0.2}
              max={1.8}
              step={0.05}
              unit="m"
              onChange={(v) => updateParam('amplitude', v)}
            />
            <ParamSlider
              label="طول موج (λ)"
              value={params.wavelength}
              min={1.0}
              max={8.0}
              step={0.1}
              unit="m"
              onChange={(v) => updateParam('wavelength', v)}
            />
            <ParamSlider
              label="بسامد موج (f)"
              value={params.frequency}
              min={0.2}
              max={2.5}
              step={0.05}
              unit="Hz"
              onChange={(v) => updateParam('frequency', v)}
            />
            <ParamSlider
              label="سرعت پخش زمان"
              value={params.timeScale}
              min={0.2}
              max={2.0}
              step={0.1}
              unit="×"
              onChange={(v) => updateParam('timeScale', v)}
            />

            <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
                <span>نمایش ذره شاخص طلایی در x = 6m</span>
                <input
                  type="checkbox"
                  checked={showMarkedParticle}
                  onChange={(e) => setShowMarkedParticle(e.target.checked)}
                  className="h-4 w-4 accent-cyan-600"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
                <span>نمایش نوار پیوسته سه‌بعدی موج</span>
                <input
                  type="checkbox"
                  checked={showWaveRibbon}
                  onChange={(e) => setShowWaveRibbon(e.target.checked)}
                  className="h-4 w-4 accent-cyan-600"
                />
              </label>
            </div>
          </div>

          {/* Live Calculated Quantities */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1526]">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              کمیت‌های محاسبه‌شده لحظه‌ای (SI)
            </h2>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/80">
              <MathFormula
                latex={`y(x,t) = ${params.amplitude.toFixed(2)}\\sin(${derived.waveNumber.toFixed(2)}x - ${derived.angularFrequency.toFixed(2)}t)`}
                display
                className="text-sm text-cyan-700 dark:text-cyan-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <MetricBox
                label="تندی انتشار موج"
                symbol="v = fλ"
                value={derived.waveSpeed.toFixed(2)}
                unit="m/s"
                highlight
              />
              <MetricBox
                label="دوره تناوب"
                symbol="T = 1/f"
                value={derived.period.toFixed(2)}
                unit="s"
              />
              <MetricBox
                label="عدد موج"
                symbol="k = 2π/λ"
                value={derived.waveNumber.toFixed(2)}
                unit="rad/m"
              />
              <MetricBox
                label="بسامد زاویه‌ای"
                symbol="ω = 2πf"
                value={derived.angularFrequency.toFixed(2)}
                unit="rad/s"
              />
              <MetricBox
                label="بیشینه تندی ذره"
                symbol="v_max = Aω"
                value={derived.maxTransverseSpeed.toFixed(2)}
                unit="m/s"
              />
              <MetricBox
                label="بیشینه شتاب ذره"
                symbol="a_max = Aω²"
                value={derived.maxTransverseAccel.toFixed(2)}
                unit="m/s²"
              />
            </div>
          </div>
        </aside>
      </div>

      {/* Educational Explanation Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0D1526]">
        <div className="mb-6 space-y-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            توضیح علمی متغیرها و روابط موج پیشرو
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            در موج عرضی پیشرو، انرژی در راستای محور x منتقل می‌شود، اما هر ذره محیط (مانند گوی طلایی در x = 6m) تنها حول وضع تعادل خود در راستای عمودی (y) حرکت هماهنگ ساده انجام می‌دهد.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <ConceptCard
            title="دامنه موج (A)"
            formula="y_{\max} = A"
            body="بیشترین جابه‌جایی ذرات محیط نسبت به وضع تعادل. هرچه دامنه بیشتر باشد، انرژی منتقل‌شده توسط موج (متناسب با A²) و بیشینه تندی نوسان ذرات (Aω) افزایش می‌یابد."
          />
          <ConceptCard
            title="طول موج (λ) و عدد موج (k)"
            formula="k = \frac{2\pi}{\lambda}"
            body="طول موج فاصله مکانی بین دو نقطه هم‌فاز متوالی (مانند دو قله پیاپی) در یک لحظه مشخص است. عدد موج k تعداد رادیان تغییر فاز به ازای هر متر جابه‌جایی در فضا را نشان می‌دهد."
          />
          <ConceptCard
            title="بسامد (f) و دوره تناوب (T)"
            formula="T = \frac{1}{f} \quad , \quad \omega = 2\pi f"
            body="دوره تناوب زمان لازم برای یک نوسان کامل هر ذره و بسامد تعداد نوسان‌های کامل در یک ثانیه است. بسامد موج را چشمه تولیدکننده تعیین می‌کند."
          />
          <ConceptCard
            title="تندی انتشار موج (v)"
            formula="v = f\lambda = \frac{\lambda}{T} = \frac{\omega}{k}"
            body="سرعتی که جبهه موج یا قله موج در محیط پیش می‌رود. دقت کنید که v تندی پیشروی شکل موج است و با تندی نوسان عرضی ذرات (v_y) متفاوت است."
          />
          <ConceptCard
            title="معادله موج سینوسی پیشرو"
            formula="y(x,t) = A\sin(kx - \omega t)"
            body="علامت منفی درون پرانتز نشان‌دهنده انتشار موج در جهت مثبت محور x است. اگر علامت مثبت شود، موج در جهت منفی محور x منتشر خواهد شد."
          />
          <ConceptCard
            title="نحوه آزمایش پیشنهادی"
            formula="v_{\max} = A\omega"
            body="ابتدا بازی را متوقف کنید و با حرکت نشانگر روی نمودار دوبعدی، فاصله دو قله را با مقدار λ مقایسه کنید. سپس فقط دامنه را تغییر دهید و ببینید که تندی انتشار v ثابت می‌ماند."
          />
        </div>
      </section>
    </div>
  );
}

function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span dir="ltr" className="font-mono font-semibold text-cyan-700 tabular-nums dark:text-cyan-400">
          {value.toFixed(2)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="lab-slider w-full bg-slate-200 dark:bg-slate-700"
      />
    </label>
  );
}

function MetricBox({
  label,
  symbol,
  value,
  unit,
  highlight = false,
}: {
  label: string;
  symbol: string;
  value: string;
  unit: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        highlight
          ? 'border-cyan-500/40 bg-cyan-50/70 dark:border-cyan-500/40 dark:bg-cyan-950/30'
          : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60'
      }`}
    >
      <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
      <div dir="ltr" className="mt-1 flex items-baseline justify-end gap-1 font-mono">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{unit}</span>
        <span className="text-lg font-bold text-slate-900 tabular-nums dark:text-white">{value}</span>
      </div>
      <div dir="ltr" className="mt-0.5 text-left font-mono text-[10px] text-cyan-700 dark:text-cyan-400">
        {symbol}
      </div>
    </div>
  );
}

function ConceptCard({
  title,
  formula,
  body,
}: {
  title: string;
  formula: string;
  body: string;
}) {
  return (
    <div className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{body}</p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#080E1B]">
        <MathFormula latex={formula} display className="text-xs text-cyan-700 dark:text-cyan-300" />
      </div>
    </div>
  );
}
