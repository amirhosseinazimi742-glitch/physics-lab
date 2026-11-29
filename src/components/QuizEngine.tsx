import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QuizQuestion } from '../types/physics';
import { MathFormula } from './MathFormula';

interface QuizEngineProps {
  questions: QuizQuestion[];
  title?: string;
}

export function QuizEngine({ questions, title }: QuizEngineProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const safeIndex = Math.min(currentIndex, Math.max(0, questions.length - 1));
  const currentQ = questions[safeIndex];

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] !== undefined) {
        answered++;
        if (answers[q.id] === q.correctIndex) correct++;
      }
    }
    return { answered, correct, total: questions.length };
  }, [questions, answers]);

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-400">
        پرسشی برای این بخش یافت نشد.
      </div>
    );
  }

  const handleSelectOption = (optIdx: number) => {
    if (answers[currentQ.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  const selectedOption = answers[currentQ.id];
  const isAnswered = selectedOption !== undefined;
  const isCorrect = isAnswered && selectedOption === currentQ.correctIndex;
  const progressPercent = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#0D1526]">
      {/* Top Quiz Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {title || 'آزمون مفهومی و تمرینی'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            سنجش درک مفاهیم فیزیکی همراه با بازخورد فوری و پاسخ تشریحی
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
            پاسخ‌داده‌شده: {stats.answered} / {stats.total}
          </span>
          <span className="font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
            صحیح: {stats.correct}
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>شروع مجدد</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-cyan-600 transition-all duration-300 dark:bg-cyan-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Navigator Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {questions.map((q, idx) => {
          const ans = answers[q.id];
          const answeredQ = ans !== undefined;
          const correctQ = answeredQ && ans === q.correctIndex;
          const active = idx === safeIndex && !finished;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setFinished(false);
                setCurrentIndex(idx);
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors ${
                active
                  ? 'border-cyan-500 bg-cyan-600 text-white'
                  : answeredQ
                    ? correctQ
                      ? 'border-emerald-500/40 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border-rose-500/40 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {finished ? (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/60">
          <div className="font-mono text-3xl font-extrabold text-cyan-700 tabular-nums dark:text-cyan-400">
            {stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}%
          </div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white">
            نتیجه آزمون: {stats.correct} پاسخ صحیح از {stats.total} سؤال
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            می‌توانید روی شماره هر سؤال در بالا کلیک کنید تا پاسخ تشریحی آن را مرور نمایید یا آزمون را دوباره آغاز کنید.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-5 text-sm font-semibold text-white hover:bg-cyan-500"
          >
            <RotateCcw className="h-4 w-4" />
            <span>تکرار آزمون</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Question Metadata & Stem */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>سؤال {safeIndex + 1} از {questions.length}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQ.chapterTitle}</span>
              <span aria-hidden="true">·</span>
              <span>سطح: {currentQ.difficulty}</span>
            </div>

            <p className="text-base leading-relaxed font-semibold text-slate-900 dark:text-slate-100">
              {currentQ.question}
            </p>

            {currentQ.formulaLatex && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <MathFormula latex={currentQ.formulaLatex} display />
              </div>
            )}
          </div>

          {/* Options */}
          <div className="grid gap-3 sm:grid-cols-2">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isRightOption = idx === currentQ.correctIndex;

              let btnStyle =
                'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-cyan-500/60 hover:bg-cyan-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-cyan-500/50';
              if (isAnswered) {
                if (isRightOption) {
                  btnStyle =
                    'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/70 dark:bg-emerald-950/40 dark:text-emerald-200';
                } else if (isSelected) {
                  btnStyle =
                    'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500/70 dark:bg-rose-950/40 dark:text-rose-200';
                } else {
                  btnStyle =
                    'border-slate-200 bg-slate-50/40 text-slate-400 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-right text-sm font-medium transition-colors ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {isAnswered && isRightOption && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                  {isAnswered && isSelected && !isRightOption && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Immediate Feedback & Explanation */}
          {isAnswered && (
            <div
              className={`space-y-3 rounded-xl border p-4 ${
                isCorrect
                  ? 'border-emerald-500/40 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-950/30'
                  : 'border-rose-500/40 bg-rose-50/70 dark:border-rose-500/40 dark:bg-rose-950/30'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-800 dark:text-emerald-300">پاسخ صحیح است</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    <span className="text-rose-800 dark:text-rose-300">
                      پاسخ نادرست — گزینه صحیح: «{currentQ.options[currentQ.correctIndex]}»
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {currentQ.explanation}
              </p>
              {currentQ.explanationLatex && (
                <div className="rounded-lg border border-slate-200/70 bg-white/90 p-2.5 dark:border-slate-700/70 dark:bg-slate-950/60">
                  <MathFormula latex={currentQ.explanationLatex} display className="text-sm" />
                </div>
              )}
            </div>
          )}

          {/* Next / Prev Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              سؤال قبلی
            </button>

            {safeIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
              >
                سؤال بعدی
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setFinished(true)}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                مشاهده جمع‌بندی نمره
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
