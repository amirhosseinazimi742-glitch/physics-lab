import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Calculator } from 'lucide-react';
import {
  CalculationResult,
  calculateCircularMotion,
  calculateLinearMotion,
  calculateMomentumImpulse,
  calculateNuclearDecay,
  calculatePhotoelectric,
  calculateSpringOscillator,
  calculateWaveAndInterference,
} from '../physics/calculators';
import { MathFormula } from '../components/MathFormula';
import { PhysicsAnalysisChart } from '../components/charts/PhysicsAnalysisChart';

type CalcTab =
  | 'linear'
  | 'circular'
  | 'momentum'
  | 'oscillation'
  | 'wave'
  | 'atomic'
  | 'nuclear';

const CALC_TABS: { id: CalcTab; label: string; chapter: string }[] = [
  { id: 'linear', label: 'حرکت بر خط راست', chapter: 'فصل ۱' },
  { id: 'circular', label: 'حرکت دایره‌ای', chapter: 'فصل ۲' },
  { id: 'momentum', label: 'تکانه و ضربه', chapter: 'فصل ۲' },
  { id: 'oscillation', label: 'نوسانگر فنر-جرم', chapter: 'فصل ۳' },
  { id: 'wave', label: 'موج و تداخل یانگ', chapter: 'فصل ۳ و ۴' },
  { id: 'atomic', label: 'فوتوالکتریک اتمی', chapter: 'فصل ۵' },
  { id: 'nuclear', label: 'واپاشی هسته‌ای', chapter: 'فصل ۶' },
];

