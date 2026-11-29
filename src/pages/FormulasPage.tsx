import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Search } from 'lucide-react';
import { FORMULAS } from '../data/formulas';
import { CHAPTERS } from '../data/chapters';
import { MathFormula } from '../components/MathFormula';

export function FormulasPage() {
  const [query, setQuery] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (selectedChapter !== 'all' && f.chapterId !== selectedChapter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.topic.toLowerCase().includes(q) ||
        f.explanation.toLowerCase().includes(q) ||
        f.chapterTitle.toLowerCase().includes(q) ||
        f.relatedConcepts.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [query, selectedChapter]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
          مرجع روابط ریاضی · نظام یکاهای بین‌المللی SI
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          کتابخانه فرمول‌های فیزیک دوازدهم
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          جستجو در میان فرمول‌های کلیدی هر شش فصل به همراه معرفی کامل متغیرها، یکاهای استاندارد SI، توضیحات مفهومی و پیوند به ماشین‌حساب مرتبط.
        </p>
      </div>

      {/* Search & Chapter Filter Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام فرمول، موضوع یا مفهوم (مثلاً تداخل، نیوتن، فوتوالکتریک)..."
            className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-10 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-[#0D1526] dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-[#0D1526]">
          <button
            type="button"
            onClick={() => setSelectedChapter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedChapter === 'all'
                ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-800 dark:text-cyan-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            همه فصل‌ها
          </button>
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChapter(ch.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedChapter === ch.id
                  ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-800 dark:text-cyan-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              فصل {ch.id}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-400">
          فرمولی مطابق با عبارت جستجو یافت نشد. فیلتر فصل یا عبارت را تغییر دهید.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {filtered.map((formula) => (
            <article
              key={formula.id}
              className="flex flex-col justify-between space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      فصل {formula.chapterId}: {formula.chapterTitle} · {formula.topic}
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      {formula.name}
                    </h2>
                  </div>

                  {formula.calculatorId && (
                    <Link
                      to={`/calculators?tab=${formula.calculatorId}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-cyan-700 hover:border-cyan-500 dark:border-slate-700 dark:text-cyan-400"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      <span>محاسبه‌گر</span>
                    </Link>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#080E1B]">
                  <MathFormula latex={formula.latex} display className="text-base text-cyan-700 dark:text-cyan-300" />
                </div>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {formula.explanation}
                </p>

                {/* Variables & Units Table */}
                <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900/70 dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-semibold">نماد</th>
                        <th className="px-3 py-2 font-semibold">کمیت فیزیکی</th>
                        <th className="px-3 py-2 font-semibold">یکای SI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {formula.variables.map((v) => (
                        <tr key={v.symbol} className="text-slate-700 dark:text-slate-300">
                          <td dir="ltr" className="px-3 py-2 text-right font-mono font-semibold text-cyan-700 dark:text-cyan-400">
                            {v.symbol}
                          </td>
                          <td className="px-3 py-2">{v.name}</td>
                          <td dir="ltr" className="px-3 py-2 text-right font-mono text-slate-500 dark:text-slate-400">
                            {v.unit}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {formula.example && (
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    مثال عددی: {formula.example}
                  </p>
                )}
              </div>

              <div className="border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                مفاهیم مرتبط: {formula.relatedConcepts.join(' · ')}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
