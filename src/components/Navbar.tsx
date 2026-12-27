import React, { useState } from 'react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Search,
  Bell,
  Sun,
  Moon,
  Globe,
  User,
  LogOut,
  ShieldAlert,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import { Language, VisitorProfile } from '../types/campus';

interface NavbarProps {
  onOpenAuth: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  onNavigate: (view: string) => void;
  currentView: string;
  visitorProfile?: VisitorProfile | null;
  onEditVisitorProfile?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onToggleSidebar,
  isSidebarOpen,
  onNavigate,
  currentView,
  visitorProfile,
  onEditVisitorProfile,
}) => {
  const { language, setLanguage, theme, toggleTheme, t } = useThemeLanguage();
  const { user, isAuthenticated, isAdmin, logout, activeStudent } = useAuth();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'uz', label: "O'zbekcha", flag: '🇺🇿' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 dark:bg-slate-950/90 light:bg-white/90 backdrop-blur-xl border-b border-slate-800 dark:border-slate-800 light:border-slate-200 transition-colors">
      {/* Top micro-bar with district location and slogan */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-950 to-purple-950 border-b border-slate-800/60 px-4 py-1 text-[11px] flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-300">
          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="font-semibold">{t.locationSubtitle}</span>
          <span className="hidden sm:inline text-slate-500">•</span>
          <span className="hidden sm:inline text-amber-300 font-medium italic">"{t.slogan}"</span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span className="hidden md:inline font-mono tabular-nums">
            <a href="tel:+998930382524" className="hover:text-cyan-300 transition-colors">93 038 25 24</a>
            <span className="mx-1.5 text-slate-600">·</span>
            <a href="tel:+998932633456" className="hover:text-cyan-300 transition-colors">93 263 34 56</a>
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-emerald-400 font-medium">Platforma Faol</span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="px-4 lg:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Left: Mobile hamburger & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-indigo-500/25 flex items-center justify-center transition-transform group-hover:scale-105">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-300 animate-pulse-subtle" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-white text-base md:text-lg tracking-tight">
                  CAMPUS AI
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  ACADEMY
                </span>
              </div>
              <p className="text-[10px] text-slate-400 -mt-0.5 font-medium hidden sm:block">
                Oltinko'l IT Education
              </p>
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-800 transition-colors"
            >
              <span>{languages.find((l) => l.code === language)?.flag}</span>
              <span className="uppercase text-[11px] font-bold">{language}</span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-36 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1 z-50">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLanguage(l.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-slate-800 transition-colors ${
                      language === l.code ? 'text-indigo-400 font-bold bg-indigo-950/30' : 'text-slate-300'
                    }`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Mavzuni almashtirish"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors relative"
              title="Bildirishnomalar"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                  <span className="text-xs font-bold text-white">Bildirishnomalar</span>
                  <span className="text-[10px] text-indigo-400 font-medium">3 ta yangi</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <p className="font-semibold text-indigo-300">🎉 Yangi bahorgi qabul ochiq!</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Oltinko'l tumanidagi barcha maktab o'quvchilari uchun grantlar ajratildi.</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <p className="font-semibold text-emerald-300">🤖 5 ta AI Ustoz tizimi faol</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Istalgan fandan 24/7 rejimda savollaringizga javob oling.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Visitor Profile Chip (entered at start) */}
          {visitorProfile && onEditVisitorProfile && (
            <button
              type="button"
              onClick={onEditVisitorProfile}
              title="Profilni tahrirlash"
              className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 transition-colors cursor-pointer text-left"
            >
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center text-[11px] font-bold text-slate-950 shrink-0">
                {visitorProfile.firstName[0]?.toUpperCase() || 'U'}
              </div>
              <div className="leading-tight">
                <div className="text-[11px] font-bold text-white whitespace-nowrap max-w-[140px] truncate">
                  {visitorProfile.firstName} {visitorProfile.lastName}
                </div>
                <div className="text-[10px] text-slate-400 whitespace-nowrap">
                  {visitorProfile.role === 'teacher' ? 'O‘qituvchi' : 'O‘quvchi'} ·{' '}
                  {visitorProfile.level === 'EASY'
                    ? 'Boshlang‘ich'
                    : visitorProfile.level === 'MEDIUM'
                    ? 'O‘rta'
                    : 'Ilg‘or'}{' '}
                  · {visitorProfile.gender === 'male' ? 'Erkak' : 'Ayol'}
                </div>
              </div>
            </button>
          )}

          {/* User Profile / Auth State */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <div
                onClick={() => onNavigate(isAdmin ? 'admin' : 'profile')}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 cursor-pointer transition-all"
              >
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-400 to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                  {user.name[0]?.toUpperCase() || 'U'}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-bold text-white line-clamp-1">{user.name}</div>
                  <div className="text-[10px] text-indigo-400 font-semibold uppercase">
                    {user.role === 'admin' ? 'Administrator' : 'Talaba'}
                  </div>
                </div>
              </div>

              <button
                onClick={logout}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 transition-colors"
                title="Tizimdan chiqish"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 transition-all"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t.common.login}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
