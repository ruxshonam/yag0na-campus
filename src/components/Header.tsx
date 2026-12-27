import React from 'react';
import { Sparkles, Trophy, Flame, User, CheckCircle2, AlertCircle, Volume2, VolumeX } from 'lucide-react';
import { ApiStatus } from '../services/geminiService';
import { StudentProfile } from '../types/academy';

interface HeaderProps {
  apiStatus: ApiStatus | null;
  profile: StudentProfile;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  apiStatus,
  profile,
  soundEnabled,
  onToggleSound,
  onOpenProfile,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 px-4 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/25 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse-subtle" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-base md:text-lg tracking-tight">
                CAMPUS AI
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                ACADEMY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              5 Ta Shaxsiy Professional AI Ustoz Platformasi
            </p>
          </div>
        </div>

        {/* Right side stats & settings */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* API Connection Indicator */}
          <div
            className={`hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
              apiStatus?.hasApiKey
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            {apiStatus?.hasApiKey ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>AI Ulanish: Faol (Gemini 3.8)</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>AI Ulanish: Tekshirilmoqda</span>
              </>
            )}
          </div>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className={`p-2 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300 shadow-sm'
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
            title={soundEnabled ? "Ovozli o'qish yoqilgan" : "Ovozli o'qish o'chirilgan"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden lg:inline text-[11px]">{soundEnabled ? "Ovoz: Yoqiq" : "Ovoz: O'chiq"}</span>
          </button>

          {/* XP & Streak */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-amber-300 font-mono">{profile.xp} XP</span>
          </div>

          {/* Profile Trigger */}
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors"
          >
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
              {profile.name[0]?.toUpperCase() || 'M'}
            </div>
            <span className="text-xs font-medium hidden sm:inline">{profile.name}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
