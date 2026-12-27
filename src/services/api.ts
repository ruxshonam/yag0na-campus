import {
  Student,
  Teacher,
  Course,
  Lesson,
  User,
  Announcement,
  ExamQuestion,
  ExamAttempt,
  AcademyStats,
  KnowledgeLevel,
  StudyGroup,
  GroupMember,
  DailyActivityLog,
  GroupDay,
  AttendanceStatus,
  AttendanceSettings,
  SmsOutboxMessage,
  SmsGatewayInfo,
} from '../types/campus';

const TOKEN_KEY = 'campus_ai_token';

export const getStoredToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const removeStoredToken = () => localStorage.removeItem(TOKEN_KEY);

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Auth API
export async function loginUser(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Kirishda xatolik yuz berdi');
  setStoredToken(data.token);
  return data;
}

export async function registerUser(userData: {
  email: string;
  name: string;
  password: string;
  role?: 'student' | 'admin';
}): Promise<{ token: string; user: User }> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Ro'yxatdan o'tishda xatolik");
  setStoredToken(data.token);
  return data;
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getStoredToken();
  if (!token) return null;
  try {
    const res = await fetch('/api/auth/me', { headers: getHeaders() });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch {
    return null;
  }
}

// Students API
export async function getStudents(filters?: {
  search?: string;
  course?: string;
  level?: string;
}): Promise<Student[]> {
  const params = new URLSearchParams();
  if (filters?.search) params.append('search', filters.search);
  if (filters?.course) params.append('course', filters.course);
  if (filters?.level) params.append('level', filters.level);

  const res = await fetch(`/api/students?${params.toString()}`);
  return await res.json();
}

export async function getStudent(id: string): Promise<Student> {
  const res = await fetch(`/api/students/${id}`);
  if (!res.ok) throw new Error('Talaba topilmadi');
  return await res.json();
}

