export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export type SimulationKind =
  | 'linear-motion'
  | 'circular-motion'
  | 'pendulum-spring'
  | 'wave-interference'
  | 'atomic-bohr'
  | 'nuclear-decay';

export interface WorkedExample {
  id: string;
  title: string;
  problem: string;
  given: string[];
  solutionSteps: {
    description: string;
    formulaLatex?: string;
  }[];
  finalAnswer: string;
}

export interface ChapterLesson {
  id: string;
  title: string;
  summary: string;
  explanation: string[];
  keyPoints: string[];
  formulaLatex?: string;
}

export interface ChapterDefinition {
  term: string;
  symbol?: string;
  unit?: string;
  definition: string;
}

export interface ChapterMisconception {
  mistake: string;
  correction: string;
}

export interface ChapterData {
  id: ChapterId;
  slug: string;
  title: string;
  subtitle: string;
  accentColor: string;
  accentName: 'sky' | 'amber' | 'cyan' | 'emerald' | 'violet' | 'rose';
  imageUrl?: string;
  imageAlt: string;
  imageCaption: string;
  simulationKind: SimulationKind;
  simulationTitle: string;
  simulationDescription: string;
  simulationGuide: string;
  introduction: string;
  learningObjectives: string[];
  definitions: ChapterDefinition[];
  importantConcepts: {
    title: string;
    description: string;
    symbol?: string;
  }[];
  lessons: ChapterLesson[];
  workedExamples: WorkedExample[];
  scientificNotes: string[];
  commonMisconceptions: ChapterMisconception[];
}

export interface FormulaVariable {
  symbol: string;
  name: string;
  unit: string;
}

export interface FormulaEntry {
  id: string;
  chapterId: ChapterId;
  chapterTitle: string;
  topic: string;
  name: string;
  latex: string;
  variables: FormulaVariable[];
  explanation: string;
  relatedConcepts: string[];
  example?: string;
  calculatorId?: string;
}

export interface QuizQuestion {
  id: string;
  chapterId: ChapterId;
  chapterTitle: string;
  difficulty: 'ساده' | 'متوسط' | 'چالشی';
  question: string;
  formulaLatex?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationLatex?: string;
}
