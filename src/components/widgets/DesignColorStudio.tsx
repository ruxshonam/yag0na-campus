import React, { useState } from 'react';
import { Palette, Sparkles, CheckCircle2, Eye, ShieldCheck, RefreshCw, Wand2 } from 'lucide-react';

interface DesignColorStudioProps {
  onAskTutor: (prompt: string) => void;
}

interface PalettePreset {
  name: string;
  category: string;
  c60: string; // 60% Dominant
  c30: string; // 30% Secondary
  c10: string; // 10% Accent
  description: string;
}

const PALETTES: PalettePreset[] = [
  {
    name: 'Modern Cyber & AI',
    category: 'IT & Texnologiya',
    c60: '#090D16', // Deep Obsidian
    c30: '#1E293B', // Slate Card
    c10: '#06B6D4', // Cyan Glow Accent
    description: 'Ishonchlilik, yuqori texnologiyalar va zamonaviy AI interfeyslari uchun ideal',
  },
  {
    name: 'Shinam Qahvaxona & Nonvoyxona',
    category: 'Restoran & Kafolat',
    c60: '#FDFBF7', // Cream Milk
    c30: '#3D2314', // Espresso Brown
    c10: '#E28743', // Warm Caramel
    description: 'Iliq, ishonchli va shinam taassurot uyg\'otuvchi klassik uyg\'unlik',
  },
  {
    name: 'Eco & Tabiat Ne\'mati',
    category: 'Sog\'liq & Eko Mahsulotlar',
    c60: '#F1F8F5', // Soft Mint
    c30: '#064E3B', // Deep Forest
    c10: '#10B981', // Fresh Green
    description: 'Tabiiylik, tozalik va ekologik toza mahsulotlar uchun',
  },
  {
    name: 'Luxury Velvet & Oltin',
    category: 'Premium & Zargarlik',
    c60: '#0F172A', // Midnight Slate
    c30: '#334155', // Charcoal
    c10: '#F59E0B', // Pure Gold Accent
    description: 'Yuqori darajali mahsulotlar, zargarlik va premium brending uchun',
  },
];

