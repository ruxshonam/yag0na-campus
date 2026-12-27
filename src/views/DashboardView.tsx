import React, { useState, useEffect } from 'react';
import { Course, Student, Teacher, Announcement, AcademyStats } from '../types/campus';
import {
  getStats,
  getCourses,
  getAnnouncements,
  getStudents,
  getTeachers,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import {
  Users,
  GraduationCap,
  BookOpen,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Bot,
  Zap,
  Box,
  Trophy,
  Film,
  CalendarDays,
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (view: string) => void;
  onGoToAITeacher: (slug: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onGoToAITeacher }) => {
  const { t } = useThemeLanguage();
  const { activeStudent, isAdmin } = useAuth();

  const [stats, setStats] = useState<AcademyStats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);

  useEffect(() => {
    getStats().then(setStats);
    getCourses().then(setCourses);
    getAnnouncements().then(setAnnouncements);
    getStudents().then((stds) => setRecentStudents(stds.slice(0, 5)));
  }, []);

  return (
    <div className="space-y-6">
      {/* University Hero Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 border border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/30 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Andijon Viloyati • Oltinko'l Tumani
            </span>
            <span className="text-xs text-amber-300 font-semibold bg-amber-500/15 px-3 py-1 rounded-full border border-amber-500/30">
              ⚡ {t.slogan}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-2">
            CAMPUS AI ACADEMY
          </h1>
          <p className="text-sm sm:text-base text-indigo-200/90 font-medium mt-1">
            {t.locationSubtitle}
          </p>

          <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
            Zamonaviy axborot texnologiyalari, robototexnika, sun'iy intellekt va dasturlashni xalqaro standartda o'rgatuvchi yetakchi innovatsion akademiya. 5 ta mustaqil AI ustoz hamda soha mutaxassislari bilan amaliyot qiling!
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              onClick={() => onNavigate('courses')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer active:scale-95"
            >
              <BookOpen className="w-4 h-4" />
              <span>Darslarni Boshlash</span>
            </button>

            <button
              onClick={() => onNavigate('aiTeachers')}
              className="px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Bot className="w-4 h-4 text-cyan-400" />
              <span>5 Ta Shaxsiy AI Ustoz</span>
            </button>

            <button
              onClick={() => onNavigate('campus3d')}
              className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Box className="w-4 h-4 text-cyan-400" />
              <span>3D Akademiya</span>
            </button>

            <button
              onClick={() => onNavigate('groups')}
              className="px-4 py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <CalendarDays className="w-4 h-4 text-emerald-300" />
              <span>Guruhlar (Du/Se)</span>
            </button>

            <button
              onClick={() => onNavigate('location')}
              className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-rose-400" />
              <span>Xarita (Oltinko‘l)</span>
            </button>

            <button
              onClick={() => onNavigate('ranking')}
              className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Reyting</span>
            </button>

            <button
              onClick={() => onNavigate('tekinFlow')}
              className="px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Film className="w-4 h-4 text-emerald-400" />
              <span>Tekin Flow AI</span>
            </button>

            <button
              onClick={() => onNavigate('exams')}
              className="px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-amber-300 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Imtihon & Sertifikat</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Ro'yxatdan O'tgan Talabalar</span>
            <span className="text-2xl font-black text-white font-mono mt-0.5 block">
              {stats?.totalStudents || 0}
            </span>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              {stats?.totalStudents ? 'Faol ro‘yxat' : "Ro'yxat bo'sh"}
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Malakali O'qituvchilar</span>
            <span className="text-2xl font-black text-cyan-300 font-mono mt-0.5 block">
              {stats?.totalTeachers || 3}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">Xalqaro sertifikatlangan</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">IT Ta'lim Kurslari</span>
            <span className="text-2xl font-black text-purple-300 font-mono mt-0.5 block">
              {stats?.totalCourses || 5}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 block">Amaliy laboratoriya bilan</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Faol O'quvchilar</span>
            <span className="text-2xl font-black text-emerald-400 font-mono mt-0.5 block">
              {stats?.activeStudents || 0}
            </span>
            <span className="text-[10px] text-emerald-400 mt-1 block">Kundalik darslarda</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 5 AI Mentors Banner Preview */}
      <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Bot className="w-5 h-5 text-cyan-400" />
              <span>Akademiya Jamoasi (3 mutaxassis) & AI Ustozlar</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Live Speech
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Nurasyit, Ruxshona va Javlonbek — hamda 5 ta shaxsiy virtual AI ustoz bilan jonli darslar
            </p>
          </div>

          <button
            onClick={() => onNavigate('aiTeachers')}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            <span>Barchasini ko'rish</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => onNavigate('teachers')}
            className="p-4 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 text-left transition-all hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-2xl">🤖</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Ustoz
              </span>
            </div>
            <h4 className="font-black text-white text-sm">Nurasyit</h4>
            <p className="text-xs text-cyan-300 font-semibold mt-0.5">
              Robototexnika & Grafik Dizayn
            </p>
          </button>

          <button
            onClick={() => onNavigate('teachers')}
            className="p-4 rounded-2xl border border-purple-500/30 bg-purple-950/20 text-left transition-all hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-2xl">💻</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Ustoz
              </span>
            </div>
            <h4 className="font-black text-white text-sm">Ruxshona</h4>
            <p className="text-xs text-purple-300 font-semibold mt-0.5">
              Canva & Veb Dasturlash
            </p>
          </button>

          <button
            onClick={() => onNavigate('teachers')}
            className="p-4 rounded-2xl border border-amber-500/30 bg-amber-950/20 text-left transition-all hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-2xl">🤝</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Qabul qiluvchi
              </span>
            </div>
            <h4 className="font-black text-white text-sm">Javlonbek</h4>
            <p className="text-xs text-amber-300 font-semibold mt-0.5">
              Qabul bo'limi & Maslahat
            </p>
          </button>
        </div>
      </div>

      {/* Grid: Announcements vs Recent Students */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Announcements (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Akademiya E'lonlari va Yangiliklar</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Oltinko'l filiali</span>
          </div>

          <div className="space-y-3">
            {announcements.map((anc) => (
              <div
                key={anc.id}
                className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {anc.badge}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">{anc.date}</span>
                </div>
                <h4 className="font-bold text-white text-xs sm:text-sm">{anc.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{anc.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Enrolled Students Quick View (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Yangi Qo'shilgan Talabalar</span>
              </h3>
              <button
                onClick={() => onNavigate('students')}
                className="text-xs text-indigo-400 hover:underline"
              >
                Barchasi ➔
              </button>
            </div>

            <div className="space-y-2.5">
              {recentStudents.length > 0 ? (
                recentStudents.map((s) => (
                  <div
                    key={s.id}
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={s.photo}
                        alt={s.firstName}
                        className="w-8 h-8 rounded-lg object-cover border border-slate-700"
                      />
                      <div>
                        <div className="font-bold text-white">
                          {s.firstName} {s.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400 line-clamp-1">
                          {s.selectedCourse.split(' ')[0]} • {s.level}
                        </div>
                      </div>
                    </div>

                    <span className="font-mono text-amber-400 font-bold text-[11px]">
                      {s.points} XP
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-6 rounded-2xl bg-slate-950 border border-dashed border-slate-700 text-center space-y-2">
                  <p className="text-xs font-bold text-slate-300">
                    Hali o&apos;quvchi qo&apos;shilmagan
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Birinchi o&apos;quvchini ro&apos;yxatga oling — u 3D Akademiya va Reytingda darhol ko&apos;rinadi.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 mt-4">
            <button
              onClick={() => onNavigate('students')}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Talabalar Boshqaruviga O'tish</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
