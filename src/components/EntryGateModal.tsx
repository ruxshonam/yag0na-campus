import React, { useState } from 'react';
import {
  KnowledgeLevel,
  VisitorGender,
  VisitorProfile,
  VisitorRole,
} from '../types/campus';
import {
  GraduationCap,
  Users,
  ArrowRight,
  MapPin,
  X,
  UserCheck,
  Sparkles,
} from 'lucide-react';

interface EntryGateModalProps {
  isOpen: boolean;
  initialProfile?: VisitorProfile | null;
  canClose?: boolean;
  onClose?: () => void;
  onComplete: (profile: VisitorProfile) => void;
}

const LEVEL_OPTIONS: Array<{
  id: KnowledgeLevel;
  title: string;
  desc: string;
}> = [
  { id: 'EASY', title: "Boshlang'ich", desc: 'Noldan o‘rganaman' },
  { id: 'MEDIUM', title: "O'rta", desc: 'Asosiy bilimim bor' },
  { id: 'HARD', title: "Ilg'or", desc: 'Loyihalar qilaman' },
];

export const EntryGateModal: React.FC<EntryGateModalProps> = ({
  isOpen,
  initialProfile,
  canClose = false,
  onClose,
  onComplete,
}) => {
  const [firstName, setFirstName] = useState(initialProfile?.firstName || '');
  const [lastName, setLastName] = useState(initialProfile?.lastName || '');
  const [role, setRole] = useState<VisitorRole>(initialProfile?.role || 'student');
  const [level, setLevel] = useState<KnowledgeLevel>(initialProfile?.level || 'EASY');
  const [gender, setGender] = useState<VisitorGender>(initialProfile?.gender || 'male');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();

    if (!cleanFirst || !cleanLast) {
      setError("Iltimos, ismingiz va familiyangizni to'liq kiriting.");
      return;
    }

    setError('');
    onComplete({
      firstName: cleanFirst,
      lastName: cleanLast,
      role,
      level,
      gender,
      enteredAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
    >
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Top clean header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-950/50">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium mb-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Andijon viloyati · Oltinko‘l tumani</span>
            </div>
            <h2
              id="entry-modal-title"
              className="text-xl sm:text-2xl font-bold text-white tracking-tight"
            >
              Campus AI Academy ga xush kelibsiz
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Davom etish uchun ma’lumotlaringizni kiriting.
            </p>
          </div>
          {canClose && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* 1. Name & Surname */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="visitor-first-name"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Ismingiz
              </label>
              <input
                id="visitor-first-name"
                type="text"
                autoFocus
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Masalan: Isroyil"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
              />
            </div>

            <div>
              <label
                htmlFor="visitor-last-name"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Familiyangiz
              </label>
              <input
                id="visitor-last-name"
                type="text"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Masalan: Egamberdiyev"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
              />
            </div>
          </div>

          {/* 2. Role: Student or Teacher */}
          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Kimsiz?
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  role === 'student'
                    ? 'bg-cyan-500/12 border-cyan-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    role === 'student'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-slate-900 text-slate-500'
                  }`}
                >
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-tight">O‘quvchi</div>
                  <div className="text-[11px] opacity-75 truncate">Dars va testlar</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('teacher')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  role === 'teacher'
                    ? 'bg-indigo-500/15 border-indigo-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    role === 'teacher'
                      ? 'bg-indigo-500/20 text-indigo-300'
                      : 'bg-slate-900 text-slate-500'
                  }`}
                >
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-tight">O‘qituvchi</div>
                  <div className="text-[11px] opacity-75 truncate">Ustoz sifatida</div>
                </div>
              </button>
            </div>
          </div>

          {/* 3. Level */}
          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Bilim darajangiz
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {LEVEL_OPTIONS.map((opt) => {
                const active = level === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLevel(opt.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-800 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold whitespace-nowrap">
                      {opt.title}
                    </div>
                    <div className="text-[10px] sm:text-[11px] opacity-75 mt-0.5 leading-snug">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Gender */}
          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Jinsingiz
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  gender === 'male'
                    ? 'bg-sky-500/15 border-sky-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>Erkak</span>
              </button>

              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  gender === 'female'
                    ? 'bg-rose-500/15 border-rose-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Ayol</span>
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-400" role="alert">
              {error}
            </p>
          )}

          {/* Submit */}
          <div className="pt-1 flex items-center justify-between gap-4 border-t border-slate-800">
            <span className="text-[11px] text-slate-500">
              <span className="text-amber-300 font-medium">Egamberdiyev Isroyil</span> · Campus AI Academy o‘quvchisi
            </span>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Platformaga kirish</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
