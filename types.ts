export enum TaskType {
  SER_ESTAR = 'ser_estar',
  REFLEXIVE = 'reflexive',
  VERB_BOX = 'verb_box',
  ACCUSATIVE = 'accusative',
  RECONSTRUCTION = 'reconstruction',
}

export type Language = 'es' | 'ko' | 'pt' | 'fr'; // Spanish, Korean, Portuguese, French

export interface Question {
  id: string;
  instruction: string;
  sentenceParts?: string[];
  gapIndex?: number;
  correctAnswer: string;
  context?: string;
  shuffledWords?: string[];
  infinitive?: string;
}

export interface Task {
  id: string;
  type: TaskType;
  title: string;
  description: string;
  questions: Question[];
}

export interface ListeningQuestion {
  id: string;
  statement: string;
  isTrue: boolean;
}

export interface ExamData {
  id: string; // Unique ID for the exam
  language: Language;
  variant: 'A' | 'B' | 'C' | 'D';
  tasks: Task[];
  listeningText: string; // Text for Robot to read OR URL to MP3
  isAudioUrl?: boolean; // If true, listeningText is treated as a URL
  listeningQuestions: ListeningQuestion[];
  essayPrompt: string;
}

export interface UserAnswers {
  [questionId: string]: string | boolean;
}

export interface AppState {
  status: 'login' | 'admin' | 'idle' | 'loading' | 'exam' | 'results';
  data: ExamData | null;
  currentTaskIndex: number;
  answers: UserAnswers;
  error?: string;
  user?: string;
  selectedLanguage?: Language;
}