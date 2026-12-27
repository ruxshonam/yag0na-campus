import React, { useState } from 'react';
import { Sparkles, Brain, Wand2, ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

interface AIPromptStudioProps {
  onAskTutor: (prompt: string) => void;
}

export const AIPromptStudio: React.FC<AIPromptStudioProps> = ({ onAskTutor }) => {
  const [role, setRole] = useState('Senior AI Muhandisi va Texnik Muallif');
  const [task, setTask] = useState('O\'zbekiston bozorida startaplar uchun sun\'iy intellektdan samarali foydalanish bo\'yicha 5 ta amaliy yo\'nalishni yozing');
  const [context, setContext] = useState('Auditoriya: IT sohasiga yangi kirib kelayotgan yosh tadbirkorlar va dasturchilar');
  const [format, setFormat] = useState('Har bir yo\'nalish uchun: Nomi, Qaysi AI asbobi kerakligi, 1 ta amaliy keys va foydasi jadvalda bo\'lsin');
  const [constraints, setConstraints] = useState('Ortiqcha ilmiy atamalardan qoching, faqat bugun amalda ishlayotgan real instrumentlarni keltiring');

  // Calculate Prompt Strength Score (0 to 100)
  const calculateScore = () => {
    let score = 20;
    if (role.trim().length > 10) score += 20;
    if (task.trim().length > 25) score += 20;
    if (context.trim().length > 15) score += 15;
    if (format.trim().length > 15) score += 15;
    if (constraints.trim().length > 10) score += 10;
    return Math.min(100, score);
  };

  const strengthScore = calculateScore();

  const fullConstructedPrompt = `ROL: ${role}
KONTEKST: ${context}
VAZIFA: ${task}
FORMAT: ${format}
CHEKLOVLAR: ${constraints}`;

  const loadPreset = (type: 'image' | 'business' | 'tutor') => {
    if (type === 'image') {
      setRole('Professional 3D Artist and Concept Designer');
      setTask('Create a hyper-realistic futuristic library in Tashkent 2050');
      setContext('Architectural visualization with traditional oriental patterns blended with cybernetic holograms');
      setFormat('Single paragraph prompt optimized for Midjourney v6 and Imagen 3');
      setConstraints('Include camera lens (85mm), lighting (volumetric golden hour + cyan neon), 8K resolution, octane render');
    } else if (type === 'business') {
      setRole('15 yillik tajribaga ega B2B Marketing Strategisti');
      setTask('Mahalliy dasturiy mahsulot (SaaS) uchun 3 oylik mijozlarni jalb qilish (Lead Gen) rejasini tuzing');
      setContext('Budjet cheklangan ($500/oy), maqsad 100 ta pullik mijozni jalb qilish');
      setFormat('3 oylik bosqichli jadval (Oy, Kanal, Amal, Kutilayotgan KPI)');
      setConstraints('Qimmat TV yoki billboard reklamalarini kiritmang, faqat raqamli marketing va cold outreach');
    } else {
      setRole('Sabrli va do\'stona Shaxsiy Python Repetitori');
      setTask('12 yoshli o\'quvchiga dasturlashdagi sikllar (Loops) tushunchasini hayotiy misol bilan o\'rgating');
      setContext('O\'quvchi hech qachon kod yozmagan, lekin video o\'yinlarni juda yaxshi ko\'radi');
      setFormat('Qiziqarli hikoya + Minecraft o\'yini orqali o\'xshatish + 1 ta oson savol');
      setConstraints('Hech qanday murakkab matematik atamalar ishlatmang');
    }
  };

  return (
    <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-4 md:p-6 shadow-xl shadow-purple-950/20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base md:text-lg flex items-center gap-2">
              Professional Prompt Studio (RTFC Laboratoriyasi)
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-normal border border-purple-500/30">
                AI Engineering
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Rol, Vazifa, Format va Cheklovlar formulasiga asoslangan mukammal prompt yaratish
            </p>
          </div>
        </div>

        {/* Presets */}
        <div className="flex gap-1.5">
          <button
            onClick={() => loadPreset('business')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
          >
            📊 Biznes
          </button>
          <button
            onClick={() => loadPreset('image')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
          >
            🎨 Rasm AI
          </button>
          <button
            onClick={() => loadPreset('tutor')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
          >
            🧑‍🏫 Repetitor
          </button>
        </div>
      </div>

      {/* Main Grid: Inputs vs Real-time Score */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
        {/* Left Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div>
            <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 mb-1">
              <span className="w-4 h-4 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-[10px] font-bold">1</span>
              ROL (AI kim bo'lib javob berishi kerak?):
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="Masalan: Senior AI dasturchi..."
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 mb-1">
              <span className="w-4 h-4 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-[10px] font-bold">2</span>
              VAZIFA (Aniq qanday ish bajarilishi kerak?):
            </label>
            <textarea
              rows={2}
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors resize-none"
              placeholder="Vazifani aniq va detallar bilan yozing..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 mb-1">
                <span className="w-4 h-4 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-[10px] font-bold">3</span>
                KONTEKST:
              </label>
              <input
                type="text"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="Auditoriya yoki fon..."
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 mb-1">
                <span className="w-4 h-4 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-[10px] font-bold">4</span>
                FORMAT:
              </label>
              <input
                type="text"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="Jadval, ro'yxat, kod..."
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 mb-1">
              <span className="w-4 h-4 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-[10px] font-bold">5</span>
              CHEKLOVLAR (Nimalar QILINMASLIGI kerak?):
            </label>
            <input
              type="text"
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="Qanday so'zlar yoki uslublar taqiqlanadi..."
            />
          </div>
        </div>

        {/* Right Output & Score (5 cols) */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            {/* Strength Meter */}
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 mb-4">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Prompt Quvvati (Aniqlik darajasi):
                </span>
                <span
                  className={`font-mono font-bold ${
                    strengthScore >= 80 ? 'text-emerald-400' : strengthScore >= 50 ? 'text-amber-400' : 'text-rose-400'
                  }`}
                >
                  {strengthScore}%
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    strengthScore >= 80 ? 'bg-emerald-400' : strengthScore >= 50 ? 'bg-amber-400' : 'bg-rose-400'
                  }`}
                  style={{ width: `${strengthScore}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                {strengthScore >= 85
                  ? 'Ajoyib! Prompt har tomonlama puxta tuzilgan va kutilgan natijani beradi.'
                  : 'Yaxshi, lekin format va cheklovlarni aniqroq yozsangiz natija yanada kuchli bo\'ladi.'}
              </p>
            </div>

            {/* Prompt Preview */}
            <div className="text-xs font-semibold text-slate-400 mb-1 flex items-center justify-between">
              <span>Shakllangan Yakuniy Prompt:</span>
              <button
                onClick={() => navigator.clipboard.writeText(fullConstructedPrompt)}
                className="text-[11px] text-purple-400 hover:text-purple-300"
              >
                Nusxalash
              </button>
            </div>
            <pre className="p-3 bg-slate-900/90 border border-slate-800 rounded-lg text-purple-200 text-xs font-mono whitespace-pre-wrap max-h-[160px] overflow-y-auto leading-relaxed">
              {fullConstructedPrompt}
            </pre>
          </div>

          {/* Action buttons */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col gap-2">
            <button
              onClick={() =>
                onAskTutor(
                  `Ustoz Malika, quyidagi promptimni tahlil qiling va uni yanada professional qilib optimallashtirib bering:\n\n${fullConstructedPrompt}`
                )
              }
              className="w-full py-2.5 px-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 hover:to-pink-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 transition-all"
            >
              <Wand2 className="w-4 h-4" />
              Ustoz Malikaga optimallashtirish (Super-Prompt)
            </button>

            <button
              onClick={() => onAskTutor(fullConstructedPrompt)}
              className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
            >
              <span>Ushbu prompt bo'yicha javob olish</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
