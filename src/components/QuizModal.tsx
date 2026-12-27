import React, { useState } from 'react';
import { QuizQuestion, Tutor } from '../types/academy';
import { HelpCircle, CheckCircle2, XCircle, Trophy, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizModalProps {
  tutor: Tutor;
  onFinishQuiz: (scorePercent: number, xpEarned: number) => void;
  onAskTutorAboutQuiz: (question: string, chosenOption: string, explanation: string) => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  tutor,
  onFinishQuiz,
  onAskTutorAboutQuiz,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQ: QuizQuestion = tutor.quizzes[currentIndex];

  const handleSelectOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);

    const isCorrect = selectedOption === currentQ.correctIndex;
    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < tutor.quizzes.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      // Finished all questions
      const finalScore = Math.round(((correctCount + (selectedOption === currentQ.correctIndex ? 0 : 0)) / tutor.quizzes.length) * 100);
      setIsCompleted(true);
      const xp = (correctCount + 1) * 30;

      // Confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}

      onFinishQuiz(finalScore, xp);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setCorrectCount(0);
    setIsCompleted(false);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base md:text-lg flex items-center gap-2">
              {tutor.name} ning Bilim Testi
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-normal border border-indigo-500/30">
                5 Ta Savol
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              O'rgangan bilimlaringizni sinab ko'ring va XP ballarga ega bo'ling
            </p>
          </div>
        </div>

        {!isCompleted && (
          <div className="text-xs font-mono font-bold text-indigo-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            Savol: {currentIndex + 1} / {tutor.quizzes.length}
          </div>
        )}
      </div>

      {/* Body: Completed Screen or Active Question */}
      {isCompleted ? (
        <div className="py-8 text-center max-w-md mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-500 to-indigo-600 p-0.5 mx-auto mb-4 shadow-xl">
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center text-3xl">
              <Trophy className="w-10 h-10 text-amber-400" />
            </div>
          </div>

          <h3 className="text-xl font-black text-white mb-1">Imtihon Muvaffaqiyatli Yakunlandi!</h3>
          <p className="text-xs text-slate-400 mb-4">
            Ustoz {tutor.name} sizning natijangizni baholadi
          </p>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 mb-6 flex justify-around">
            <div>
              <span className="text-slate-400 text-xs">To'g'ri javoblar:</span>
              <div className="text-xl font-black text-emerald-400 font-mono mt-0.5">
                {correctCount} / {tutor.quizzes.length}
              </div>
            </div>
            <div className="w-px bg-slate-800" />
            <div>
              <span className="text-slate-400 text-xs">Olingan XP:</span>
              <div className="text-xl font-black text-amber-400 font-mono mt-0.5">
                +{correctCount * 30} XP
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleRestart}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Qaytadan topshirish</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 max-w-2xl mx-auto">
          {/* Question Text */}
          <div className="mb-6">
            <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
              {currentQ.question}
            </h4>
          </div>

          {/* Options */}
          <div className="space-y-3 mb-6">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectAnswer = idx === currentQ.correctIndex;

              let optionStyle = 'bg-slate-950/80 border-slate-800 text-slate-200 hover:border-slate-700';

              if (isAnswerSubmitted) {
                if (isCorrectAnswer) {
                  optionStyle = 'bg-emerald-950/40 border-emerald-500/80 text-emerald-200 ring-1 ring-emerald-500/30';
                } else if (isSelected && !isCorrectAnswer) {
                  optionStyle = 'bg-rose-950/40 border-rose-500/80 text-rose-200 ring-1 ring-rose-500/30';
                } else {
                  optionStyle = 'bg-slate-950/40 border-slate-800/40 text-slate-500';
                }
              } else if (isSelected) {
                optionStyle = 'bg-indigo-950/60 border-indigo-500 text-indigo-100 ring-1 ring-indigo-500/40';
              }

              return (
                <div
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-xs sm:text-sm font-medium ${optionStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-400 font-mono">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {isAnswerSubmitted && isCorrectAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  {isAnswerSubmitted && isSelected && !isCorrectAnswer && (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Explanation Box on Submit */}
          {isAnswerSubmitted && (
            <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 mb-6 text-xs text-slate-300 space-y-2">
              <div className="flex items-center gap-2 font-bold text-indigo-300">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Ustoz {tutor.name} ning Sharhi:
              </div>
              <p className="leading-relaxed">{currentQ.explanation}</p>

              <button
                onClick={() =>
                  onAskTutorAboutQuiz(
                    currentQ.question,
                    selectedOption !== null ? currentQ.options[selectedOption] : '',
                    currentQ.explanation
                  )
                }
                className="mt-2 text-[11px] text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                Ustozdan ushbu savolni chuqurroq tushuntirishini so'rash ➔
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <span className="text-xs text-slate-500">
              To'g'ri javobni tanlang va tekshiring
            </span>

            {!isAnswerSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className={`py-2.5 px-6 rounded-xl font-bold text-xs transition-all ${
                  selectedOption !== null
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 cursor-pointer active:scale-95'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                Javobni Tekshirish
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="py-2.5 px-6 rounded-xl font-bold text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <span>{currentIndex < tutor.quizzes.length - 1 ? 'Keyingi Savol' : 'Natijani Ko\'rish'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
