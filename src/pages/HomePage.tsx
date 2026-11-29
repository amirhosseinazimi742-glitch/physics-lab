import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  FlaskConical,
  Sigma,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { LAB_IMAGES } from '../data/assets';
import { SmartImage } from '../components/SmartImage';

const TOOL_CARDS = [
  {
    icon: BookOpen,
    title: 'شش فصل آموزشی کامل',
    description:
      'درس‌نامه‌های منظم، اهداف یادگیری، تعاریف استاندارد و تحلیل اشتباهات رایج برای تمام فصل‌های فیزیک دوازدهم.',
    to: '/chapters',
    cta: 'مشاهده فصل‌ها',
  },
  {
    icon: Sigma,
    title: 'کتابخانه فرمول‌ها و منابع',
    description:
      'مرجع کامل فرمول‌های شش فصل با نگارش ریاضی KaTeX، معرفی متغیرها، یکاهای SI و جستجوی سریع.',
    to: '/formulas',
    cta: 'مرور فرمول‌ها',
  },
  {
    icon: Calculator,
    title: 'محاسبه‌گرهای تخصصی فیزیک',
    description:
      'محاسبه گام‌به‌گام حرکت خطی، حرکت دایره‌ای، تکانه و ضربه، نوسانگر فنر، تداخل یانگ، فوتوالکتریک و نیمه‌عمر.',
    to: '/calculators',
    cta: 'اجرای محاسبه‌گرها',
  },
  {
    icon: CheckCircle2,
    title: 'آزمون‌های تمرینی و سنجش',
    description:
      'سؤالات چهارگزینه‌ای طبقه‌بندی‌شده برای هر فصل و آزمون جامع همراه با پاسخ تشریحی و تحلیل فوری.',
    to: '/quizzes',
    cta: 'شروع آزمون',
  },
];

