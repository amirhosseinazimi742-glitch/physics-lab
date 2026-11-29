import { useMemo, useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { QuizEngine } from '../components/QuizEngine';

export function QuizzesPage() {
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>('all');

  const filteredQuestions = useMemo(() => {
    if (selectedChapter === 'all') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.chapterId === selectedChapter);
  }, [selectedChapter]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
          PHYSICS LAB · سنجش مفهومی و حل مسئله با پاسخ تشریحی
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          بانک آزمون‌های فیزیک دوازدهم
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          فصل مورد نظر خود را انتخاب کنید یا در آزمون جامع شش فصل شرکت نمایید. پس از انتخاب هر گزینه، بازخورد فوری و راه‌حل تشریحی نمایش داده می‌شود.
        </p>
      </div>

      {/* Chapter Filter */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-[#0D1526]">
        <button
          type="button"
          onClick={() => setSelectedChapter('all')}
          className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
            selectedChapter === 'all'
              ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-800 dark:text-cyan-300'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          آزمون جامع ({QUIZ_QUESTIONS.length} سؤال)
        </button>
        {CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => setSelectedChapter(ch.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              selectedChapter === ch.id
                ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-800 dark:text-cyan-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            فصل {ch.id}: {ch.title}
          </button>
        ))}
      </div>

      <QuizEngine
        key={String(selectedChapter)}
        questions={filteredQuestions}
        title={
          selectedChapter === 'all'
            ? 'آزمون جامع شش فصل فیزیک دوازدهم'
            : `آزمون تمرینی فصل ${selectedChapter}`
        }
      />
    </div>
  );
}
