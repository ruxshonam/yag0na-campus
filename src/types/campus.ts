export type Language = 'uz' | 'ru' | 'en';
export type ThemeMode = 'dark' | 'light';
export type UserRole = 'admin' | 'student' | 'teacher';
export type VisitorRole = 'student' | 'teacher';
export type VisitorGender = 'male' | 'female';
export type KnowledgeLevel = 'EASY' | 'MEDIUM' | 'HARD';
export type TutorId = 'robotics' | 'ai' | 'design' | 'python' | 'computer';

export interface VisitorProfile {
  firstName: string;
  lastName: string;
  role: VisitorRole;
  level: KnowledgeLevel;
  gender: VisitorGender;
  enteredAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  createdAt: string;
}

export type StudentLocation =
  | 'entering'
  | 'reception'
  | 'robotics_room'
  | 'web_canva_room'
  | 'ai_lab'
  | 'courtyard'
  | 'absent';

export type SeatPosture =
  | 'sitting_focused'
  | 'working_pc'
  | 'walking'
  | 'break'
  | 'absent';

export interface Student {
  id: string;
  userId?: string;
  firstName: string;
  lastName: string;
  phone: string;
  age: number;
  grade: string; // e.g. "9-sinf", "11-sinf", "Litsey 1-kurs", "Talaba"
  photo: string;
  selectedCourse: string; // e.g. "Python Dasturlash", "Robototexnika", etc.
  courseId: string;
  level: KnowledgeLevel;
  enrollmentDate: string;
  email?: string;
  points: number;
  completedLessons: string[];
  notes?: string;
  address?: string; // e.g. "Oltinko'l tumani, Bo'ston QFY"
  parentName?: string; // Ota-ona o'zi kiritadi (boshlang'ichda bo'sh)
  parentPhone?: string; // Ota-ona telefoni (o'zi kiritadi)
  location?: StudentLocation; // Qayerda yurgani
  seatNumber?: number | null; // Darsxonadagi parta raqami (1..12)
  posture?: SeatPosture; // Darsda qanday o'tirgani
  lastSeenAt?: string;
}

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  photo: string;
  subject: string;
  position?: string;
  role?: 'teacher' | 'receptionist';
  specialties?: string[];
  experienceYears: number;
  experienceText: string;
  bio: string;
  assignedCourses: string[];
  assignedStudentsCount: number;
  email?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  durationMinutes: number;
  videoUrl?: string;
  videoPlaceholderText?: string;
  keyTopics: string[];
  visualContent?: string;
  practicalTask: string;
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface Course {
  id: string;
  title: string;
  slug: TutorId;
  description: string;
  category: string;
  icon: string;
  gradient: string;
  teacherId: string;
  teacherName: string;
  durationWeeks: number;
  totalLessons: number;
  enrolledStudentsCount: number;
  level: KnowledgeLevel;
  badge: string;
}

export interface ExamQuestion {
  id: string;
  courseId: string;
  topic: string;
  difficulty: KnowledgeLevel;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamTopicSummary {
  topic: string;
  courseId: string;
  count: number;
}

export interface ExamAttempt {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  topic?: string;
  totalQuestions: number;
  correctAnswers: number;
  percentage: number;
  passed: boolean;
  timestamp: string;
  difficulty: KnowledgeLevel | 'ALL';
  topicResults?: Record<string, { total: number; correct: number }>;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  badge: 'Muhim' | 'Yangi Kurs' | 'Musobaqa' | 'Bayram';
}

export interface Certificate {
  id: string;
  studentName: string;
  courseName: string;
  issueDate: string;
  certificateNumber: string;
  grade: string;
  location: string;
}

export interface AcademyStats {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  totalLessons: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  courseDistribution: Record<string, number>;
  newRegistrationsThisMonth: number;
  activeStudents: number;
}

export type GroupDay = 'Dushanba' | 'Seshanba';

export interface DailyActivityLog {
  id: string;
  memberId: string;
  groupId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  topic?: string;
  text: string;
  createdAt: string;
}

export type AttendanceStatus = 'present' | 'absent';

export interface GroupMember {
  id: string;
  groupId: string;
  fullName: string;
  parentName?: string;
  parentPhone?: string;
  attendance?: Record<string, AttendanceStatus>; // YYYY-MM-DD -> present | absent
  createdAt: string;
  logs: DailyActivityLog[];
}

export interface StudyGroup {
  id: string;
  day: GroupDay;
  number: number;
  name: string;
  members: GroupMember[];
}

export type SmsTargetType =
  | 'parent_absent'
  | 'parent_missed_attendance'
  | 'boss_missed_attendance';

export type SmsDeliveryStatus = 'sent_gateway' | 'pending_gateway' | 'failed';

export interface SmsOutboxMessage {
  id: string;
  date: string;
  time: string;
  groupId: string;
  groupName: string;
  memberId?: string;
  targetType: SmsTargetType;
  recipientName: string;
  recipientPhone: string;
  senderPhones: string[];
  body: string;
  status: SmsDeliveryStatus;
  provider: 'eskiz' | 'webhook' | 'manual_sms';
  error?: string;
}

export interface AttendanceSettings {
  academyPhones: string[];
  directorName: string;
  directorPhone: string;
  attendanceOwner: string;
  dailyDeadlineHour: number;
  autoSendEnabled: boolean;
}

export interface SmsGatewayInfo {
  configured: boolean;
  provider: 'eskiz' | 'webhook' | 'none';
}
