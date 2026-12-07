export type User = {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'LECTURER' | 'ADMIN';
  gradeLabel: string;
};
export type LessonSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  completed: boolean;
};
export type Chapter = {
  id: string;
  title: string;
  gradeLabel: string;
  lessons: LessonSummary[];
  quizzes: { slug: string; title: string }[];
};
export type Subject = {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  enrolled: boolean;
  totalLessons: number;
  completedLessons: number;
  chapters: Chapter[];
};
export type Session = {
  id: string;
  title: string;
  subject: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: 'ONLINE' | 'OFFLINE';
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  priceRupiah: number;
  paymentStatus: 'PAID' | 'UNPAID';
  studentNotes: string;
  meetingUrl?: string | null;
  tutor?: { name: string };
  student?: { name: string; gradeLabel: string };
  tutorNotes?: string;
  studentId?: string;
};
export type Stats = {
  completedLessons: number;
  totalLessons: number;
  averageScore: number | null;
  quizAttempts: number;
  studyMinutes: number;
  streak: number;
};
export type RecentAttempt = {
  id: string;
  title: string;
  slug: string;
  subject: string;
  color: string;
  score: number;
  createdAt: string;
};
export type Dashboard = {
  user: User;
  stats: Stats;
  subjects: Subject[];
  upcomingSessions: Session[];
  recentAttempts: RecentAttempt[];
  activity: { date: string; label: string; count: number }[];
};
export type Lesson = LessonSummary & {
  contentMd: string;
  isPublished: boolean;
  chapter: { title: string; subject: Subject; quizzes: { slug: string; title: string }[] };
};
export type QuizSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
  lastScore: number | null;
  chapter: { title: string; subject: { name: string; color: string } };
};
export type Quiz = {
  id: string;
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  subject: { name: string; color: string };
  questions: { id: string; prompt: string; options: string[] }[];
};
export type QuizResult = {
  id: string | null;
  score: number;
  correct: number;
  total: number;
  saved: boolean;
  answers: {
    questionId: string;
    prompt: string;
    options: string[];
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[];
};
export type TutorStudent = User & {
  enrollments: { subject: { id: string; name: string } }[];
  _count: { progress: number; attempts: number };
};
export type TutorChapter = {
  id: string;
  title: string;
  subject: { name: string; color: string };
  lessons: (LessonSummary & { contentMd: string; isPublished: boolean; chapterId: string })[];
  quizzes: { id: string; title: string }[];
};
export type TutorOverview = {
  students: TutorStudent[];
  pendingStudents: User[];
  sessions: Session[];
  chapters: TutorChapter[];
  subjects: { id: string; name: string }[];
  reportLinks: { id: string; studentId: string; expiresAt: string; revokedAt: string | null }[];
  stats: { students: number; scheduled: number; completed: number; unpaidRupiah: number };
};
export type ParentReport = {
  student: { name: string; gradeLabel: string };
  expiresAt: string;
  stats: Stats;
  subjects: { name: string; color: string; completedLessons: number; totalLessons: number }[];
  recentAttempts: RecentAttempt[];
  sessions: Pick<
    Session,
    'title' | 'subject' | 'scheduledAt' | 'durationMinutes' | 'studentNotes'
  >[];
};
