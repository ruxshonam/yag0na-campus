import React from 'react';
import { TUTORS_DATA } from '../data/tutorsData';
import { TutorId } from '../types/academy';
import { Bot, Brain, Palette, Terminal, Monitor, CheckCircle2 } from 'lucide-react';

interface TutorSelectorProps {
  activeTutorId: TutorId;
  onSelectTutor: (id: TutorId) => void;
}

const ICONS: Record<TutorId, React.ReactNode> = {
  robotics: <Bot className="w-5 h-5 text-cyan-400" />,
  ai: <Brain className="w-5 h-5 text-purple-400" />,
  design: <Palette className="w-5 h-5 text-amber-400" />,
  python: <Terminal className="w-5 h-5 text-emerald-400" />,
  computer: <Monitor className="w-5 h-5 text-blue-400" />,
};

export const TutorSelector: React.FC<TutorSelectorProps> = ({ activeTutorId, onSelectTutor }) => {
  const tutors = Object.values(TUTORS_DATA);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          5 Ta Shaxsiy AI Ustozingizni Tanlang:
        </h2>
        <span className="text-[11px] text-slate-500 hidden sm:inline">
          Har bir yo'nalish o'zining mustaqil ustozi bilan
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {tutors.map((t) => {
          const isActive = t.id === activeTutorId;
          return (
            <button
              key={t.id}
              onClick={() => onSelectTutor(t.id)}
              className={`relative text-left p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 group flex flex-col justify-between overflow-hidden cursor-pointer ${
                isActive
                  ? `bg-slate-900 border-indigo-500/80 shadow-lg shadow-indigo-500/15 ring-2 ring-indigo-500/30 scale-[1.02]`
                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/50'
              }`}
            >
              {/* Subtle top gradient accent */}
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${t.theme.gradient} transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-40 group-hover:opacity-80'
                }`}
              />

              <div>
                {/* Icon & Emoji & Online indicator */}
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-transform group-hover:scale-110 ${
                      isActive ? 'bg-slate-800 shadow-inner' : 'bg-slate-900'
                    }`}
                  >
                    <span>{t.emoji}</span>
                  </div>

                  <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-800/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Jonli
                  </span>
                </div>

                {/* Tutor Name & Role */}
                <h4 className="font-bold text-white text-xs sm:text-sm line-clamp-1 group-hover:text-indigo-300 transition-colors">
                  {t.name}
                </h4>
                <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{t.roleTitle.split('&')[0]}</p>
              </div>

              {/* Bottom Specialty Tag */}
              <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
                <span className="text-slate-400 font-medium truncate max-w-[85%]">
                  {t.specialty.split(',')[0]}
                </span>
                {isActive && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
