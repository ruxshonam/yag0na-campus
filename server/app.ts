import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { dbManager } from './db.js';
import { dispatchRealSms, isSmsGatewayConfigured } from './sms.js';

dotenv.config();

export const app = express();

app.use(express.json({ limit: '15mb' }));

// Lazy Gemini client so missing GEMINI_API_KEY never crashes serverless cold start
let cachedAi: GoogleGenAI | null = null;
let cachedApiKey = '';

function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY || '';
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  if (!cachedAi || cachedApiKey !== key) {
    cachedApiKey = key;
    cachedAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

// Middleware for token authentication
const authenticateUser = (req: any, _res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split(' ')[1];
  const decoded = dbManager.verifyToken(token);
  if (decoded) {
    req.user = decoded;
  }
  next();
};

app.use(authenticateUser);

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Elektron pochta va parol kiritilishi shart' });
  }

  const userWithHash = dbManager.findUserByEmail(email);
  if (!userWithHash) {
    return res.status(401).json({ error: "Foydalanuvchi topilmadi yoki parol noto'g'ri" });
  }

  const valid = dbManager.verifyPassword(password, userWithHash.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Elektron pochta yoki parol noto'g'ri" });
  }

  const { passwordHash: _, ...safeUser } = userWithHash;
  const token = dbManager.generateToken(safeUser);

  res.json({
    token,
    user: safeUser,
  });
});

app.post('/api/auth/register', (req, res) => {
  const { email, name, password, role } = req.body;
  if (!email || !name || !password) {
    return res.status(400).json({ error: "Barcha maydonlarni to'ldiring" });
  }

  try {
    const newUser = dbManager.createUser({ email, name, password, role: role || 'student' });
    const token = dbManager.generateToken(newUser);
    res.json({ token, user: newUser });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/auth/me', (req: any, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Tizimga kirmagan' });
  }
  const user = dbManager.findUserById(req.user.id);
  res.json({ user });
});

// ==========================================
// 2. STUDENTS CRUD ENDPOINTS
// ==========================================
app.get('/api/students', (req, res) => {
  const { search, course, level } = req.query;
  const students = dbManager.getStudents({
    search: search as string,
    course: course as string,
    level: level as string,
  });
  res.json(students);
});

app.get('/api/students/:id', (req, res) => {
  const student = dbManager.getStudentById(req.params.id);
  if (!student) return res.status(404).json({ error: 'Talaba topilmadi' });
  res.json(student);
});

app.post('/api/students', (req, res) => {
  const {
    firstName,
    lastName,
    phone,
    age,
    grade,
    selectedCourse,
    level,
    photo,
    address,
    notes,
    parentName,
    parentPhone,
  } = req.body;
  if (!firstName || !lastName || !phone) {
    return res.status(400).json({ error: 'Ism, familiya va telefon raqami majburiy' });
  }

  const newStudent = dbManager.createStudent({
    firstName,
    lastName,
    phone,
    age: parseInt(age) || 16,
    grade: grade || '10-sinf',
    selectedCourse: selectedCourse || 'Python & Veb Dasturlash (HTML, CSS, JS)',
    courseId: req.body.courseId || 'crs-python',
    level: level || 'EASY',
    photo:
      photo ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    address: address || "Oltinko'l tumani",
    notes: notes || '',
    parentName: typeof parentName === 'string' ? parentName.trim() : '',
    parentPhone: typeof parentPhone === 'string' ? parentPhone.trim() : '',
  });

  res.status(201).json(newStudent);
});