export function HomePage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-100/90 via-slate-50 to-white dark:border-slate-800/80 dark:from-[#0B1426] dark:via-[#080F1E] dark:to-[#070B14]">
        <div className="lab-grid-bg pointer-events-none absolute inset-0 opacity-65" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Hero Text Column */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col justify-center space-y-6 lg:col-span-6"
            >
              <div className="space-y-2">
                <div
                  dir="ltr"
                  className="inline-block font-mono text-sm font-extrabold tracking-widest text-cyan-700 uppercase dark:text-cyan-400"
                >
                  PHYSICS LAB
                </div>
                <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  آزمایشگاه دیجیتال فیزیک · پایه دوازدهم
                </div>
              </div>

              <h1 className="text-3xl leading-tight font-extrabold text-balance text-slate-900 sm:text-4xl lg:text-[2.55rem] dark:text-white">
                یادگیری تعاملی، دیداری و دقیق شش فصل فیزیک دوازدهم
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                پلتفرم <span dir="ltr" className="font-mono font-semibold text-cyan-700 dark:text-cyan-400">PHYSICS LAB</span> مفاهیم حرکت، دینامیک، نوسان و موج، برهم‌کنش‌های موج، فیزیک اتمی و فیزیک هسته‌ای را با درس‌نامه‌های ساختاریافته، نمودارهای مفهومی، محاسبه‌گرهای علمی و شبیه‌سازهای سه‌بعدی در دسترس شما قرار می‌دهد.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/chapters"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-cyan-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-cyan-500 focus-visible:outline-2 focus-visible:outline-cyan-500"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>مرور شش فصل درسی</span>
                </Link>
                <a
                  href="#interactive-labs"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <FlaskConical className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                  <span>آزمایشگاه‌های سه‌بعدی</span>
                </a>
                <Link
                  to="/calculators"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Calculator className="h-4 w-4" />
                  <span>محاسبه‌گرها</span>
                </Link>
              </div>
            </motion.div>

            {/* Hero Visual Column (Laboratory Photo + Equal 6-Chapter Quick Access) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="flex flex-col justify-between gap-4 lg:col-span-6"
            >
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm dark:border-slate-800">
                <SmartImage
                  src={LAB_IMAGES.heroLab}
                  alt="میز آزمایشگاه دیجیتال فیزیک با تجهیزات اپتیک و امواج"
                  className="h-64 w-full object-cover sm:h-72 lg:h-full"
                  fallbackTitle="PHYSICS LAB"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent p-5">
                  <div dir="ltr" className="text-left font-mono text-xs font-semibold text-cyan-300">
                    PHYSICS LAB · DIGITAL LABORATORY
                  </div>
                  <p className="mt-1 text-sm text-slate-100">
                    تجربه هم‌زمان مفاهیم نظری، آزمایش سه‌بعدی و محاسبه دقیق با یکاهای SI
                  </p>
                </div>
              </div>

              {/* Equal 6-Chapter Quick Strip */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CHAPTERS.map((ch) => (
                  <Link
                    key={ch.id}
                    to={`/chapters/${ch.id}`}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-cyan-500/60 hover:text-cyan-700 dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-200 dark:hover:border-cyan-400/60 dark:hover:text-cyan-300"
                  >
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: ch.accentColor }}
                    />
                    <span className="truncate">
                      فصل {ch.id}: {ch.title}
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Equal Six Chapters Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
              ساختار جامع درسی · فیزیک پایه دوازدهم
            </div>
            <h2 className="text-2xl font-bold text-balance text-slate-900 sm:text-3xl dark:text-white">
              شش فصل کتاب درسی با پوشش برابر و ساختار یکپارچه
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              هر شش فصل شامل اهداف یادگیری، تعاریف دقیق، درس‌نامه، فرمول‌های استاندارد، مثال‌های حل‌شده گام‌به‌گام، نمودار مفهومی، آزمایشگاه سه‌بعدی و آزمون اختصاصی است.
            </p>
          </div>
          <Link
            to="/chapters"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-cyan-700 hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-cyan-300"
          >
            <span>مشاهده فهرست فصل‌ها</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((chapter) => (
            <Link
              key={chapter.id}
              to={`/chapters/${chapter.id}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-500/60 dark:border-slate-800 dark:bg-[#0D1526] dark:hover:border-cyan-500/50"
            >
              <div className="relative h-48 overflow-hidden bg-slate-900">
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
                  <span>{chapter.lessons.length} بخش آموزشی</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-2.5">
                  <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                    {chapter.title}
                  </h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {chapter.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {chapter.importantConcepts.slice(0, 3).map((c) => (
                      <span key={c.title} className="inline-flex items-center gap-1">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: chapter.accentColor }}
                        />
                        <span>{c.title}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-cyan-700 dark:border-slate-800/80 dark:text-cyan-400">
                  <span>ورود به فصل و آزمایشگاه</span>
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Equal Interactive 3D Laboratories Section */}
      <section id="interactive-labs" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white sm:p-10 dark:border-slate-800 dark:bg-[#0B1221]">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <div className="text-xs font-medium text-cyan-400">
                آزمایشگاه‌های سه‌بعدی تعاملی · یک شبیه‌ساز اختصاصی برای هر فصل
              </div>
              <h2 className="text-2xl font-bold text-balance sm:text-3xl">
                شبیه‌سازهای تعاملی سه‌بعدی در تمام شش فصل
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                هر فصل دارای محیط آزمایشگاهی سه‌بعدی با قابلیت چرخش دوربین، کنترل پارامترهای فیزیکی و مشاهده فوری تغییر رفتار پدیده است.
              </p>
            </div>
            <Link
              to="/calculators"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-cyan-400 hover:text-cyan-300"
            >
              <span>محاسبه‌گرهای مکمل آزمایشگاه</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS.map((ch) => (
              <Link
                key={ch.id}
                to={`/chapters/${ch.id}?tab=simulation`}
                className="group flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-5 transition-colors hover:border-cyan-500/60 hover:bg-slate-900/90"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: ch.accentColor }}
                      />
                      <span>فصل {ch.id}</span>
                    </span>
                    <Box className="h-4 w-4 text-cyan-400 transition-transform group-hover:scale-110" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300">
                    {ch.simulationTitle}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {ch.simulationDescription}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs font-semibold text-cyan-400">
                  <span>اجرای آزمایش سه‌بعدی</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Tools Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 space-y-2">
          <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
            منابع و ابزارهای علمی
          </div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            ابزارهای یادگیری در کنار درس‌نامه و آزمایشگاه
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TOOL_CARDS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-cyan-500/60 dark:border-slate-800 dark:bg-[#0D1526] dark:hover:border-cyan-500/50"
              >
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 group-hover:text-cyan-600 dark:text-cyan-400">
                  <span>{item.cta}</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Learning Workflow */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-100/70 p-6 sm:p-10 dark:border-slate-800 dark:bg-[#0A101E]">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                مسیر پیشنهادی مطالعه در PHYSICS LAB
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                چهار مرحله ساختاریافته برای یادگیری عمیق و کاربردی هر فصل
              </p>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-cyan-700 dark:text-slate-300 dark:hover:text-cyan-400"
            >
              <Atom className="h-4 w-4" />
              <span>درباره پروژه و راهنمای استفاده</span>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '۰۱',
                title: 'تعاریف و درس‌نامه فصل',
                desc: 'اهداف یادگیری، تعاریف کمیت‌ها با یکاهای SI و نمودار مفهومی هر فصل را بررسی کنید.',
              },
              {
                step: '۰۲',
                title: 'فرمول‌ها و مثال‌های حل‌شده',
                desc: 'نحوه به‌کارگیری روابط ریاضی را در مثال‌های گام‌به‌گام و مرور نکات مهم دنبال کنید.',
              },
              {
                step: '۰۳',
                title: 'آزمایش در شبیه‌ساز سه‌بعدی',
                desc: 'با تغییر پارامترهای فیزیکی در آزمایشگاه فصل و محاسبه‌گرها، اثر تغییرات را زنده ببینید.',
              },
              {
                step: '۰۴',
                title: 'آزمون و ارزیابی تسلط',
                desc: 'پاسخ‌گویی به سؤالات فصل و مطالعه راه‌حل تشریحی برای تثبیت یادگیری.',
              },
            ].map((item) => (
              <div key={item.step} className="space-y-2 border-t border-slate-300 pt-4 dark:border-slate-700">
                <div className="font-mono text-lg font-bold text-cyan-700 dark:text-cyan-400">
                  {item.step}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
