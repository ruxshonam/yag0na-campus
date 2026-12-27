import React from 'react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Bot,
  Award,
  UserCheck,
  ShieldAlert,
  MapPin,
  Sparkles,
  Phone,
  Box,
  Trophy,
  Film,
  CalendarDays,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isOpen: boolean;
  onClose: () => void;
  studentsCount: number;
  teachersCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isOpen,
  onClose,
  studentsCount,
  teachersCount,
}) => {
  const { t } = useThemeLanguage();
  const { isAdmin } = useAuth();

  const navItems = [
    {
      id: 'dashboard',
      label: t.nav.dashboard,
      icon: <LayoutDashboard className="w-4 h-4" />,
      badge: null,
    },
    {
      id: 'students',
      label: t.nav.students,
      icon: <Users className="w-4 h-4" />,
      badge: studentsCount.toString(),
    },
    {
      id: 'groups',
      label: t.nav.groups,
      icon: <CalendarDays className="w-4 h-4 text-emerald-400" />,
      badge: '9',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    {
      id: 'teachers',
      label: t.nav.teachers,
      icon: <GraduationCap className="w-4 h-4" />,
      badge: teachersCount.toString(),
    },
    {
      id: 'courses',
      label: t.nav.courses,
      icon: <BookOpen className="w-4 h-4" />,
      badge: '5',
    },
    {
      id: 'campus3d',
      label: t.nav.campus3d,
      icon: <Box className="w-4 h-4 text-cyan-400" />,
      badge: '3D',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    },
    {
      id: 'location',
      label: t.nav.location,
      icon: <MapPin className="w-4 h-4 text-rose-400" />,
      badge: 'MAP',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    },
    {
      id: 'ranking',
      label: t.nav.ranking,
      icon: <Trophy className="w-4 h-4 text-amber-400" />,
      badge: 'TOP',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    },
    {
      id: 'tekinFlow',
      label: t.nav.tekinFlow,
      icon: <Film className="w-4 h-4 text-emerald-400" />,
      badge: 'TEKIN',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    {
      id: 'aiTeachers',
      label: t.nav.aiTeachers,
      icon: <Bot className="w-4 h-4 text-cyan-400" />,
      badge: 'AI LIVE',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    },
    {
      id: 'exams',
      label: t.nav.exams,
      icon: <Award className="w-4 h-4 text-amber-400" />,
      badge: null,
    },
    {
      id: 'profile',
      label: t.nav.profile,
      icon: <UserCheck className="w-4 h-4" />,
      badge: null,
    },
    {
      id: 'admin',
      label: t.nav.admin,
      icon: <ShieldAlert className="w-4 h-4 text-rose-400" />,
      badge: 'Admin',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-[74px] left-0 h-screen lg:h-[calc(100vh-74px)] w-64 bg-slate-950/95 border-r border-slate-800/80 p-4 flex flex-col justify-between z-40 transition-transform duration-200 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Mobile Header in sidebar */}
          <div className="lg:hidden flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              CA
            </div>
            <div>
              <div className="font-extrabold text-white text-sm">CAMPUS AI ACADEMY</div>
              <div className="text-[10px] text-slate-400">Oltinko'l filiali</div>
            </div>
          </div>

          <div className="text-[10px] uppercase font-bold text-slate-500 px-3 mb-2 tracking-wider">
            Akademiya Menyusi
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/25'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
                        item.badgeColor
                          ? item.badgeColor
                          : isActive
                          ? 'bg-white/20 text-white border-white/30'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Academy Branch Card */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/20 text-xs">
            <div className="flex items-center gap-1.5 text-indigo-300 font-bold mb-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>Oltinko'l Tumani Filiali</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Andijon viloyati, Oltinko'l tumani, Bo'ston QFY, Zamonaviy IT Kompleks.
            </p>
            <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1 text-[10px] text-slate-400">
              <div className="flex items-center justify-between font-mono tabular-nums text-slate-300">
                <a href="tel:+998930382524" className="hover:text-cyan-300">+998 93 038 25 24</a>
              </div>
              <div className="flex items-center justify-between font-mono tabular-nums text-slate-300">
                <a href="tel:+998932633456" className="hover:text-cyan-300">+998 93 263 34 56</a>
              </div>
              <div className="pt-1 flex items-center justify-between">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Ochiq: 08:00 - 20:00
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
