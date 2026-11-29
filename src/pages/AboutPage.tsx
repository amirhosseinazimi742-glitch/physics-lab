import { Link } from 'react-router-dom';
import { Atom, BookOpen, CheckCircle2, Cpu, FlaskConical, GraduationCap, UserCheck } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div dir="ltr" className="inline-block font-mono text-xs font-bold tracking-widest text-cyan-700 uppercase dark:text-cyan-400">
          PHYSICS LAB
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          درباره آزمایشگاه دیجیتال فیزیک
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          پلتفرم <span dir="ltr" className="font-mono font-semibold text-cyan-700 dark:text-cyan-400">PHYSICS LAB</span> یک محیط آموزشی تعاملی برای یادگیری فیزیک پایه دوازدهم است که هر شش فصل کتاب درسی را با درس‌نامه‌های منظم، نمودارهای مفهومی، محاسبه‌گرهای علمی، شبیه‌سازهای سه‌بعدی و آزمون‌های تشریحی در کنار هم قرار می‌دهد.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            ساختار آموزشی یکپارچه در شش فصل
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            هر فصل در این آزمایشگاه دیجیتال دارای اهداف یادگیری، تعاریف و کمیت‌های SI، درس‌نامه‌های موضوعی، مثال‌های حل‌شده گام‌به‌گام، نکات مهم علمی، تحلیل اشتباهات رایج و شبیه‌ساز سه‌بعدی اختصاصی است تا تمام فصل‌ها با کیفیت برابر پوشش داده شوند.
          </p>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
            <FlaskConical className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            آزمایشگاه سه‌بعدی و محاسبه علمی
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            دانش‌آموزان می‌توانند با تغییر پارامترهای فیزیکی در شبیه‌سازهای سه‌بعدی و محاسبه‌گرهای تخصصی، ارتباط بین روابط ریاضی و رفتار واقعی پدیده‌های حرکت، دینامیک، نوسان و موج، تداخل، فیزیک اتمی و هسته‌ای را به صورت شهودی مشاهده کنند.
          </p>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-400">
            <Cpu className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            معماری و فناوری‌های پروژه
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            این سامانه با React، TypeScript، Tailwind CSS، موتور رندر سه‌بعدی Three.js، حروف‌چینی فرمول‌های KaTeX و نمودارهای تحلیلی Recharts طراحی شده و به صورت کامل از چیدمان راست‌به‌چپ فارسی (RTL) و دو پوسته تاریک و روشن پشتیبانی می‌کند.
          </p>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            ارزیابی، تمرین و تسلط بر مفاهیم
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            پس از مطالعه درس‌نامه و کار با شبیه‌ساز سه‌بعدی هر فصل، می‌توانید با بانک فرمول‌ها و آزمون‌های تشریحی پلتفرم، میزان تسلط خود را بسنجید و نقاط ضعف را برطرف کنید.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/chapters"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
            >
              <Atom className="h-4 w-4" />
              <span>مرور شش فصل درسی</span>
            </Link>
            <Link
              to="/quizzes"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>ورود به آزمون‌ها</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Project Credits */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0A101E]">
        <h2 className="mb-5 text-lg font-bold text-slate-900 dark:text-white">
          شناسنامه و عوامل پروژه
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1526]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">توسعه‌دهنده و طراح سامانه</div>
              <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                امیرحسین عظیمی
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1526]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">راهنمای علمی</div>
              <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                استاد پرستار
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