export const DesignColorStudio: React.FC<DesignColorStudioProps> = ({ onAskTutor }) => {
  const [activePalette, setActivePalette] = useState<PalettePreset>(PALETTES[0]);
  const [c60, setC60] = useState(activePalette.c60);
  const [c30, setC30] = useState(activePalette.c30);
  const [c10, setC10] = useState(activePalette.c10);
  const [posterTitle, setPosterTitle] = useState('Kelajak Kasbini 3 Oyda Egallang');
  const [ctaText, setCtaText] = useState('Hoziroq Ro\'yxatdan O\'ting');

  const handleSelectPreset = (p: PalettePreset) => {
    setActivePalette(p);
    setC60(p.c60);
    setC30(p.c30);
    setC10(p.c10);
  };

  return (
    <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 md:p-6 shadow-xl shadow-amber-950/20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base md:text-lg flex items-center gap-2">
              60-30-10 Ranglar Uyg'unligi va Banner Laboratoriyasi
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-normal border border-amber-500/30">
                Color Theory
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              60% Asosiy fon, 30% Ikkilamchi bloklar va 10% Diqqat tortuvchi tugma
            </p>
          </div>
        </div>

        {/* Preset buttons */}
        <div className="flex gap-1.5 overflow-x-auto max-w-full">
          {PALETTES.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectPreset(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activePalette.name === p.name
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Controls vs Live Mockup Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
        {/* Left: Color Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
            <div className="text-xs font-semibold text-slate-300">Rang Kodlari (HEX Tanlov):</div>

            {/* 60% */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <span className="text-xs font-bold text-amber-400">60% Asosiy Fon:</span>
                <p className="text-[11px] text-slate-400">Katta orqa makon</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={c60}
                  onChange={(e) => setC60(e.target.value)}
                  className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-slate-300">{c60}</span>
              </div>
            </div>

            {/* 30% */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-200">30% Ikkilamchi:</span>
                <p className="text-[11px] text-slate-400">Kartochkalar & matnlar</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={c30}
                  onChange={(e) => setC30(e.target.value)}
                  className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-slate-300">{c30}</span>
              </div>
            </div>

            {/* 10% */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <span className="text-xs font-bold text-rose-400">10% Urg'u (CTA):</span>
                <p className="text-[11px] text-slate-400">Asosiy tugma & chegirma</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={c10}
                  onChange={(e) => setC10(e.target.value)}
                  className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-slate-300">{c10}</span>
              </div>
            </div>
          </div>

          {/* Banner Text Customization */}
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <div className="text-xs font-semibold text-slate-300">Banner Matnlarini Sinash:</div>
            <input
              type="text"
              value={posterTitle}
              onChange={(e) => setPosterTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
              placeholder="Banner sarlavhasi..."
            />
            <input
              type="text"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
              placeholder="Tugma matni..."
            />
          </div>
        </div>

        {/* Right: Live Interactive Banner Mockup (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                Jonli Banner Ko'rinishi (Live Preview):
              </span>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                WCAG Kontrast Standarti
              </span>
            </div>

            {/* Simulated Banner Container */}
            <div
              className="rounded-2xl p-6 border transition-all duration-300 relative overflow-hidden shadow-2xl min-h-[250px] flex flex-col justify-between"
              style={{ backgroundColor: c60, borderColor: `${c10}40` }}
            >
              {/* Subtle decorative glow */}
              <div
                className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
                style={{ backgroundColor: c10 }}
              />

              <div className="relative z-10">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full inline-block mb-3 shadow-sm"
                  style={{ backgroundColor: c10, color: '#000' }}
                >
                  Yangi Qabul • 2026
                </span>
                <h4
                  className="text-xl md:text-2xl font-extrabold leading-tight mb-2"
                  style={{ color: '#FFFFFF' }}
                >
                  {posterTitle}
                </h4>
                <p className="text-xs leading-relaxed max-w-md opacity-80" style={{ color: '#E2E8F0' }}>
                  Robototexnika, AI, Dizayn, Python va Kompyuter savodxonligini xalqaro standartda o'rganing.
                </p>
              </div>

              {/* 30% Card inside banner */}
              <div
                className="p-3.5 rounded-xl mt-4 relative z-10 flex flex-wrap items-center justify-between gap-3 border border-white/10"
                style={{ backgroundColor: c30 }}
              >
                <div>
                  <div className="text-xs font-semibold text-white">5 ta Shaxsiy AI Ustoz Bilan</div>
                  <div className="text-[11px] text-slate-300">Cheksiz savol-javob va amaliy laboratoriyalar</div>
                </div>

                {/* 10% Accent CTA Button */}
                <button
                  className="px-4 py-2 rounded-xl text-xs font-black shadow-lg transition-transform active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: c10,
                    color: '#090D16',
                    boxShadow: `0 8px 20px ${c10}40`,
                  }}
                >
                  {ctaText} ➔
                </button>
              </div>
            </div>
          </div>

          {/* Action buttons with Tutor Kamola */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() =>
                onAskTutor(
                  `Ustoz Kamola, men bannerim uchun quyidagi 60-30-10 ranglar palitrasini tanladim:\n- 60% Asosiy fon: ${c60}\n- 30% Ikkilamchi bloklar: ${c30}\n- 10% Urg'u CTA: ${c10}\nSarlavha: "${posterTitle}"\nUshbu kombinatsiyani ranglar psixologiyasi va vizual kontrast jihatidan baholab, yaxshilash sirlarini ayting.`
                )
              }
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Ustoz Kamoladan dizayn bahosi olish
            </button>

            <button
              onClick={() =>
                onAskTutor(
                  `Photoshop da professional Instagram posterini tayyorlashda qatlamlar (Layers) va soyalarni qanday qilib tabiiy ko'rsatish bo'yicha maslahat bering.`
                )
              }
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700"
            >
              <Wand2 className="w-3.5 h-3.5 text-amber-400" />
              Photoshop sirlarini so'rash
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