export async function createStudent(studentData: Partial<Student>): Promise<Student> {
  const res = await fetch('/api/students', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(studentData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Talaba qo'shib bo'lmadi");
  return data;
}

export async function updateStudent(id: string, updates: Partial<Student>): Promise<Student> {
  const res = await fetch(`/api/students/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Yangilab bo\'lmadi');
  return data;
}

export async function deleteStudent(id: string): Promise<void> {
  const res = await fetch(`/api/students/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Talabani o'chirib bo'lmadi");
}

// Teachers API
export async function getTeachers(): Promise<Teacher[]> {
  const res = await fetch('/api/teachers');
  return await res.json();
}

export async function createTeacher(teacherData: Partial<Teacher>): Promise<Teacher> {
  const res = await fetch('/api/teachers', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(teacherData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "O'qituvchi qo'shib bo'lmadi");
  return data;
}

export async function updateTeacher(id: string, updates: Partial<Teacher>): Promise<Teacher> {
  const res = await fetch(`/api/teachers/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Yangilab bo\'lmadi');
  return data;
}

export async function deleteTeacher(id: string): Promise<void> {
  const res = await fetch(`/api/teachers/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("O'qituvchini o'chirib bo'lmadi");
}

// Courses & Lessons API
export async function getCourses(): Promise<Course[]> {
  const res = await fetch('/api/courses');
  return await res.json();
}

export async function getCourse(id: string): Promise<Course> {
  const res = await fetch(`/api/courses/${id}`);
  if (!res.ok) throw new Error('Kurs topilmadi');
  return await res.json();
}

export async function getLessons(courseId?: string): Promise<Lesson[]> {
  const url = courseId ? `/api/lessons?courseId=${courseId}` : '/api/lessons';
  const res = await fetch(url);
  return await res.json();
}

export async function createLesson(data: Partial<Lesson>): Promise<Lesson> {
  const res = await fetch('/api/lessons', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Dars qo'shib bo'lmadi");
  return json;
}

export async function updateLesson(id: string, data: Partial<Lesson>): Promise<Lesson> {
  const res = await fetch(`/api/lessons/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Darsni yangilab bo\'lmadi');
  return json;
}

export async function deleteLesson(id: string): Promise<void> {
  const res = await fetch(`/api/lessons/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Darsni o'chirib bo'lmadi");
}

export async function toggleLessonProgress(
  lessonId: string,
  studentId: string
): Promise<{ completedLessons: string[]; points: number; isCompleted: boolean }> {
  const res = await fetch(`/api/lessons/${lessonId}/toggle-progress`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ studentId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Jarayonni saqlab bo\'lmadi');
  return data;
}

// Exams API
export async function getExamTopics(
  courseId?: string
): Promise<Array<{ topic: string; courseId: string; count: number }>> {
  const url =
    courseId && courseId !== 'ALL'
      ? `/api/exams/topics?courseId=${encodeURIComponent(courseId)}`
      : '/api/exams/topics';
  const res = await fetch(url);
  return await res.json();
}

export async function getExamQuestions(filters?: {
  courseId?: string;
  difficulty?: KnowledgeLevel | 'ALL';
  topic?: string;
  count?: number;
}): Promise<ExamQuestion[]> {
  const params = new URLSearchParams();
  if (filters?.courseId && filters.courseId !== 'ALL') params.append('courseId', filters.courseId);
  if (filters?.difficulty && filters.difficulty !== 'ALL') params.append('difficulty', filters.difficulty);
  if (filters?.topic && filters.topic !== 'ALL') params.append('topic', filters.topic);
  if (filters?.count) params.append('count', filters.count.toString());

  const res = await fetch(`/api/exams/questions?${params.toString()}`);
  return await res.json();
}

export async function submitExamAttempt(attemptData: {
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  topic?: string;
  totalQuestions: number;
  correctAnswers: number;
  difficulty: KnowledgeLevel | 'ALL';
  topicResults?: Record<string, { total: number; correct: number }>;
}): Promise<ExamAttempt> {
  const res = await fetch('/api/exams/attempt', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(attemptData),
  });
  return await res.json();
}

export async function getExamAttempts(studentId?: string): Promise<ExamAttempt[]> {
  const url = studentId ? `/api/exams/attempts?studentId=${studentId}` : '/api/exams/attempts';
  const res = await fetch(url);
  return await res.json();
}

// Stats & Announcements
export async function getStats(): Promise<AcademyStats> {
  const res = await fetch('/api/stats');
  return await res.json();
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const res = await fetch('/api/announcements');
  return await res.json();
}

export async function createAnnouncement(data: Partial<Announcement>): Promise<Announcement> {
  const res = await fetch('/api/announcements', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return await res.json();
}

// Study Groups & Daily Activity Logs API
export async function getGroups(): Promise<StudyGroup[]> {
  const res = await fetch('/api/groups');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Guruhlarni yuklab bo'lmadi");
  return data;
}

export async function createGroup(day: GroupDay, number: number): Promise<StudyGroup> {
  const res = await fetch('/api/groups', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ day, number }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Guruh qo'shib bo'lmadi");
  return data;
}

export async function addGroupMember(
  groupId: string,
  fullName: string,
  parentPhone?: string,
  parentName?: string
): Promise<GroupMember> {
  const res = await fetch(`/api/groups/${encodeURIComponent(groupId)}/members`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ fullName, parentPhone, parentName }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Ro'yxatdan o'tib bo'lmadi");
  return data;
}

export async function updateGroupMember(
  groupId: string,
  memberId: string,
  updates: { fullName?: string; parentPhone?: string; parentName?: string }
): Promise<GroupMember> {
  const res = await fetch(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}`,
    {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Ma'lumotni yangilab bo'lmadi");
  return data;
}

export async function updateGroupMemberName(
  groupId: string,
  memberId: string,
  fullName: string
): Promise<GroupMember> {
  return updateGroupMember(groupId, memberId, { fullName });
}

export async function getAttendanceSettings(): Promise<{
  settings: AttendanceSettings;
  gateway: SmsGatewayInfo;
}> {
  const res = await fetch('/api/groups/settings');
  return await res.json();
}

export async function updateAttendanceSettings(
  updates: Partial<AttendanceSettings>
): Promise<{ settings: AttendanceSettings; gateway: SmsGatewayInfo }> {
  const res = await fetch('/api/groups/settings', {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Sozlamalarni saqlab bo'lmadi");
  return data;
}

export async function getSmsOutbox(): Promise<{
  messages: SmsOutboxMessage[];
  gateway: SmsGatewayInfo;
}> {
  const res = await fetch('/api/groups/sms-outbox');
  return await res.json();
}

export async function clearSmsOutbox(): Promise<void> {
  await fetch('/api/groups/sms-outbox', {
    method: 'DELETE',
    headers: getHeaders(),
  });
}

export async function setMemberAttendance(
  groupId: string,
  memberId: string,
  date: string,
  status: AttendanceStatus | null
): Promise<{
  member: GroupMember;
  smsEntry: SmsOutboxMessage | null;
  gateway: SmsGatewayInfo;
}> {
  const res = await fetch(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}/attendance`,
    {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ date, status }),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Davomatni belgilab bo'lmadi");
  return data;
}

export async function checkGroupAttendance(
  groupId: string,
  date: string
): Promise<{
  missedAll: boolean;
  createdMessages: SmsOutboxMessage[];
  message: string;
  outbox: SmsOutboxMessage[];
  gateway: SmsGatewayInfo;
}> {
  const res = await fetch(`/api/groups/${encodeURIComponent(groupId)}/check-attendance`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ date }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Davomatni tekshirib bo'lmadi");
  return data;
}

export async function deleteGroupMember(groupId: string, memberId: string): Promise<void> {
  const res = await fetch(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}`,
    {
      method: 'DELETE',
      headers: getHeaders(),
    }
  );
  if (!res.ok) throw new Error("O'quvchini o'chirib bo'lmadi");
}

export async function addMemberDailyLog(
  groupId: string,
  memberId: string,
  text: string,
  topic?: string
): Promise<DailyActivityLog> {
  const res = await fetch(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}/logs`,
    {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ text, topic }),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Hisobotni saqlab bo'lmadi");
  return data;
}

export async function updateMemberDailyLog(
  groupId: string,
  memberId: string,
  logId: string,
  text: string,
  topic?: string
): Promise<DailyActivityLog> {
  const res = await fetch(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}/logs/${encodeURIComponent(logId)}`,
    {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ text, topic }),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Yozuvni yangilab bo'lmadi");
  return data;
}

export async function deleteMemberDailyLog(
  groupId: string,
  memberId: string,
  logId: string
): Promise<void> {
  const res = await fetch(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}/logs/${encodeURIComponent(logId)}`,
    {
      method: 'DELETE',
      headers: getHeaders(),
    }
  );
  if (!res.ok) throw new Error("Yozuvni o'chirib bo'lmadi");
}
