import { Link } from 'react-router-dom';
import { ArrowLeft, Box } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { SmartImage } from '../components/SmartImage';

export function ChaptersIndexPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end dark:border-slate-800">
        <div className="space-y-2">
          <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
            PHYSICS LAB · فهرست شش فصل فیزیک پایه دوازدهم
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            همه فصل‌های فیزیک دوازدهم
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            تمام شش فصل با ساختار یکسان شامل درس‌نامه، تعاریف، فرمول‌ها، مثال‌های حل‌شده، نمودار مفهومی، آزمایشگاه سه‌بعدی و آزمون در اختیار شماست.
          </p>
        </div>

        <Link
          to="/formulas"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold whitespace-nowrap text-slate-800 transition-colors hover:border-cyan-500/60 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:text-cyan-300"
        >
          <span>کتابخانه فرمول‌های شش فصل</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CHAPTERS.map((chapter) => (
          <div
            key={chapter.id}
            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-cyan-500/60 dark:border-slate-800 dark:bg-[#0D1526]"
          >
            <Link to={`/chapters/${chapter.id}`} className="relative h-52 overflow-hidden bg-slate-900">
              <SmartImage
                src={chapter.imageUrl}
                alt={chapter.imageAlt}
                accentColor={chapter.accentColor}
                fallbackTitle={chapter.title}
                customDiagram={chapter.id === 1 ? 'kinematics' : undefined}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/90 to-transparent" />
              <div className="absolute right-4 bottom-3 flex items-center gap-2 text-xs font-medium text-slate-100">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: chapter.accentColor }}
                />
                <span>فصل {chapter.id}</span>
                <span aria-hidden="true">·</span>
                <span>{chapter.lessons.length} درس‌نامه</span>
                <span aria-hidden="true">·</span>
                <span>{chapter.workedExamples.length} مثال</span>
              </div>
            </Link>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div className="space-y-2">
                <Link to={`/chapters/${chapter.id}`}>
                  <h2 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                    {chapter.title}
                  </h2>
                </Link>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {chapter.subtitle}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs font-semibold dark:border-slate-800/80">
                <Link
                  to={`/chapters/${chapter.id}`}
                  className="inline-flex items-center gap-1.5 text-cyan-700 hover:text-cyan-600 dark:text-cyan-400"
                >
                  <span>مطالعه فصل</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                </Link>
                <Link
                  to={`/chapters/${chapter.id}?tab=simulation`}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-cyan-700 dark:text-slate-300 dark:hover:text-cyan-300"
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>آزمایش سه‌بعدی</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
