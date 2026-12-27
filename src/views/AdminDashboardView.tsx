import React, { useState, useEffect } from 'react';
import { AcademyStats, Announcement, Course } from '../types/campus';
import { getStats, getCourses, getAnnouncements, createAnnouncement } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Users,
  GraduationCap,
  BookOpen,
  Send,
  Sparkles,
  BarChart3,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Layers,
} from 'lucide-react';

interface AdminDashboardViewProps {
  onNavigate: (view: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onNavigate }) => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState<AcademyStats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  // Post announcement state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newBadge, setNewBadge] = useState<'Muhim' | 'Yangi Kurs' | 'Musobaqa' | 'Bayram'>('Muhim');
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    getStats().then(setStats);
    getCourses().then(setCourses);
    getAnnouncements().then(setAnnouncements);
  }, []);

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setIsPosting(true);
    try {
      const created = await createAnnouncement({
        title: newTitle.trim(),
        content: newContent.trim(),
        badge: newBadge,
        author: user?.name || 'Bosh Administrator',
      });
      setAnnouncements((prev) => [created, ...prev]);
      setNewTitle('');
      setNewContent('');
      alert("E'lon barcha o'quvchilarga e'lon qilindi!");
    } catch (e: any) {
      alert(e.message || 'Xatolik yuz berdi');
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold text-[10px] border border-rose-500/40 uppercase">
              Xavfsiz Boshqaruv Markazi
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            <span>Administrator Boshqaruv Paneli</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Campus AI Academy (Oltinko'l filiali) to'liq boshqaruvi va ma'lumotlar bazasi monitoringi
          </p>
        </div>

        {/* Quick buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('students')}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            Talabalar Bazasi
          </button>
          <button
            onClick={() => onNavigate('teachers')}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            O'qituvchilar Tarkibi
          </button>
        </div>
      </div>

      {/* Admin Stats Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block">Jami Talabalar Bazasi</span>
          <span className="text-2xl font-black text-white font-mono mt-1 block">
            {stats?.totalStudents || 0}
          </span>
          <span className="text-[11px] text-indigo-400 mt-1 block">
            EASY: {stats?.easyCount || 0} | MED: {stats?.mediumCount || 0} | HARD: {stats?.hardCount || 0}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block">Pedagogik Tarkib</span>
          <span className="text-2xl font-black text-cyan-300 font-mono mt-1 block">
            {stats?.totalTeachers || 3} ta
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Nurasyit, Ruxshona, Javlonbek</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block">Darslar Fondi</span>
          <span className="text-2xl font-black text-purple-300 font-mono mt-1 block">
            {stats?.totalLessons || 0} ta
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Video va amaliyot bilan</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium block">Bu Oy Yangi Ro'yxatdan O'tganlar</span>
          <span className="text-2xl font-black text-emerald-400 font-mono mt-1 block">
            +{stats?.newRegistrationsThisMonth || 6}
          </span>
          <span className="text-[11px] text-emerald-400 mt-1 block">Faollik: 94%</span>
        </div>
      </div>

      {/* Grid: Course Distribution vs Announcement Poster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Course Popularity & Distribution (6 cols) */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <span>Kurslar Ommabopligi & Talabalar Taqsimoti</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Real-time</span>
          </div>

          <div className="space-y-4">
            {courses.map((c) => {
              const count = stats?.courseDistribution?.[c.title] || 0;
              const total = stats?.totalStudents || 1;
              const percent = Math.round((count / total) * 100);

              return (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <span>{c.icon}</span>
                      <span>{c.title}</span>
                    </span>
                    <span className="font-mono text-indigo-300 font-bold">
                      {count} talaba ({percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full bg-gradient-to-r ${c.gradient} transition-all duration-500`}
                      style={{ width: `${Math.max(8, percent)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Announcement Publisher (6 cols) */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>Yangi E'lon / Yangilik Joylash</span>
              </h3>
              <span className="text-xs text-slate-500">Barcha o'quvchilarga ko'rinadi</span>
            </div>

            <form onSubmit={handlePostAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">E'lon Sarlavhasi *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Masalan: Robofest tanlovi boshlanishi..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">E'lon Turi (Badge)</label>
                <select
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Muhim">Muhim</option>
                  <option value="Yangi Kurs">Yangi Kurs</option>
                  <option value="Musobaqa">Musobaqa</option>
                  <option value="Bayram">Bayram</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">E'lon Matni *</label>
                <textarea
                  rows={4}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Batafsil ma'lumot, sana va shartlar..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isPosting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isPosting ? 'E\'lon qilinmoqda...' : 'E\'lonni Chop Etish'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
