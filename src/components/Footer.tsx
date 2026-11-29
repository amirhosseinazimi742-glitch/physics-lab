import { Link } from 'react-router-dom';
import { Atom, Github, Mail } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-100/80 dark:border-slate-800/80 dark:bg-[#050811]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-600 to-blue-600 text-white">
                <Atom className="h-4 w-4" />
              </span>
              <div>
                <div dir="ltr" className="text-base font-extrabold tracking-wide text-slate-900 dark:text-white">
                  PHYSICS LAB
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  آزمایشگاه دیجیتال فیزیک — پایه دوازدهم
                </div>
              </div>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              محیط تعاملی آموزش فیزیک پایه دوازدهم برای درک مفهومی قوانین حرکت، دینامیک، نوسان و موج، برهم‌کنش‌های موج، فیزیک اتمی و فیزیک هسته‌ای همراه با شبیه‌سازهای سه‌بعدی و ابزارهای محاسباتی.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">فصل‌های شش‌گانه</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {CHAPTERS.map((ch) => (
                <li key={ch.id}>
                  <Link
                    to={`/chapters/${ch.id}`}
                    className="transition-colors hover:text-cyan-600 dark:hover:text-cyan-400"
                  >
                    فصل {ch.id}: {ch.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">بخش‌های پلتفرم</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/chapters" className="transition-colors hover:text-cyan-600 dark:hover:text-cyan-400">
                  همه فصل‌های درسی
                </Link>
              </li>
              <li>
                <Link to="/formulas" className="transition-colors hover:text-cyan-600 dark:hover:text-cyan-400">
                  منابع و کتابخانه فرمول‌ها
                </Link>
              </li>
              <li>
                <Link to="/calculators" className="transition-colors hover:text-cyan-600 dark:hover:text-cyan-400">
                  محاسبه‌گرهای فیزیکی
                </Link>
              </li>
              <li>
                <Link to="/quizzes" className="transition-colors hover:text-cyan-600 dark:hover:text-cyan-400">
                  آزمون‌های تمرینی
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-cyan-600 dark:hover:text-cyan-400">
                  درباره PHYSICS LAB
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-600 sm:flex-row sm:items-center dark:border-slate-800/80 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span>توسعه‌دهنده: <strong className="font-semibold text-slate-900 dark:text-slate-100">امیرحسین عظیمی</strong></span>
            <span aria-hidden="true">·</span>
            <span>راهنمای علمی: <strong className="font-semibold text-slate-900 dark:text-slate-100">استاد پرستار</strong></span>
            <span aria-hidden="true">·</span>
            <a
              href="https://github.com/amirhosseinazimi742-glitch/physics-lab"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-600 dark:hover:text-cyan-400"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              GitHub Repository
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:amirhosseinazimi742@gmail.com"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-600 dark:hover:text-cyan-400"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Email
            </a>
          </div>
          <span>PHYSICS LAB · آزمایشگاه دیجیتال فیزیک</span>
        </div>
      </div>
    </footer>
  );
}
