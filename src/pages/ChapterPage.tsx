import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  Sigma,
  Target,
  Waves,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { FORMULAS } from '../data/formulas';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { SmartImage } from '../components/SmartImage';
import { MathFormula } from '../components/MathFormula';
import { ChapterConceptDiagram } from '../components/ChapterConceptDiagram';
import { Physics3DSimulator } from '../components/three/Physics3DSimulator';
import { PhysicsAnalysisChart } from '../components/charts/PhysicsAnalysisChart';
import { QuizEngine } from '../components/QuizEngine';
import { ErrorBoundary } from '../components/ErrorBoundary';

type ChapterTab = 'lessons' | 'examples' | 'simulation' | 'quiz';
const VALID_TABS: ChapterTab[] = ['lessons', 'examples', 'simulation', 'quiz'];

export function ChapterPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const chapterNum = Number(id);
  const chapter = CHAPTERS.find((c) => c.id === chapterNum);

  const tabParam = searchParams.get('tab') as ChapterTab | null;
  const [activeTab, setActiveTab] = useState<ChapterTab>(
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : 'lessons',
  );

  useEffect(() => {
    const requestedTab = searchParams.get('tab') as ChapterTab | null;
    setActiveTab(requestedTab && VALID_TABS.includes(requestedTab) ? requestedTab : 'lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapterNum, searchParams]);

  const handleTabChange = (tab: ChapterTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'lessons' ? {} : { tab });
  };

  if (!chapter) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">فصل مورد نظر یافت نشد</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          شماره فصل باید بین ۱ تا ۶ باشد.
        </p>
        <Link
          to="/chapters"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-cyan-600 px-5 text-sm font-semibold text-white"
        >
          بازگشت به فهرست فصل‌ها
        </Link>
      </div>
    );
  }

  const chapterFormulas = FORMULAS.filter((f) => f.chapterId === chapter.id);
  const chapterQuestions = QUIZ_QUESTIONS.filter((q) => q.chapterId === chapter.id);
  const prevChapter = CHAPTERS.find((c) => c.id === chapter.id - 1);
  const nextChapter = CHAPTERS.find((c) => c.id === chapter.id + 1);

  const tabs: { id: ChapterTab; label: string; icon: typeof BookOpen }[] = [
    { id: 'lessons', label: 'درس‌نامه و مفاهیم', icon: BookOpen },
    { id: 'examples', label: 'فرمول‌ها و مثال‌ها', icon: Sigma },
    { id: 'simulation', label: 'آزمایشگاه سه‌بعدی', icon: Box },
    { id: 'quiz', label: 'آزمون فصل', icon: CheckCircle2 },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Chapter Hero */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1526]">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between space-y-5 p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Link to="/chapters" className="text-cyan-700 hover:underline dark:text-cyan-400">
                  فصل‌های درسی
                </Link>
                <span aria-hidden="true">/</span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-xs"
                    style={{ backgroundColor: chapter.accentColor }}
                  />
                  <span>فصل {chapter.id}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{chapter.lessons.length} بخش آموزشی</span>
              </div>

              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                فصل {chapter.id}: {chapter.title}
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {chapter.introduction}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleTabChange('simulation')}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
              >
                <FlaskConical className="h-4 w-4" />
                <span>اجرای آزمایشگاه سه‌بعدی فصل</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('examples')}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Sigma className="h-4 w-4" />
                <span>فرمول‌ها و مثال‌های حل‌شده</span>
              </button>
            </div>
          </div>

          <div className="relative min-h-[240px] bg-slate-900 lg:col-span-5">
            <SmartImage
              src={chapter.imageUrl}
              alt={chapter.imageAlt}
              accentColor={chapter.accentColor}
              fallbackTitle={chapter.title}
              customDiagram={chapter.id === 1 ? 'kinematics' : undefined}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-4">
              <p className="text-xs text-slate-200">{chapter.imageCaption}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Navigation Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1.5 dark:border-slate-800 dark:bg-[#0A101E]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                active
                  ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-800 dark:text-cyan-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content: Lessons & Concepts */}
      {activeTab === 'lessons' && (
        <div className="space-y-8">
          {/* Learning Objectives & Concept Diagram */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0D1526]">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  اهداف یادگیری فصل
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {chapter.learningObjectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <ChapterConceptDiagram chapterId={chapter.id} />
            </div>
          </div>

          {/* Definitions & SI Quantities */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              تعاریف کلیدی و کمیت‌های استاندارد
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {chapter.definitions.map((def) => (
                <div
                  key={def.term}
                  className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1526]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {def.term}
                    </h3>
                    <div dir="ltr" className="flex items-center gap-2 font-mono text-xs">
                      {def.symbol && (
                        <span className="font-semibold text-cyan-700 dark:text-cyan-400">
                          {def.symbol}
                        </span>
                      )}
                      {def.unit && (
                        <span className="text-slate-500 dark:text-slate-400">
                          [{def.unit}]
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {def.definition}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Important Concepts Grid */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">مفاهیم محوری فصل</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {chapter.importantConcepts.map((c) => (
                <div
                  key={c.title}
                  className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1526]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{c.title}</h3>
                    {c.symbol && (
                      <span dir="ltr" className="font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                        {c.symbol}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Structured Educational Lessons */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">درس‌نامه آموزشی</h2>
            <div className="space-y-5">
              {chapter.lessons.map((lesson) => (
                <article
                  key={lesson.id}
                  className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{lesson.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{lesson.summary}</p>
                  </div>

                  {lesson.formulaLatex && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                      <MathFormula latex={lesson.formulaLatex} display className="text-cyan-700 dark:text-cyan-300" />
                    </div>
                  )}

                  <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {lesson.explanation.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="mb-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      نکات کلیدی یادگیری:
                    </div>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {lesson.keyPoints.map((kp, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Scientific Notes & Common Misconceptions */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  نکات مهم علمی و حل مسئله
                </h2>
              </div>
              <ul className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {chapter.scientificNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  اشتباهات رایج و تصحیح علمی
                </h2>
              </div>
              <div className="space-y-4">
                {chapter.commonMisconceptions.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <p className="font-semibold text-rose-700 dark:text-rose-400">
                      تصور نادرست: {item.mistake}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">
                      نکته درست: {item.correction}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Formulas & Worked Examples */}
      {activeTab === 'examples' && (
        <div className="space-y-8">
          {/* Chapter Formulas */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                فرمول‌های فصل {chapter.id}
              </h2>
              <Link to="/formulas" className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-400">
                مشاهده کل کتابخانه فرمول‌ها
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {chapterFormulas.map((f) => (
                <div
                  key={f.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1526]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{f.name}</h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{f.topic}</span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                    <MathFormula latex={f.latex} display className="text-cyan-700 dark:text-cyan-300" />
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{f.explanation}</p>
                  <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-right text-[11px]">
                      <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900/70 dark:text-slate-400">
                        <tr>
                          <th className="px-2.5 py-1.5 font-semibold">نماد</th>
                          <th className="px-2.5 py-1.5 font-semibold">کمیت</th>
                          <th className="px-2.5 py-1.5 font-semibold">یکا (SI)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {f.variables.map((v) => (
                          <tr key={v.symbol} className="text-slate-700 dark:text-slate-300">
                            <td dir="ltr" className="px-2.5 py-1.5 text-right font-mono font-semibold text-cyan-700 dark:text-cyan-400">
                              {v.symbol}
                            </td>
                            <td className="px-2.5 py-1.5">{v.name}</td>
                            <td dir="ltr" className="px-2.5 py-1.5 text-right font-mono text-slate-500 dark:text-slate-400">
                              {v.unit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Worked Examples */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">مثال‌های حل‌شده گام‌به‌گام</h2>
            <div className="space-y-5">
              {chapter.workedExamples.map((ex) => (
                <div
                  key={ex.id}
                  className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1526]"
                >
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{ex.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{ex.problem}</p>

                  <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">داده‌های مسئله:</span>
                    {ex.given.map((g, idx) => (
                      <span key={idx} dir="ltr" className="font-mono">
                        {g}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    {ex.solutionSteps.map((step, idx) => (
                      <div key={idx} className="space-y-2">
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          گام {idx + 1}: {step.description}
                        </p>
                        {step.formulaLatex && (
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                            <MathFormula latex={step.formulaLatex} display className="text-sm" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
                    پاسخ نهایی: {ex.finalAnswer}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: 3D Simulation */}
      {activeTab === 'simulation' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {chapter.simulationTitle}
              </h2>
              <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-400">
                {chapter.simulationDescription}
              </p>
            </div>
            {chapter.id === 3 && (
              <Link
                to="/wave-lab"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-cyan-500/50 bg-cyan-50 px-4 text-xs font-semibold whitespace-nowrap text-cyan-800 transition-colors hover:bg-cyan-100 dark:bg-cyan-950/50 dark:text-cyan-300 dark:hover:bg-cyan-950"
              >
                <Waves className="h-4 w-4" />
                <span>شبیه‌ساز تکمیلی موج پیشرو</span>
              </Link>
            )}
          </div>

          <ErrorBoundary fallbackTitle="خطا در نمایشگر سه‌بعدی فصل">
            <Physics3DSimulator
              kind={chapter.simulationKind}
              title={chapter.simulationTitle}
              guideNote={chapter.simulationGuide}
            />
          </ErrorBoundary>

          {chapter.id === 1 && <PhysicsAnalysisChart mode="linear" v0={1.5} a={1.2} tMax={8} />}
          {chapter.id === 6 && <PhysicsAnalysisChart mode="decay" n0={32} halfLife={4} />}
        </div>
      )}

      {/* Tab Content: Chapter Quiz */}
      {activeTab === 'quiz' && (
        <QuizEngine
          questions={chapterQuestions}
          title={`آزمون تمرینی فصل ${chapter.id}: ${chapter.title}`}
        />
      )}

      {/* Prev/Next Chapter Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        {prevChapter ? (
          <Link
            to={`/chapters/${prevChapter.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-cyan-500/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowRight className="h-4 w-4" />
            <span>فصل {prevChapter.id}: {prevChapter.title}</span>
          </Link>
        ) : (
          <span />
        )}

        {nextChapter && (
          <Link
            to={`/chapters/${nextChapter.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-cyan-500/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <span>فصل {nextChapter.id}: {nextChapter.title}</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
