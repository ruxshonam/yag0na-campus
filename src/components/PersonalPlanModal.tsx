import React, { useState } from 'react';
import { Tutor } from '../types/academy';
import { Calendar, CheckCircle2, Clock, Sparkles, Target, ArrowRight } from 'lucide-react';

interface PersonalPlanModalProps {
  tutor: Tutor;
  studentName: string;
  onClose: () => void;
  onAskTutorPlan: (planDay: string) => void;
}

export const PersonalPlanModal: React.FC<PersonalPlanModalProps> = ({
  tutor,
  studentName,
  onClose,
  onAskTutorPlan,
}) => {
  const [duration, setDuration] = useState<'7' | '14'>('7');

  const days7 = [
    { day: 1, title: 'Kirish va Asosiy Vositalar', goal: `${tutor.specialty.split(',')[0]} asosiy tushunchalari bilan tanishish`, time: '45 daqiqa' },
    { day: 2, title: 'Birinchi Amaliyot', goal: 'Ustoz bilan birinchi interaktiv laboratoriya mashqini bajarish', time: '50 daqiqa' },
    { day: 3, title: 'O\'rta Bosqich Mashqlari', goal: 'Mavzular bo\'yicha 2-darsni to\'liq o\'rganish va test topshirish', time: '60 daqiqa' },
    { day: 4, title: 'Mustaqil Topshiriq', goal: '1-uy vazifasini yozib ustozga tekshirtirish', time: '40 daqiqa' },
    { day: 5, title: 'Xatolar Tahlili (Deep Dive)', goal: 'Tushunilmagan mavzularni "Boshqacha tushuntiring" orqali mustahkamlash', time: '45 daqiqa' },
    { day: 6, title: 'Amaliy Mini-Loyiha', goal: 'O\'z mustaqil ishingizni yaratish (kod/sxema/banner)', time: '75 daqiqa' },
    { day: 7, title: 'Yakuniy Imtihon & Sertifikat', goal: 'Akademiya testidan 85%+ ball olib kursni tamomlash', time: '50 daqiqa' },
  ];

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base md:text-lg flex items-center gap-2">
              {studentName} uchun Shaxsiy O'quv Rejasi
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-normal border border-indigo-500/30">
                {tutor.name}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Kunlik aniq maqsadlar va vaqt taqsimoti bilan tizimli bilim oling
            </p>
          </div>
        </div>

        {/* Duration toggle */}
        <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setDuration('7')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              duration === '7' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            7 Kunlik Reja
          </button>
          <button
            onClick={() => setDuration('14')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              duration === '14' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            14 Kunlik Chuqurlashtirilgan
          </button>
        </div>
      </div>

      {/* Plan Roadmap Days */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-6">
        {days7.map((item) => (
          <div
            key={item.day}
            className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded-lg border border-indigo-800/40">
                  {item.day}-KUN
                </span>
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.time}
                </span>
              </div>

              <h4 className="font-bold text-white text-xs sm:text-sm mb-1.5 group-hover:text-indigo-300 transition-colors">
                {item.title}
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                {item.goal}
              </p>
            </div>

            <button
              onClick={() =>
                onAskTutorPlan(
                  `Ustoz ${tutor.name}, mening shaxsiy rejamdagi ${item.day}-kun ("${item.title}") darsini hozir boshlaylik. Maqsadim: ${item.goal}. Menga birinchi qadamni tushuntiring.`
                )
              }
              className="w-full py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-indigo-600 text-slate-300 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border border-slate-800 hover:border-indigo-500 cursor-pointer"
            >
              <span>Ushbu kundan boshlash</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
