export type LessonQuizOption = {
  id: string;
  label: string;
  isCorrect: boolean;
};

export type LessonQuizQuestion = {
  id: string;
  prompt: string;
  explanation: string;
  options: LessonQuizOption[];
};
