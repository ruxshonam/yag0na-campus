import React, { useState } from 'react';
import { StudentProfile, StudentLevel } from '../types/academy';
import { ApiStatus } from '../services/geminiService';
import { X, User, Trophy, ShieldCheck, CheckCircle2, Zap, Settings, Sparkles } from 'lucide-react';

interface StudentProfileModalProps {
  profile: StudentProfile;
  apiStatus: ApiStatus | null;
  onSave: (updated: StudentProfile) => void;
  onClose: () => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  profile,
  apiStatus,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(profile.name);
  const [level, setLevel] = useState<StudentLevel>(profile.level);

  const handleSave = () => {
    onSave({
      ...profile,
      name: name.trim() || 'O\'quvchi',
      level,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">O'quvchi Profili va Sozlamalar</h3>
            <p className="text-xs text-slate-400">Shaxsiy ma'lumotlar va AI moslashuvi</p>
          </div>
        </div>

        {/* Name input */}
        <div className="space-y-4 mb-5">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">
              Ismingiz (Ustozlar sizga shu ism bilan murojaat qiladi):
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              placeholder="Ismingizni kiriting..."
            />
          </div>

          {/* Level selector */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">
              Bilim Darajangiz:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'boshlangich', label: 'Boshlang\'ich', desc: 'Noldan o\'rganuvchi' },
                { id: 'orta', label: 'O\'rta', desc: 'Asoslarni bilaman' },
                { id: 'ilgor', label: 'Ilg\'or', desc: 'Amaliyotchi' },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setLevel(lvl.id as StudentLevel)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    level === lvl.id
                      ? 'bg-indigo-600 border-indigo-500 text-white font-bold shadow-md shadow-indigo-600/30'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-xs">{lvl.label}</div>
                  <div className="text-[10px] opacity-75 mt-0.5">{lvl.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats summary */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 mb-5 flex justify-around text-center">
          <div>
            <span className="text-[11px] text-slate-400">Jami Ball (XP):</span>
            <div className="text-base font-bold text-amber-400 font-mono mt-0.5">{profile.xp} XP</div>
          </div>
          <div className="w-px bg-slate-800" />
          <div>
            <span className="text-[11px] text-slate-400">Tugatilgan darslar:</span>
            <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">
              {profile.completedLessons.length} ta
            </div>
          </div>
        </div>

        {/* AI System Status */}
        <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20 mb-5 text-xs text-slate-300 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-indigo-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              AI Model:
            </span>
            <span className="font-mono text-emerald-400">gemini-3.8-flash</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Ovoz Sintezi (TTS):</span>
            <span className="text-indigo-300">gemini-3.8-flash-lite-tts</span>
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
        >
          Saqlash va Davom Etish
        </button>
      </div>
    </div>
  );
};
