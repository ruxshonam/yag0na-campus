import React from 'react';
import { Award } from 'lucide-react';

/**
 * Polished corner creator signature badge displaying "Egamberdiyev Isroyil".
 * Fixed cleanly in the bottom-left corner so it never overlaps the bottom-right AI launcher.
 */
export const CreatorSignature: React.FC = () => {
  return (
    <div
      aria-label="Egamberdiyev Isroyil — Campus AI Academy o'quvchisi"
      className="fixed bottom-4 left-4 z-30 select-none pointer-events-auto group"
    >
      <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/95 border border-amber-400/35 shadow-lg shadow-slate-950/60 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 hover:border-amber-300/60">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-300 via-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black text-[11px] tracking-tight shrink-0 shadow-sm">
          EI
        </div>
        <div className="leading-tight pr-0.5">
          <div className="text-[11px] font-bold text-white tracking-wide whitespace-nowrap">
            Egamberdiyev Isroyil
          </div>
          <div className="flex items-center gap-1 text-[10px] text-amber-300/90 font-medium whitespace-nowrap">
            <Award className="w-2.5 h-2.5 shrink-0" />
            <span>Campus AI Academy o‘quvchisi</span>
          </div>
        </div>
      </div>
    </div>
  );
};
