import React, { useState } from 'react';
import { HomeworkItem, Tutor } from '../types/academy';
import { FileCheck, Sparkles, Send, CheckCircle2, Award, Clock } from 'lucide-react';

interface HomeworkViewProps {
  tutor: Tutor;
  onSubmitSolution: (taskTitle: string, solutionText: string) => Promise<{ score: number; feedback: string }>;
}

export const HomeworkView: React.FC<HomeworkViewProps> = ({ tutor, onSubmitSolution }) => {
  const [selectedTask, setSelectedTask] = useState<HomeworkItem>(tutor.homeworks[0]);
  const [solution, setSolution] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<{ score: number; feedback: string } | null>(null);

  const handleSubmit = async () => {
    if (!solution.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await onSubmitSolution(selectedTask.title, solution);
      setEvaluation(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800">
        <div>
          <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-indigo-400" />
            <span>Ustoz {tutor.name} ning Amaliy Uy Vazifalari</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Mavzularni mustahkamlash uchun mustaqil loyihalar va amaliy topshiriqlar
          </p>
        </div>

        <div className="flex gap-2">
          {tutor.homeworks.map((hw, idx) => (
            <button
              key={hw.id}
              onClick={() => {
                setSelectedTask(hw);
                setEvaluation(null);
                setSolution('');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedTask.id === hw.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Topshiriq #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Task Description & Submission Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Task Details (5 cols) */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">
                {selectedTask.difficulty} Darajali Topshiriq
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-400">
                100 ball
              </span>
            </div>

            <h4 className="text-base sm:text-lg font-extrabold text-white mb-2">
              {selectedTask.title}
            </h4>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
              {selectedTask.task}
            </p>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 mb-4 text-xs">
              <span className="font-bold text-slate-300 block mb-1">Kutilayotgan Natija:</span>
              <p className="text-slate-400 leading-relaxed">{selectedTask.expectedOutput}</p>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-400 block mb-1.5">Ustozdan maslahatlar (Hints):</span>
              <ul className="space-y-1 text-xs text-slate-400">
                {selectedTask.hints.map((hint, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-indigo-400">•</span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Submission Textarea & AI Feedback (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col flex-1">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-300">
                Yechimingizni, kodingizni yoki tushuntirishingizni yozing:
              </label>
              <span className="text-[11px] text-slate-500">
                {solution.length} belgi
              </span>
            </div>

            <textarea
              rows={8}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder="Topshiriq yechimini bu yerga yozing..."
              className="w-full flex-1 bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-mono resize-none leading-relaxed"
            />

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">
                Topshirganingizdan so'ng Ustoz {tutor.name} sizga batafsil tahlil va ball qo'yadi.
              </span>
              <button
                onClick={handleSubmit}
                disabled={!solution.trim() || isSubmitting}
                className={`py-2 px-5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  solution.trim() && !isSubmitting
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Baholanmoqda...' : 'Ustozga Topshirish'}</span>
              </button>
            </div>
          </div>

          {/* AI Feedback Screen */}
          {evaluation && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/30 text-xs shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-white text-sm">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span>Ustoz {tutor.name} ning Bahosi:</span>
                </div>
                <div className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-mono font-bold text-sm border border-amber-500/30">
                  {evaluation.score} / 100 Ball
                </div>
              </div>

              <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                {evaluation.feedback}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