export function CalculatorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as CalcTab) || 'linear';
  const [activeTab, setActiveTab] = useState<CalcTab>(
    CALC_TABS.some((t) => t.id === initialTab) ? initialTab : 'linear',
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab') as CalcTab | null;
    setActiveTab(tabParam && CALC_TABS.some((tab) => tab.id === tabParam) ? tabParam : 'linear');
  }, [searchParams]);

  // Linear inputs
  const [linV0, setLinV0] = useState('4');
  const [linA, setLinA] = useState('2.5');
  const [linT, setLinT] = useState('6');

  // Circular inputs
  const [circMass, setCircMass] = useState('1200');
  const [circR, setCircR] = useState('40');
  const [circV, setCircV] = useState('12');

  // Momentum & Impulse inputs
  const [momMass, setMomMass] = useState('0.45');
  const [momV1, setMomV1] = useState('-10');
  const [momV2, setMomV2] = useState('18');
  const [momDt, setMomDt] = useState('0.02');

  // Oscillation inputs
  const [oscMass, setOscMass] = useState('0.5');
  const [oscK, setOscK] = useState('200');
  const [oscAmp, setOscAmp] = useState('0.1');

  // Wave / Young inputs
  const [waveLambdaNm, setWaveLambdaNm] = useState('600');
  const [waveSlitMm, setWaveSlitMm] = useState('0.3');
  const [waveDistM, setWaveDistM] = useState('1.5');

  // Photoelectric inputs
  const [atomLambdaNm, setAtomLambdaNm] = useState('400');
  const [atomWorkEv, setAtomWorkEv] = useState('2.3');

  // Nuclear decay inputs
  const [nucN0, setNucN0] = useState('1000');
  const [nucHalfLife, setNucHalfLife] = useState('4');
  const [nucTime, setNucTime] = useState('12');

  const handleSelectTab = (tab: CalcTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const result: CalculationResult = useMemo(() => {
    switch (activeTab) {
      case 'linear':
        return calculateLinearMotion(Number(linV0), Number(linA), Number(linT));
      case 'circular':
        return calculateCircularMotion(Number(circMass), Number(circR), Number(circV));
      case 'momentum':
        return calculateMomentumImpulse(
          Number(momMass),
          Number(momV1),
          Number(momV2),
          Number(momDt),
        );
      case 'oscillation':
        return calculateSpringOscillator(Number(oscMass), Number(oscK), Number(oscAmp));
      case 'wave':
        return calculateWaveAndInterference(
          Number(waveLambdaNm),
          Number(waveSlitMm),
          Number(waveDistM),
        );
      case 'atomic':
        return calculatePhotoelectric(Number(atomLambdaNm), Number(atomWorkEv));
      case 'nuclear':
        return calculateNuclearDecay(Number(nucN0), Number(nucHalfLife), Number(nucTime));
    }
  }, [
    activeTab,
    linV0,
    linA,
    linT,
    circMass,
    circR,
    circV,
    momMass,
    momV1,
    momV2,
    momDt,
    oscMass,
    oscK,
    oscAmp,
    waveLambdaNm,
    waveSlitMm,
    waveDistM,
    atomLambdaNm,
    atomWorkEv,
    nucN0,
    nucHalfLife,
    nucTime,
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
          PHYSICS LAB · محاسبات دقیق علمی با یکاهای SI و نمایش گام‌به‌گام
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          محاسبه‌گرهای تخصصی فیزیک دوازدهم
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          مقادیر ورودی را با یکاهای استاندارد تغییر دهید تا محاسبات، تبدیل یکاها و مراحل حل به صورت زنده نمایش داده شوند.
        </p>
      </div>

      {/* Calculator Selector Tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1.5 sm:grid-cols-4 lg:flex dark:border-slate-800 dark:bg-[#0A101E]">
        {CALC_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`flex flex-1 flex-col items-center justify-center rounded-lg px-3 py-2 text-center whitespace-nowrap transition-colors ${
                active
                  ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-800 dark:text-cyan-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <span className="text-xs font-bold">{tab.label}</span>
              <span className="text-[10px] opacity-75">{tab.chapter}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inputs Panel */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0D1526]">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Calculator className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              پارامترهای ورودی
            </h2>
          </div>

          {activeTab === 'linear' && (
            <div className="space-y-4">
              <CalcInput label="سرعت اولیه (v₀)" unit="m/s" value={linV0} onChange={setLinV0} />
              <CalcInput label="شتاب ثابت (a)" unit="m/s²" value={linA} onChange={setLinA} />
              <CalcInput label="مدت زمان حرکت (t)" unit="s" value={linT} onChange={setLinT} min="0" />
            </div>
          )}

          {activeTab === 'circular' && (
            <div className="space-y-4">
              <CalcInput label="جرم جسم (m)" unit="kg" value={circMass} onChange={setCircMass} min="0.01" />
              <CalcInput label="شعاع مسیر دایره‌ای (r)" unit="m" value={circR} onChange={setCircR} min="0.01" />
              <CalcInput label="تندی خطی (v)" unit="m/s" value={circV} onChange={setCircV} min="0" />
            </div>
          )}

          {activeTab === 'momentum' && (
            <div className="space-y-4">
              <CalcInput label="جرم جسم (m)" unit="kg" value={momMass} onChange={setMomMass} min="0.001" />
              <CalcInput label="سرعت اولیه (v₁)" unit="m/s" value={momV1} onChange={setMomV1} />
              <CalcInput label="سرعت نهایی (v₂)" unit="m/s" value={momV2} onChange={setMomV2} />
              <CalcInput label="مدت زمان اثر نیرو (Δt)" unit="s" value={momDt} onChange={setMomDt} min="0.0001" />
            </div>
          )}

          {activeTab === 'oscillation' && (
            <div className="space-y-4">
              <CalcInput label="جرم وزنه (m)" unit="kg" value={oscMass} onChange={setOscMass} min="0.01" />
              <CalcInput label="ثابت فنر (k)" unit="N/m" value={oscK} onChange={setOscK} min="0.1" />
              <CalcInput label="دامنه نوسان (A)" unit="m" value={oscAmp} onChange={setOscAmp} min="0" />
            </div>
          )}

          {activeTab === 'wave' && (
            <div className="space-y-4">
              <CalcInput label="طول موج نور (λ)" unit="nm" value={waveLambdaNm} onChange={setWaveLambdaNm} min="1" />
              <CalcInput label="فاصله دو شکاف (d)" unit="mm" value={waveSlitMm} onChange={setWaveSlitMm} min="0.01" />
              <CalcInput label="فاصله تا پرده (L)" unit="m" value={waveDistM} onChange={setWaveDistM} min="0.01" />
            </div>
          )}

          {activeTab === 'atomic' && (
            <div className="space-y-4">
              <CalcInput label="طول موج نور فرودی (λ)" unit="nm" value={atomLambdaNm} onChange={setAtomLambdaNm} min="1" />
              <CalcInput label="تابع کار فلز (W₀)" unit="eV" value={atomWorkEv} onChange={setAtomWorkEv} min="0" />
            </div>
          )}

          {activeTab === 'nuclear' && (
            <div className="space-y-4">
              <CalcInput label="تعداد هسته اولیه (N₀)" unit="هسته" value={nucN0} onChange={setNucN0} min="1" />
              <CalcInput label="نیمه‌عمر ماده (T½)" unit="s / روز / سال" value={nucHalfLife} onChange={setNucHalfLife} min="0.01" />
              <CalcInput label="زمان سپری‌شده (t)" unit="هم‌یکا با T½" value={nucTime} onChange={setNucTime} min="0" />
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="space-y-6 lg:col-span-7">
          {!result.ok ? (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-50 p-5 text-sm text-rose-800 dark:bg-rose-950/30 dark:text-rose-200">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                نتایج محاسبه و روابط مورد استفاده
              </h2>

              {result.formulaLatex && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#080E1B]">
                  <MathFormula latex={result.formulaLatex} display className="text-cyan-700 dark:text-cyan-300" />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {result.items?.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.label}</span>
                      <span dir="ltr" className="font-mono text-cyan-700 dark:text-cyan-400">
                        {item.symbol}
                      </span>
                    </div>
                    <div dir="ltr" className="mt-2 flex items-baseline justify-end gap-1.5 font-mono">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{item.unit}</span>
                      <span className="text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                        {item.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {result.steps && result.steps.length > 0 && (
                <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    خلاصه مراحل محاسبه:
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {result.steps.map((s, i) => (
                      <li key={i} className="font-mono text-[12px]">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Live chart for Linear and Nuclear tabs */}
          {activeTab === 'linear' && result.ok && (
            <PhysicsAnalysisChart
              mode="linear"
              v0={Number(linV0) || 0}
              a={Number(linA) || 0}
              tMax={Math.max(2, Number(linT) || 6)}
            />
          )}
          {activeTab === 'nuclear' && result.ok && (
            <PhysicsAnalysisChart
              mode="decay"
              n0={Math.max(1, Number(nucN0) || 1000)}
              halfLife={Math.max(0.1, Number(nucHalfLife) || 4)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function CalcInput({
  label,
  unit,
  value,
  onChange,
  min,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (val: string) => void;
  min?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          [{unit}]
        </span>
      </div>
      <input
        type="number"
        step="any"
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        dir="ltr"
        className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-cyan-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:bg-slate-950"
      />
    </label>
  );
}
