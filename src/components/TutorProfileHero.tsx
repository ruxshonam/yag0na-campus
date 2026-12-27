import React from 'react';
import { Tutor } from '../types/academy';
import {
  MessageSquare,
  BookOpen,
  Code2,
  HelpCircle,
  FileCheck,
  Calendar,
  Volume2,
  Sparkles,
  Zap,
} from 'lucide-react';

export type ActiveTab = 'chat' | 'curriculum' | 'lab' | 'quiz' | 'homework' | 'plan';

interface TutorProfileHeroProps {
  tutor: Tutor;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isSpeaking: boolean;
  onStartLesson: () => void;
}

export const TutorProfileHero: React.FC<TutorProfileHeroProps> = ({
  tutor,
  activeTab,
  onTabChange,
  isSpeaking,
  onStartLesson,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl transition-all">
      {/* Background ambient glow matching tutor's theme */}
      <div
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500"
        style={{ backgroundColor: tutor.theme.glowColor }}
      />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
        {/* Left: Avatar & Identity */}
        <div className="flex items-center gap-4 sm:gap-5">
          {/* Avatar with Animated Voice Wave Ring */}
          <div className="relative shrink-0">
            <div
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-1 bg-gradient-to-tr ${tutor.theme.gradient} transition-all duration-300 shadow-xl ${
                isSpeaking ? 'ring-4 ring-cyan-400 ring-offset-4 ring-offset-slate-950 scale-105' : ''
              }`}
            >
              <div className="w-full h-full rounded-[14px] bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
                <span className="text-3xl sm:text-4xl filter drop-shadow">{tutor.emoji}</span>
                {/* Speaking indicator overlay */}
                {isSpeaking && (
                  <div className="absolute inset-0 bg-indigo-950/70 backdrop-blur-xs flex items-center justify-center gap-1">
                    <span className="w-1 bg-cyan-400 h-4 voice-bar rounded-full" />
                    <span className="w-1 bg-cyan-400 h-6 voice-bar rounded-full animation-delay-200" />
                    <span className="w-1 bg-cyan-400 h-3 voice-bar rounded-full animation-delay-400" />
                  </div>
                )}
              </div>
            </div>

            {/* Online Live Badge */}
            <div className="absolute -bottom-1 -right-1 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800 flex items-center gap-1.5 shadow-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-300">AI Live</span>
            </div>
          </div>

          {/* Info */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                {tutor.badge}
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">•</span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                CAMPUS ACADEMY MENTOR
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              {tutor.name}
              {isSpeaking && (
                <span className="text-xs font-normal text-cyan-300 flex items-center gap-1 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/30">
                  <Volume2 className="w-3 h-3 animate-pulse" />
                  Gapirmoqda...
                </span>
              )}
            </h1>

            <p className="text-xs sm:text-sm font-semibold text-slate-300 mt-0.5">
              {tutor.roleTitle}
            </p>

            <p className="text-xs text-slate-400 mt-1 max-w-xl line-clamp-2 leading-relaxed">
              {tutor.bio}
            </p>
          </div>
        </div>

        {/* Right: Quick Action Button */}
        <div className="flex flex-row md:flex-col items-center md:items-end gap-2 w-full md:w-auto shrink-0">
          <button
            onClick={onStartLesson}
            className={`w-full md:w-auto px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer bg-gradient-to-r ${tutor.theme.gradient} text-slate-950 hover:brightness-110`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Darsni Boshlash</span>
          </button>
          <span className="text-[11px] text-slate-500 hidden md:block">
            {tutor.lessons.length} ta amaliy modul tayyor
          </span>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-1.5 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto max-w-full pb-1">
        <button
          onClick={() => onTabChange('chat')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'chat'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Jonli Suhbat (AI Chat)</span>
        </button>

        <button
          onClick={() => onTabChange('curriculum')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'curriculum'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Darslar & Mavzular ({tutor.lessons.length})</span>
        </button>

        <button
          onClick={() => onTabChange('lab')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'lab'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Interaktiv Laboratoriya</span>
        </button>

        <button
          onClick={() => onTabChange('quiz')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'quiz'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Test & Imtihon</span>
        </button>

        <button
          onClick={() => onTabChange('homework')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'homework'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>Uy Vazifalari</span>
        </button>

        <button
          onClick={() => onTabChange('plan')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'plan'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Shaxsiy O'quv Rejasi</span>
        </button>
      </div>
    </div>
  );
};
