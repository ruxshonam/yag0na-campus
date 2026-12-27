export type TutorId = 'robotics' | 'ai' | 'design' | 'python' | 'computer';

export type StudentLevel = 'boshlangich' | 'orta' | 'ilgor';

export interface Lesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  durationMinutes: number;
  keyTopics: string[];
  visualType?: 'code' | 'diagram' | 'workflow' | 'palette' | 'hotkey';
  visualContent?: string;
  practicalTask: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface HomeworkItem {
  id: string;
  title: string;
  difficulty: 'Oson' | 'O\'rta' | 'Qiyin';
  task: string;
  expectedOutput: string;
  hints: string[];
}

export interface TutorTheme {
  primary: string;
  secondary: string;
  gradient: string;
  accentBg: string;
  borderColor: string;
  badgeBg: string;
  shadowColor: string;
  glowColor: string;
  voiceGender: 'male' | 'female';
}

export interface Tutor {
  id: TutorId;
  name: string;
  roleTitle: string;
  specialty: string;
  bio: string;
  emoji: string;
  avatarSeed: string;
  badge: string;
  theme: TutorTheme;
  welcomeMessage: string;
  samplePrompts: string[];
  lessons: Lesson[];
  quizzes: QuizQuestion[];
  homeworks: HomeworkItem[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  mode?: 'chat' | 'explain_differently' | 'review_code' | 'give_task' | 'check_solution';
  audioBase64?: string;
  isStreaming?: boolean;
}

export interface StudentProfile {
  name: string;
  level: StudentLevel;
  xp: number;
  streakDays: number;
  completedLessons: string[];
  quizScores: Record<string, number>;
  homeworkSubmissions: Record<
    string,
    {
      submittedAt: string;
      answer: string;
      score: number;
      feedback: string;
    }
  >;
}
