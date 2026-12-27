import React, { useState } from 'react';
import { Lesson, Tutor } from '../types/academy';
import { BookOpen, Clock, CheckCircle2, ChevronRight, Play, Sparkles, Code, FileText } from 'lucide-react';

interface CurriculumViewProps {
  tutor: Tutor;
  completedLessonIds: string[];
  onStartLesson: (lesson: Lesson) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  tutor,
  completedLessonIds,
  onStartLesson,
}) => {
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(tutor.lessons[0]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800">
        <div>
          <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <span>{tutor.name} ning O'quv Dasturi (Syllabus)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Bosqichma-bosqich, noldan professional darajagacha tuzilgan {tutor.lessons.length} ta amaliy modul
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>
            Bajarildi: {tutor.lessons.filter((l) => completedLessonIds.includes(l.id)).length} /{' '}
            {tutor.lessons.length}
          </span>
        </div>
      </div>

      {/* Grid: Lessons List vs Detailed Lesson View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left: Lessons List (5 cols) */}
        <div className="lg:col-span-5 space-y-2.5">
          {tutor.lessons.map((lesson) => {
            const isCompleted = completedLessonIds.includes(lesson.id);
            const isSelected = selectedLesson.id === lesson.id;

            return (
              <div
                key={lesson.id}
                onClick={() => setSelectedLesson(lesson)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-slate-800/90 border-indigo-500 shadow-md ring-1 ring-indigo-500/30'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : lesson.number}
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                      {lesson.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {lesson.durationMinutes} daqiqa
                      </span>
                    </div>
                  </div>
                </div>

                <ChevronRight
                  className={`w-4 h-4 transition-transform ${
                    isSelected ? 'text-indigo-400 translate-x-1' : 'text-slate-600'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Right: Detailed Lesson Card (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">
                {selectedLesson.number}-Modul Darsi
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {selectedLesson.durationMinutes} daqiqa
              </span>
            </div>

            <h3 className="text-lg font-extrabold text-white mb-1">
              {selectedLesson.title}
            </h3>
            <p className="text-xs font-semibold text-slate-400 mb-3">
              {selectedLesson.subtitle}
            </p>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
              {selectedLesson.description}
            </p>

            {/* Key topics chips */}
            <div className="mb-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                O'rganiladigan asosiy tushunchalar:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedLesson.keyTopics.map((topic, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300"
                  >
                    #{topic}
                  </span>
                ))}
              </div>
            </div>

            {/* Visual preview or code snippet */}
            {selectedLesson.visualContent && (
              <div className="mb-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  Mavzuga oid amaliy sxema / namuna:
                </span>
                <pre className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-xl text-xs font-mono text-cyan-200 overflow-x-auto max-h-[180px] leading-relaxed">
                  <code>{selectedLesson.visualContent}</code>
                </pre>
              </div>
            )}

            {/* Practical task */}
            <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs">
              <span className="font-bold text-indigo-300 block mb-1">Amaliy topshiriq:</span>
              <p className="text-slate-300">{selectedLesson.practicalTask}</p>
            </div>
          </div>

          {/* Action button */}
          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
            <button
              onClick={() => onStartLesson(selectedLesson)}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ushbu darsni Ustoz {tutor.name} bilan boshlash</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
