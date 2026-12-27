import React, { useRef } from 'react';
import { Award, CheckCircle2, Download, Printer, Sparkles, X, MapPin } from 'lucide-react';

interface CertificateModalProps {
  studentName: string;
  courseName: string;
  grade: string;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  studentName,
  courseName,
  grade,
  onClose,
}) => {
  const certRef = useRef<HTMLDivElement>(null);
  const certNumber = `CA-${Math.floor(100000 + Math.random() * 900000)}-2026`;
  const currentDate = new Date().toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-3xl w-full shadow-2xl relative my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Action Toolbar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-white text-base">Rasmiy Bitiruv Sertifikati</h3>
          </div>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Chop etish / PDF saqlash</span>
          </button>
        </div>

        {/* Certificate Canvas / Card */}
        <div
          ref={certRef}
          className="relative rounded-3xl p-8 sm:p-12 border-8 border-double border-amber-500/40 bg-gradient-to-b from-slate-950 via-indigo-950/70 to-slate-950 text-center shadow-2xl overflow-hidden"
        >
          {/* Subtle Guilloche / Gold Ornaments */}
          <div className="absolute top-3 left-3 w-12 h-12 border-t-2 border-l-2 border-amber-400/60" />
          <div className="absolute top-3 right-3 w-12 h-12 border-t-2 border-r-2 border-amber-400/60" />
          <div className="absolute bottom-3 left-3 w-12 h-12 border-b-2 border-l-2 border-amber-400/60" />
          <div className="absolute bottom-3 right-3 w-12 h-12 border-b-2 border-r-2 border-amber-400/60" />

          {/* Academy Header */}
          <div className="mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-500 to-cyan-400 p-0.5 mx-auto mb-3 shadow-xl flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-amber-400" />
              </div>
            </div>
            <h4 className="text-sm font-extrabold tracking-widest text-indigo-300 uppercase font-mono">
              CAMPUS AI ACADEMY
            </h4>
            <p className="text-[11px] text-slate-400">
              Oltinko'l Tumanidagi Zamonaviy IT Ta'lim Markazi (Andijon)
            </p>
          </div>

          {/* Certificate Main Title */}
          <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 uppercase mb-2">
            MAXSUS SERTIFIKAT
          </h2>
          <p className="text-xs font-mono tracking-widest text-slate-400 uppercase mb-6">
            CERTIFICATE OF ACADEMIC ACHIEVEMENT
          </p>

          <p className="text-xs text-slate-300 italic mb-2">
            Ushbu hujjat tasdiqlaydiki, quyidagi bitiruvchi:
          </p>

          {/* Student Name */}
          <div className="text-2xl sm:text-3xl font-bold font-serif text-white border-b-2 border-amber-500/50 pb-2 max-w-md mx-auto mb-4 tracking-wide">
            {studentName}
          </div>

          <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed mb-4">
            Campus AI Academy ning xalqaro talablarga moslashtirilgan o'quv dasturi bo'yicha{' '}
            <strong className="text-indigo-300 font-bold">"{courseName}"</strong> kursini{' '}
            <strong className="text-amber-400 font-bold">{grade}</strong> baho bilan muvaffaqiyatli tamomladi.
          </p>

          {/* Bottom Stamp & Signatures */}
          <div className="grid grid-cols-3 gap-4 pt-8 mt-6 border-t border-slate-800/80 items-end text-xs">
            {/* Signature 1 */}
            <div className="text-center">
              <div className="font-serif italic text-indigo-300 font-bold text-sm mb-1">
                Nurasyit
              </div>
              <div className="border-t border-slate-700 pt-1 text-[11px] text-slate-400">
                Akademiya Ustozi
              </div>
            </div>

            {/* Golden Academy Seal */}
            <div className="flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full border-4 border-amber-400 bg-amber-500/10 flex flex-col items-center justify-center shadow-lg shadow-amber-500/20">
                <Award className="w-6 h-6 text-amber-400" />
                <span className="text-[8px] font-black text-amber-300 uppercase tracking-tighter">
                  VERIFIED
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 mt-1">{certNumber}</span>
            </div>

            {/* Signature 2 */}
            <div className="text-center">
              <div className="font-serif italic text-cyan-300 font-bold text-sm mb-1">
                M. Aliyev
              </div>
              <div className="border-t border-slate-700 pt-1 text-[11px] text-slate-400">
                Akademiya Direktori
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono mt-6">
            Berilgan sana: {currentDate} • Oltinko'l tumani, Andijon viloyati
          </div>
        </div>
      </div>
    </div>
  );
};