app.put('/api/students/:id', (req, res) => {
  try {
    const updated = dbManager.updateStudent(req.params.id, req.body);
    res.json(updated);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

app.delete('/api/students/:id', (req, res) => {
  try {
    const result = dbManager.deleteStudent(req.params.id);
    res.json(result);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

// ==========================================
// 3. TEACHERS CRUD ENDPOINTS
// ==========================================
app.get('/api/teachers', (_req, res) => {
  res.json(dbManager.getTeachers());
});

app.post('/api/teachers', (req, res) => {
  const { firstName, lastName, phone, subject, experienceYears, bio, photo, email } = req.body;
  if (!firstName || !phone || !subject) {
    return res.status(400).json({ error: "Barcha asosiy ma'lumotlar kiritilishi shart" });
  }

  const teacher = dbManager.createTeacher({
    firstName,
    lastName: lastName || '',
    phone,
    subject,
    experienceYears: parseInt(experienceYears) || 3,
    experienceText: `${experienceYears || 3} yillik sohaviy tajriba`,
    bio: bio || '',
    photo: typeof photo === 'string' ? photo : '',
    assignedCourses: req.body.assignedCourses || [],
    email: email || '',
  });

  res.status(201).json(teacher);
});

app.put('/api/teachers/:id', (req, res) => {
  try {
    const updated = dbManager.updateTeacher(req.params.id, req.body);
    res.json(updated);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

app.delete('/api/teachers/:id', (req, res) => {
  try {
    const result = dbManager.deleteTeacher(req.params.id);
    res.json(result);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

// ==========================================
// 4. COURSES & LESSONS ENDPOINTS
// ==========================================
app.get('/api/courses', (_req, res) => {
  res.json(dbManager.getCourses());
});

app.get('/api/courses/:id', (req, res) => {
  const course = dbManager.getCourseById(req.params.id);
  if (!course) return res.status(404).json({ error: 'Kurs topilmadi' });
  res.json(course);
});

app.get('/api/lessons', (req, res) => {
  const { courseId } = req.query;
  res.json(dbManager.getLessons(courseId as string));
});

app.post('/api/lessons', (req, res) => {
  try {
    const lesson = dbManager.createLesson(req.body);
    res.status(201).json(lesson);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/lessons/:id', (req, res) => {
  try {
    const updated = dbManager.updateLesson(req.params.id, req.body);
    res.json(updated);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

app.delete('/api/lessons/:id', (req, res) => {
  try {
    const result = dbManager.deleteLesson(req.params.id);
    res.json(result);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

app.post('/api/lessons/:id/toggle-progress', (req, res) => {
  const { studentId } = req.body;
  if (!studentId) return res.status(400).json({ error: 'Talaba ID talab qilinadi' });

  try {
    const result = dbManager.toggleLessonProgress(studentId, req.params.id);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// ==========================================
// 5. EXAMS & TESTS ENDPOINTS
// ==========================================
app.get('/api/exams/topics', (req, res) => {
  const { courseId } = req.query;
  res.json(dbManager.getExamTopics(courseId as string | undefined));
});

app.get('/api/exams/questions', (req, res) => {
  const { courseId, difficulty, topic, count } = req.query;
  const questions = dbManager.getExamQuestions({
    courseId: courseId as string,
    difficulty: difficulty as any,
    topic: topic as string,
    count: count ? parseInt(count as string) : undefined,
  });
  res.json(questions);
});

app.post('/api/exams/attempt', (req, res) => {
  const {
    studentId,
    studentName,
    courseId,
    courseTitle,
    topic,
    totalQuestions,
    correctAnswers,
    difficulty,
    topicResults,
  } = req.body;

  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const percentage = Math.round((Number(correctAnswers) / safeTotal) * 100);
  const passed = percentage >= 70;

  const attempt = dbManager.recordExamAttempt({
    studentId,
    studentName,
    courseId,
    courseTitle,
    topic: topic || 'Barcha mavzular',
    totalQuestions: safeTotal,
    correctAnswers: Number(correctAnswers) || 0,
    percentage,
    passed,
    difficulty: difficulty || 'ALL',
    topicResults: topicResults || undefined,
  });

  res.json(attempt);
});

app.get('/api/exams/attempts', (req, res) => {
  const { studentId } = req.query;
  res.json(dbManager.getExamAttempts(studentId as string));
});

// ==========================================
// 6. ANNOUNCEMENTS & STATS
// ==========================================
app.get('/api/announcements', (_req, res) => {
  res.json(dbManager.getAnnouncements());
});

app.post('/api/announcements', (req, res) => {
  const anc = dbManager.createAnnouncement(req.body);
  res.status(201).json(anc);
});

app.get('/api/stats', (_req, res) => {
  res.json(dbManager.getStats());
});

// ==========================================
// 6b. STUDY GROUPS & DAILY ACTIVITY LOGS
// ==========================================
app.get('/api/groups', (_req, res) => {
  res.json(dbManager.getGroups());
});

app.post('/api/groups', (req, res) => {
  try {
    const { day, number } = req.body;
    const group = dbManager.addGroup(day, Number(number));
    res.status(201).json(group);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/groups/settings', (_req, res) => {
  res.json({
    settings: dbManager.getAttendanceSettings(),
    gateway: isSmsGatewayConfigured(),
  });
});

app.put('/api/groups/settings', (req, res) => {
  try {
    const settings = dbManager.updateAttendanceSettings(req.body || {});
    res.json({ settings, gateway: isSmsGatewayConfigured() });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/groups/sms-outbox', (_req, res) => {
  res.json({
    messages: dbManager.getSmsOutbox(),
    gateway: isSmsGatewayConfigured(),
  });
});

app.delete('/api/groups/sms-outbox', (_req, res) => {
  res.json(dbManager.clearSmsOutbox());
});

app.post('/api/groups/:groupId/members', (req, res) => {
  try {
    const member = dbManager.addGroupMember(
      req.params.groupId,
      req.body?.fullName,
      req.body?.parentPhone,
      req.body?.parentName
    );
    res.status(201).json(member);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/groups/:groupId/members/:memberId', (req, res) => {
  try {
    const member = dbManager.updateGroupMember(req.params.groupId, req.params.memberId, {
      fullName: req.body?.fullName,
      parentPhone: req.body?.parentPhone,
      parentName: req.body?.parentName,
    });
    res.json(member);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/api/groups/:groupId/members/:memberId/attendance', async (req, res) => {
  try {
    const date = typeof req.body?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.date)
      ? req.body.date
      : dbManager.getUzNow().date;
    const status = req.body?.status === 'present' || req.body?.status === 'absent'
      ? req.body.status
      : null;

    const member = dbManager.setMemberAttendance(
      req.params.groupId,
      req.params.memberId,
      date,
      status
    );
    const group = dbManager.getGroups().find((g) => g.id === req.params.groupId);
    const settings = dbManager.getAttendanceSettings();
    let smsEntry = null;

    if (
      status === 'absent' &&
      group &&
      settings.autoSendEnabled &&
      !dbManager.hasSmsEntry(group.id, date, 'parent_absent', member.id)
    ) {
      const phonesStr = settings.academyPhones.join(', ');
      const body = `Assalomu alaykum! Bugun (${date}) farzandingiz ${member.fullName} Campus AI Academy (${group.name}) darsiga kelmadi. Aloqa: ${phonesStr}`;
      const dispatch = await dispatchRealSms(
        member.parentPhone || '',
        body,
        settings.academyPhones
      );
      smsEntry = dbManager.addSmsOutboxEntry({
        date,
        groupId: group.id,
        groupName: group.name,
        memberId: member.id,
        targetType: 'parent_absent',
        recipientName: member.parentName
          ? `${member.parentName} (${member.fullName})`
          : `${member.fullName} ota-onasi`,
        recipientPhone: member.parentPhone || '',
        senderPhones: settings.academyPhones,
        body,
        status: dispatch.status,
        provider: dispatch.provider,
        error: dispatch.error,
      });
    }

    res.json({ member, smsEntry, gateway: isSmsGatewayConfigured() });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.post('/api/groups/:groupId/check-attendance', async (req, res) => {
  try {
    const group = dbManager.getGroups().find((g) => g.id === req.params.groupId);
    if (!group) return res.status(404).json({ error: 'Guruh topilmadi.' });

    const date = typeof req.body?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.date)
      ? req.body.date
      : dbManager.getUzNow().date;

    const settings = dbManager.getAttendanceSettings();
    const phonesStr = settings.academyPhones.join(', ');
    const markedMembers = group.members.filter((m) => m.attendance && m.attendance[date]);
    const createdMessages = [];

    if (group.members.length === 0) {
      return res.json({
        missedAll: false,
        createdMessages: [],
        message: "Bu guruhda hali o'quvchi yo'q.",
        outbox: dbManager.getSmsOutbox(),
        gateway: isSmsGatewayConfigured(),
      });
    }

    if (markedMembers.length === 0) {
      // Boss alert: "Bugun davomat qilmadi — Javlonbek"
      if (!dbManager.hasSmsEntry(group.id, date, 'boss_missed_attendance')) {
        const bossBody = `Bugun davomat qilmadi — ${settings.attendanceOwner}. Guruh: ${group.name}. Sana: ${date}. Barcha o'quvchilarning ota-onasiga xabar bormadi. Campus AI Academy: ${phonesStr}`;
        const dispatch = await dispatchRealSms(
          settings.directorPhone,
          bossBody,
          settings.academyPhones
        );
        createdMessages.push(
          dbManager.addSmsOutboxEntry({
            date,
            groupId: group.id,
            groupName: group.name,
            targetType: 'boss_missed_attendance',
            recipientName: `${settings.directorName} (${settings.attendanceOwner} bo'yicha)`,
            recipientPhone: settings.directorPhone,
            senderPhones: settings.academyPhones,
            body: bossBody,
            status: dispatch.status,
            provider: dispatch.provider,
            error: dispatch.error,
          })
        );
      }

      // Parent notices: attendance not taken today
      for (const m of group.members) {
        if (!dbManager.hasSmsEntry(group.id, date, 'parent_missed_attendance', m.id)) {
          const parentBody = `Assalomu alaykum! Bugun (${date}) ${group.name} guruhida davomat qilinmadi — ota-onalarga xabar bormadi. Campus AI Academy: ${phonesStr}`;
          const dispatch = await dispatchRealSms(
            m.parentPhone || '',
            parentBody,
            settings.academyPhones
          );
          createdMessages.push(
            dbManager.addSmsOutboxEntry({
              date,
              groupId: group.id,
              groupName: group.name,
              memberId: m.id,
              targetType: 'parent_missed_attendance',
              recipientName: m.parentName ? `${m.parentName} (${m.fullName})` : `${m.fullName} ota-onasi`,
              recipientPhone: m.parentPhone || '',
              senderPhones: settings.academyPhones,
              body: parentBody,
              status: dispatch.status,
              provider: dispatch.provider,
              error: dispatch.error,
            })
          );
        }
      }

      return res.json({
        missedAll: true,
        createdMessages,
        message: `Bugun davomat qilmadi — ${settings.attendanceOwner}. Boshliq va barcha o'quvchilarning ota-onasi uchun xabar tayyorlandi.`,
        outbox: dbManager.getSmsOutbox(),
        gateway: isSmsGatewayConfigured(),
      });
    }

    // Otherwise notify absent students that weren't notified yet
    const absentMembers = group.members.filter((m) => m.attendance?.[date] === 'absent');
    for (const m of absentMembers) {
      if (!dbManager.hasSmsEntry(group.id, date, 'parent_absent', m.id)) {
        const body = `Assalomu alaykum! Bugun (${date}) farzandingiz ${m.fullName} Campus AI Academy (${group.name}) darsiga kelmadi. Aloqa: ${phonesStr}`;
        const dispatch = await dispatchRealSms(
          m.parentPhone || '',
          body,
          settings.academyPhones
        );
        createdMessages.push(
          dbManager.addSmsOutboxEntry({
            date,
            groupId: group.id,
            groupName: group.name,
            memberId: m.id,
            targetType: 'parent_absent',
            recipientName: m.parentName ? `${m.parentName} (${m.fullName})` : `${m.fullName} ota-onasi`,
            recipientPhone: m.parentPhone || '',
            senderPhones: settings.academyPhones,
            body,
            status: dispatch.status,
            provider: dispatch.provider,
            error: dispatch.error,
          })
        );
      }
    }

    res.json({
      missedAll: false,
      createdMessages,
      message:
        createdMessages.length > 0
          ? `${createdMessages.length} ta yangi xabar tayyorlandi.`
          : "Bugungi davomat bajarilgan, yangi xabar kerak emas.",
      outbox: dbManager.getSmsOutbox(),
      gateway: isSmsGatewayConfigured(),
    });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.delete('/api/groups/:groupId/members/:memberId', (req, res) => {
  try {
    const result = dbManager.deleteGroupMember(req.params.groupId, req.params.memberId);
    res.json(result);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

app.post('/api/groups/:groupId/members/:memberId/logs', (req, res) => {
  try {
    const log = dbManager.addMemberDailyLog(
      req.params.groupId,
      req.params.memberId,
      req.body?.text,
      req.body?.topic
    );
    res.status(201).json(log);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/groups/:groupId/members/:memberId/logs/:logId', (req, res) => {
  try {
    const log = dbManager.updateMemberDailyLog(
      req.params.groupId,
      req.params.memberId,
      req.params.logId,
      req.body?.text,
      req.body?.topic
    );
    res.json(log);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.delete('/api/groups/:groupId/members/:memberId/logs/:logId', (req, res) => {
  try {
    const result = dbManager.deleteMemberDailyLog(
      req.params.groupId,
      req.params.memberId,
      req.params.logId
    );
    res.json(result);
  } catch (e: any) {
    res.status(404).json({ error: e.message });
  }
});

// ==========================================
// 7. AI MENTORS CHAT & TTS (GEMINI API)
// ==========================================
const TUTOR_SYSTEM_PROMPTS: Record<string, string> = {
  robotics: `Siz CAMPUS AI ACADEMY ning Robototexnika & Grafik Dizayn ustozi - Nurasyitsiz. Oltinko'l tumanidagi talabalarga Arduino, sensorlar, elektronika va robot yig'ishni noldan o'rgatasiz. Kodlarni C++ tilida tushuntiring, sxemalarni ko'rsating va savollarga samimiy javob bering.`,
  ai: `Siz CAMPUS AI ACADEMY ning Sun'iy Intellekt & Veb texnologiyalar yo'nalishidagi AI ustozi siz. ChatGPT, Gemini, Prompt Engineering, rasm generatsiyasi va avtomatlashtirishni amaliy o'rgatasiz. Jonli ustozlarimiz: Nurasyit (Robototexnika, Grafik Dizayn), Ruxshona (Canva, Veb Dasturlash), Javlonbek (Qabul bo'limi).`,
  design: `Siz CAMPUS AI ACADEMY ning Grafik Dizayn va Canva AI ustozisiz. Photoshop, Canva, 60-30-10 ranglar uyg'unligi, logo va banner yaratish sirlarini nozik did bilan tushuntirasiz. Akademiyada Grafik dizaynni Nurasyit, Canva ni Ruxshona o'rgatadi.`,
  python: `Siz CAMPUS AI ACADEMY ning Python va Veb Dasturlash (HTML, CSS, JavaScript) AI ustozisiz. Kod sintaksisi, o'zgaruvchilar, sikllar, funksiyalar va veb-sayt yaratishni amaliyotda o'rgatasiz. Akademiyada veb dasturlash ustozi Ruxshona.`,
  computer: `Siz CAMPUS AI ACADEMY ning Kompyuter Savodxonligi AI ustozisiz. Windows 11, Microsoft Office (Word, Excel, PowerPoint) va tezkor tugmalarni sabr bilan tushuntirasiz. Qabul va ro'yxatdan o'tish bo'yicha mas'ul: Javlonbek.`,
};

function getTutorFallbackResponse(tutorId: string, studentName: string, text: string): string {
  if (tutorId === 'robotics') {
    return `Assalomu alaykum, ${studentName}! Robototexnika & Grafik Dizayn ustozi Nurasyitman.\nSavolingiz: "${text}".\nRobototexnikada har bir komponentni to'g'ri ulash (VCC, GND) va Arduino mikrokontrolleriga toza kod yuklash juda muhim.`;
  }
  if (tutorId === 'ai') {
    return `Assalomu alaykum, ${studentName}! Sun'iy intellekt bo'yicha AI ustozman.\nAI vositalari (ChatGPT, Gemini) bilan ishlaganda Role, Task, Format, Context va Constraints (RTFC) formulasidan foydalaning.`;
  }
  if (tutorId === 'design') {
    return `Assalomu alaykum, ${studentName}! Grafik dizayn va Canva AI ustozman.\nDizaynda 60-30-10 ranglar qoidasi va bo'shliqqa (Whitespace) e'tibor bering.`;
  }
  if (tutorId === 'python') {
    return `Assalomu alaykum, ${studentName}! Python va Veb Dasturlash AI ustozman.\nKod yozayotganda qator surilishiga (Indentation) va o'zgaruvchilar nomiga e'tibor qarating.`;
  }
  return `Assalomu alaykum, ${studentName}! Kompyuter savodxonligi AI ustozman.\nCtrl+C, Ctrl+V, Win+D va Excel dagi =SUM(), =AVERAGE() formulalarini sinab ko'ring!`;
}

app.post('/api/chat', async (req, res) => {
  const {
    tutorId = 'robotics',
    studentName = 'Talaba',
    studentLevel = 'boshlangich',
    messages = [],
    language = 'uz',
  } = req.body;

  const lastUserText = messages.length ? messages[messages.length - 1].text : '';

  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json({
        reply: getTutorFallbackResponse(tutorId, studentName, lastUserText),
        tutorId,
      });
    }

    const tutorPrompt = TUTOR_SYSTEM_PROMPTS[tutorId] || TUTOR_SYSTEM_PROMPTS.robotics;
    const systemInstruction = `${tutorPrompt}
Talaba ismi: ${studentName}.
Talaba bilim darajasi: ${studentLevel}.
Javob tili: ${language === 'ru' ? 'Rus tili' : language === 'en' ? 'Ingliz tili' : "O'zbek tili (lotin alifbosi)"}.
Chiroyli Markdown formatida, amaliy misollar bilan javob bering.`;

    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    for (const msg of messages) {
      if (msg.text && msg.text.trim()) {
        contents.push({
          role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: msg.text }],
        });
      }
    }

    if (contents.length === 0) {
      contents.push({
        role: 'user',
        parts: [{ text: `Assalomu alaykum ustoz, men ${studentName}man. Darsimizni boshlaylik!` }],
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction,
      },
    });

    const replyText = response.text || getTutorFallbackResponse(tutorId, studentName, lastUserText);
    res.json({ reply: replyText, tutorId });
  } catch (error: any) {
    console.error('Chat error:', error);
    res.json({
      reply: getTutorFallbackResponse(tutorId, studentName, lastUserText),
      tutorId,
    });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text, tutorId = 'robotics' } = req.body;
    const ai = getAiClient();
    if (!text || !text.trim() || !ai) {
      return res.status(503).json({ error: 'TTS fallback', fallback: true });
    }

    const cleanText = text
      .replace(/```[\s\S]*?```/g, 'Kod bloki mavjud.')
      .replace(/[*#_~`]/g, '')
      .slice(0, 350);

    const voiceName = tutorId === 'ai' || tutorId === 'design' ? 'Kore' : 'Fenrir';

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [{ role: 'user', parts: [{ text: cleanText }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } else {
      res.status(500).json({ error: 'Audio error', fallback: true });
    }
  } catch (err: any) {
    res.status(500).json({ error: err?.message, fallback: true });
  }
});

// App status endpoint
app.get('/api/status', (_req, res) => {
  res.json({
    ok: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    vercel: Boolean(process.env.VERCEL),
    model: 'gemini-3.8-flash',
    academy: "CAMPUS AI ACADEMY — Oltinko'l Tumani",
  });
});

// Dynamic SEO routes (robots.txt & sitemap.xml)
function getBaseUrl(req: express.Request): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';
  const rawHost = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
  const safeHost = /^[a-zA-Z0-9.:-]+$/.test(rawHost) ? rawHost : '';
  return safeHost ? `${proto}://${safeHost}` : '';
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return ch;
    }
  });
}

app.get('/robots.txt', (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.type('text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = escapeXml(getBaseUrl(req));
  const today = new Date().toISOString().split('T')[0];
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`);
});

// JSON 404 for unknown API routes (prevents HTML responses breaking JSON parsing)
app.use('/api', (_req, res) => {
  res.status(404).json({ error: "API manzili topilmadi" });
});

// Global error handler returning clean JSON instead of HTML stack traces
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error('API Error:', err?.message || err);
  const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 500;
  res.status(status).json({ error: err?.message || "Serverda ichki xatolik yuz berdi" });
});

export default app;
