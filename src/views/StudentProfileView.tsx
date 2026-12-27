import React, { useState, useEffect } from 'react';
import { Student, ExamAttempt, Course } from '../types/campus';
import { getStudents, getExamAttempts, getCourses, updateStudent } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import {
  User,
  Users,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
  Phone,
  GraduationCap,
  MapPin,
  Flame,
  FileCheck,
  Save,
  Trash2,
} from 'lucide-react';

interface StudentProfileViewProps {
  onOpenCertificate: (courseName: string, grade: string) => void;
  onNavigate: (view: string) => void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  onOpenCertificate,
  onNavigate,
}) => {
  const { t } = useThemeLanguage();
  const { activeStudent, setActiveStudent } = useAuth();
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [savingParent, setSavingParent] = useState(false);
  const [parentSavedMsg, setParentSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    getStudents()
      .then((stds) => {
        setAllStudents(stds);
        if (!activeStudent && stds.length > 0) {
          setActiveStudent(stds[0]);
        }
      })
      .finally(() => setLoading(false));
    getCourses().then(setCourses);
  }, []);

  useEffect(() => {
    if (activeStudent) {
      getExamAttempts(activeStudent.id).then(setAttempts);
      setParentName(activeStudent.parentName || '');
      setParentPhone(activeStudent.parentPhone || '');
      setParentSavedMsg(null);
    }
  }, [activeStudent]);

  const student = activeStudent || allStudents[0];

  const handleSaveParent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setSavingParent(true);
    setParentSavedMsg(null);
    try {
      const updated = await updateStudent(student.id, {
        parentName: parentName.trim(),
        parentPhone: parentPhone.trim(),
      });
      setActiveStudent(updated);
      setAllStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setParentSavedMsg("Ota-ona ma'lumotlari saqlandi!");
    } catch {
      setParentSavedMsg("Saqlashda xatolik yuz berdi.");
    } finally {
      setSavingParent(false);
    }
  };

  const handleClearParent = async () => {
    if (!student) return;
    setSavingParent(true);
    setParentSavedMsg(null);
    try {
      const updated = await updateStudent(student.id, {
        parentName: '',
        parentPhone: '',
      });
      setParentName('');
      setParentPhone('');
      setActiveStudent(updated);
      setAllStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setParentSavedMsg("Ota-ona ma'lumotlari olib tashlandi.");
    } catch {
      setParentSavedMsg("Tozalashda xatolik yuz berdi.");
    } finally {
      setSavingParent(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500 text-xs">
        Talabalar ma&apos;lumoti yuklanmoqda...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="p-10 rounded-3xl bg-slate-900/90 border border-dashed border-slate-700 text-center space-y-3 max-w-xl mx-auto mt-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 flex items-center justify-center mx-auto">
          <User className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-black text-white">Hali shaxsiy profil yo&apos;q</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Oldingi tayyor o&apos;quvchilar o&apos;chirildi. Shaxsiy kabinetdan foydalanish uchun avval o&apos;zingizni o&apos;quvchilar bo&apos;limida ro&apos;yxatga oling.
        </p>
        <div className="pt-2">
          <button
            onClick={() => onNavigate('students')}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer"
          >
            O&apos;quvchi qo&apos;shish sahifasiga o&apos;tish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Selector & Welcome */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <User className="w-6 h-6 text-indigo-400" />
            <span>Talaba Shaxsiy Kabineti</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            O'quv jarayoni monitoringi, to'plangan ballar va rasmiy sertifikatlar
          </p>
        </div>

        {/* Student Profile Switcher (Useful for demo & multi-student testing) */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-1.5">
          <span className="text-xs text-slate-400 px-2 font-medium hidden sm:inline">
            Talabani tanlash:
          </span>
          <select
            value={student.id}
            onChange={(e) => {
              const found = allStudents.find((s) => s.id === e.target.value);
              if (found) setActiveStudent(found);
            }}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
          >
            {allStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.firstName} {s.lastName} ({s.selectedCourse.split(' ')[0]})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Student Card Hero */}
      <div className="p-6 md:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={student.photo}
              alt={student.firstName}
              className="w-24 h-24 rounded-3xl object-cover border-4 border-indigo-500/40 shadow-2xl shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-[11px] font-bold border border-indigo-500/30">
                  {student.level} DARAJA
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-cyan-400 font-mono">
                  ID: {student.id.toUpperCase()}
                </span>
              </div>

              <h1 className="text-2xl font-black text-white">
                {student.firstName} {student.lastName}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-300 mt-0.5">
                {student.selectedCourse}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2 font-mono">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-cyan-400" />
                  {student.phone}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                  {student.grade} ({student.age} yosh)
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  {student.address || "Oltinko'l tumani"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center min-w-[90px]">
              <span className="text-[10px] text-slate-500 block">Akademiya XP</span>
              <div className="text-xl font-black text-amber-400 font-mono mt-0.5">
                {student.points} XP
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center min-w-[90px]">
              <span className="text-[10px] text-slate-500 block">Darslar</span>
              <div className="text-xl font-black text-emerald-400 font-mono mt-0.5">
                {student.completedLessons.length} ta
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center min-w-[90px]">
              <span className="text-[10px] text-slate-500 block">A'zo bo'lgan</span>
              <div className="text-xs font-bold text-slate-300 font-mono mt-1.5">
                {student.enrollmentDate}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Enrolled Course Progress vs Exam Results & Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Enrolled Course (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Yozilgan Kurs va O'zlashtirish Jarayoni</span>
            </h3>
            <button
              onClick={() => onNavigate('courses')}
              className="text-xs font-bold text-indigo-400 hover:underline"
            >
              Darslarga o'tish ➔
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-white text-sm">{student.selectedCourse}</h4>
              <span className="text-xs font-bold font-mono text-emerald-400">
                {student.completedLessons.length > 0 ? 'Davom etmoqda' : 'Yangi'}
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Campus AI Academy ning maxsus dasturi asosida o'tilayotgan asosiy kursingiz.
            </p>

            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400">Bajarilgan darslar:</span>
              <span className="font-mono font-bold text-white">
                {student.completedLessons.length} ta dars yakunlandi
              </span>
            </div>
            <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full"
                style={{ width: `${Math.min(100, Math.max(15, student.completedLessons.length * 20))}%` }}
              />
            </div>
          </div>

          {/* Certificates Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/30 to-indigo-950/30 border border-amber-500/30 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs mb-1">
                <Trophy className="w-4 h-4" />
                <span>Rasmiy Bitiruv Sertifikati</span>
              </div>
              <p className="text-xs text-slate-300">
                Kurs imtihonidan 70%+ ball to'plab, rasmiy tasdiqlangan sertifikatga ega bo'ling.
              </p>
            </div>

            <button
              onClick={() => onOpenCertificate(student.selectedCourse, 'A\'LO (A+)')}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shrink-0 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              Sertifikatni Ko'rish
            </button>
          </div>
        </div>

        {/* Exam Results History (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span>Imtihon Natijalari</span>
              </h3>
              <button
                onClick={() => onNavigate('exams')}
                className="text-xs font-bold text-indigo-400 hover:underline"
              >
                Test topshirish
              </button>
            </div>

            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {attempts.length > 0 ? (
                attempts.map((att) => (
                  <div
                    key={att.id}
                    className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white line-clamp-1">{att.courseTitle}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {att.timestamp}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`font-mono font-bold text-sm ${
                          att.passed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {att.percentage}%
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {att.correctAnswers}/{att.totalQuestions} to'g'ri
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-slate-500 text-xs">
                  Siz hali birorta imtihon topshirmadingiz
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate('exams')}
            className="mt-4 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
          >
            Yangi Imtihon Topshirish
          </button>
        </div>
      </div>

      {/* Parent Self-Entry Card */}
      <div className="bg-slate-900/90 border border-cyan-500/30 rounded-3xl p-5 md:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-4">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>Ota-ona ma'lumotlari (o'zlari kiritadi)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Oldindan hech qanday ota-ona ma'lumoti kiritilmagan. Istasangiz bu yerda o'zingiz kiritib saqlashingiz mumkin.
            </p>
          </div>
          {student.parentName || student.parentPhone ? (
            <button
              type="button"
              onClick={handleClearParent}
              disabled={savingParent}
              className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5 self-start cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>O'chirish</span>
            </button>
          ) : null}
        </div>

        <form onSubmit={handleSaveParent} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Ota-ona ism va familiyasi
            </label>
            <input
              type="text"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              placeholder="Masalan: o'zingiz kiriting..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="md:col-span-4">
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Ota-ona telefon raqami
            </label>
            <input
              type="text"
              value={parentPhone}
              onChange={(e) => setParentPhone(e.target.value)}
              placeholder="+998 __ ___ __ __"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={savingParent}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{savingParent ? 'Saqlanmoqda...' : 'Saqlash'}</span>
            </button>
          </div>
        </form>

        {parentSavedMsg && (
          <p className="text-xs text-emerald-400 font-semibold mt-3 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{parentSavedMsg}</span>
          </p>
        )}
      </div>
    </div>
  );
};
