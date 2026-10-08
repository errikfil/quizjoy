export type Question = {
  text: string;
  options: string[];
  correctOption: number;
  timeLimit: number;
};
export type Quiz = {
  id: string;
  title: string;
  description: string;
  category: string;
  theme: string;
  questions: Question[];
  featured?: boolean;
};
export type QuizSummary = Omit<Quiz, "questions"> & { questionCount: number };
export type QuizInput = Omit<Quiz, "id" | "featured">;
export type GameState = {
  pin: string;
  title: string;
  phase: "lobby" | "question" | "results" | "finished";
  questionIndex: number;
  questionCount: number;
  question: string | null;
  options: string[] | null;
  timeLimit: number | null;
  deadline: number | null;
  serverTime: number;
  correctOption: number | null;
  answers: number;
  playerCount: number;
  connectedCount: number;
  players: { name: string; connected: boolean }[];
  leaderboard: { name: string; score: number }[] | null;
  distribution: number[] | null;
  me: {
    name: string;
    score: number;
    answered: boolean;
    selected: number | null;
    earned: number | null;
  } | null;
};
export type Participation = {
  pin: string;
  token: string;
  role: "host" | "player";
};
