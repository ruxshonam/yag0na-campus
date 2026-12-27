import React, { useState } from 'react';
import { Monitor, Keyboard, FileSpreadsheet, Sparkles, Check, Calculator, BookOpen } from 'lucide-react';

interface ComputerOfficeLabProps {
  onAskTutor: (prompt: string) => void;
}

const HOTKEYS = [
  { keys: 'Ctrl + C', name: 'Nusxalash (Copy)', desc: 'Belgilangan matn, fayl yoki rasmdan nusxa oladi' },
  { keys: 'Ctrl + V', name: 'Qo\'yish (Paste)', desc: 'Xotiradagi (Clipboard) nusxani kursor turgan joyga qo\'yadi' },
  { keys: 'Ctrl + Z', name: 'Orqaga qaytarish (Undo)', desc: 'Xato qilingan oxirgi amalni bekor qiladi' },
  { keys: 'Win + D', name: 'Ish stoliga o\'tish', desc: 'Barcha ochiq oynalarni bir zumda minimallashtiradi' },
  { keys: 'Win + V', name: 'Kengaytirilgan xotira', desc: 'Oldin nusxalangan barcha matn va rasmlar tarixini ochadi' },
  { keys: 'Win + Shift + S', name: 'Qulay Skrinshot', desc: 'Ekranning istalgan to\'rtburchak qismini rasmga oladi' },
  { keys: 'Alt + Tab', name: 'Dasturlararo o\'tish', desc: 'Ochiq dasturlar o\'rtasida sichqonchasiz almashish' },
  { keys: 'Ctrl + Shift + Esc', name: 'Task Manager', desc: 'Qotib qolgan dasturlarni majburiy to\'xtatish oynasi' },
];

export const ComputerOfficeLab: React.FC<ComputerOfficeLabProps> = ({ onAskTutor }) => {
  const [activeTab, setActiveTab] = useState<'hotkeys' | 'excel'>('excel');
  const [selectedHotkey, setSelectedHotkey] = useState(HOTKEYS[0]);

  // Excel mini-simulator state
  const [grades, setGrades] = useState<number[]>([85, 92, 78, 95, 88]);
  const [passingThreshold, setPassingThreshold] = useState(80);

  const sum = grades.reduce((a, b) => a + b, 0);
  const avg = Math.round((sum / grades.length) * 10) / 10;

  const updateGrade = (index: number, val: number) => {
    const updated = [...grades];
    updated[index] = Math.max(0, Math.min(100, val));
    setGrades(updated);
  };

  return (
    <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-4 md:p-6 shadow-xl shadow-blue-950/20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base md:text-lg flex items-center gap-2">
              Kompyuter & Excel Formulalar Laboratoriyasi
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-normal border border-blue-500/30">
                IT & Office Pro
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Excel formulalari hisob-kitobi va klaviaturadagi eng muhim tezkor tugmalar mashqi
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('excel')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'excel'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel Formulalar
          </button>
          <button
            onClick={() => setActiveTab('hotkeys')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'hotkeys'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            Tezkor Tugmalar (Hotkeys)
          </button>
        </div>
      </div>

      {/* Main Content */}
      {activeTab === 'excel' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
          {/* Excel Table Simulation (7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Talabalar Imtihon Natijalari (B2:B6)
              </span>
              <span className="text-[11px] text-slate-400">Kataklardagi sonlarni o'zgartirib ko'ring</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <th className="p-2 w-10 text-center font-mono">#</th>
                    <th className="p-2 font-mono">A (Talaba ismi)</th>
                    <th className="p-2 font-mono">B (Ball, 0-100)</th>
                    <th className="p-2 font-mono">{'C (=IF(B>=80, "A\'lo", "Yaxshi"))'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {grades.map((score, idx) => {
                    const names = ['Muslimbek', 'Madina', 'Javohir', 'Nodira', 'Sanjar'];
                    const passed = score >= passingThreshold;
                    return (
                      <tr key={idx} className="hover:bg-slate-900/50">
                        <td className="p-2 text-center text-slate-500 font-bold">{idx + 2}</td>
                        <td className="p-2 text-slate-200 font-sans">{names[idx]}</td>
                        <td className="p-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={score}
                            onChange={(e) => updateGrade(idx, parseInt(e.target.value) || 0)}
                            className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-blue-300 text-xs focus:outline-none focus:border-blue-500"
                          />
                        </td>
                        <td className="p-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-sans font-semibold ${
                              passed
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {passed ? "A'lo (Top)" : "Qoniqarli"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Excel Formula Results Panel */}
            <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
                <span className="text-slate-400 font-mono text-[11px]">=SUM(B2:B6) :</span>
                <div className="text-lg font-bold text-blue-400 font-mono mt-0.5">{sum} ball</div>
                <p className="text-[10px] text-slate-500">Umumiy yig'indi</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
                <span className="text-slate-400 font-mono text-[11px]">=AVERAGE(B2:B6) :</span>
                <div className="text-lg font-bold text-emerald-400 font-mono mt-0.5">{avg} ball</div>
                <p className="text-[10px] text-slate-500">O'rtacha ko'rsatkich</p>
              </div>
            </div>
          </div>

          {/* Formula Explanation & Tutor Action (5 cols) */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-blue-400" />
                Formulalar Tushuntirishi:
              </div>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="font-mono text-blue-300 font-bold">=SUM(B2:B6)</span>
                  <p className="text-[11px] mt-1 text-slate-300">
                    B2 dan B6 gacha barcha kataklardagi sonlarni avtomatik qo'shib beradi.
                  </p>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="font-mono text-emerald-300 font-bold">=AVERAGE(B2:B6)</span>
                  <p className="text-[11px] mt-1 text-slate-300">
                    Yig'indini talabalar soniga bo'lib, o'rtacha ballni topadi.
                  </p>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="font-mono text-amber-300 font-bold">=IF(shart, to'g'ri, noto'g'ri)</span>
                  <p className="text-[11px] mt-1 text-slate-300">
                    Agar ball 80 dan katta yoki teng bo'lsa "A'lo", aks holda "Qoniqarli" yozuvini chiqaradi.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800">
              <button
                onClick={() =>
                  onAskTutor(
                    `Ustoz Sardor, Excel da VLOOKUP (yoki XLOOKUP) formulasi qanday ishlashini va uni real hayotda (masalan xodimlar yoki tovarlar ro'yxatida) qanday qo'llashni eng sodda misol bilan tushuntirib bering.`
                  )
                }
                className="w-full py-2.5 px-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Ustoz Sardordan Excel sirlarini so'rash
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Hotkeys Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          {HOTKEYS.map((hk, idx) => (
            <div
              key={idx}
              onClick={() => setSelectedHotkey(hk)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedHotkey.keys === hk.keys
                  ? 'bg-blue-950/60 border-blue-500/60 shadow-md shadow-blue-500/20'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="inline-block px-2.5 py-1 rounded bg-slate-800 border border-slate-700 font-mono font-bold text-xs text-blue-300 mb-2">
                {hk.keys}
              </div>
              <div className="font-semibold text-white text-xs">{hk.name}</div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{hk.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
