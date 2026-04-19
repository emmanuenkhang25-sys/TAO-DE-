export type Grade = 1 | 2 | 3 | 4 | 5;
export type Term = 'Giữa HK1' | 'Cuối HK1' | 'Giữa HK2' | 'Cuối HK2';
export type Subject = 'Toán' | 'Tiếng Việt' | 'Tiếng Anh' | 'Tự nhiên & Xã hội' | 'Đạo đức' | 'Khoa học' | 'Lịch sử & Địa lý';

export interface Question {
  id: string;
  type: 'multiple-choice' | 'essay';
  content: string;
  options?: string[]; // For multiple choice
  answer: string;
  image?: string; // Base64 or URL if AI generates a shape
}

export interface ExamSet {
  id: string;
  title: string;
  grade: Grade;
  subject: Subject;
  term: Term;
  year: string;
  timeLimit: number;
  questions: Question[];
  answerKey: string;
}

export interface ExamConfig {
  grade: Grade;
  subject: Subject;
  term: Term;
  year: string;
  mcCount: number;
  essayCount: number;
  setCount: number;
  difficulty: 'Dễ' | 'Trung bình' | 'Khó';
  referImages: string[]; // Base64
}
