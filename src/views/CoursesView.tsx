import React, { useState, useEffect } from 'react';
import { Course, Lesson } from '../types/campus';
import {
  getCourses,
  getLessons,
  toggleLessonProgress,
  createLesson,
  updateLesson,
  deleteLesson,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import {
  BookOpen,
  Play,
  CheckCircle2,
  Clock,
  ChevronRight,
  Plus,
  Edit,
  Trash2,
  FileText,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Video,
  X,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CoursesViewProps {
  onGoToAITeacher: (slug: string) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({ onGoToAITeacher }) => {
  const { t } = useThemeLanguage();
  const { activeStudent, isAdmin, reloadActiveStudent } = useAuth();

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  // Quiz answer state inside lesson player
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<number | null>(null);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);

  // Admin lesson modal
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [lessonFormData, setLessonFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    durationMinutes: '45',
    videoUrl: '',
    practicalTask: '',
    keyTopics: '',
    visualContent: '',
  });

  const loadCourses = async () => {
    setLoading(true);
    try {
      const crss = await getCourses();
      setCourses(crss);
      if (crss.length > 0 && !selectedCourse) {
        setSelectedCourse(crss[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  // When selected course changes, load its lessons
  useEffect(() => {
    if (selectedCourse) {
      getLessons(selectedCourse.id).then((lss) => {
        setLessons(lss);
        if (lss.length > 0) {
          setActiveLesson(lss[0]);
          setSelectedQuizAnswer(null);
          setIsQuizSubmitted(false);
        } else {
          setActiveLesson(null);
        }
      });
    }
  }, [selectedCourse]);

  const handleSelectCourse = (c: Course) => {
    setSelectedCourse(c);
  };

  const handleToggleComplete = async (lessonId: string) => {
    if (!activeStudent?.id) {
      alert("Avval Talabalar bo'limidan o'zingizni ro'yxatga oling yoki tanlang!");
      return;
    }
    try {
      const res = await toggleLessonProgress(lessonId, activeStudent.id);
      await reloadActiveStudent();

      if (res.isCompleted) {
        try {
          confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
        } catch {}
      }
    } catch (e: any) {
      alert(e.message || 'Xatolik yuz berdi');
    }
  };

  const handleNextLesson = () => {
    if (!activeLesson) return;
    const currentIndex = lessons.findIndex((l) => l.id === activeLesson.id);
    if (currentIndex < lessons.length - 1) {
      setActiveLesson(lessons[currentIndex + 1]);
      setSelectedQuizAnswer(null);
      setIsQuizSubmitted(false);
    }
  };

  const completedList = activeStudent?.completedLessons || [];
  const completedCount = lessons.filter((l) => completedList.includes(l.id)).length;
  const progressPercent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  // Admin lesson create/edit
  const handleOpenAddLesson = () => {
    setEditingLesson(null);
    setLessonFormData({
      title: '',
      subtitle: '',
      description: '',
      durationMinutes: '45',
      videoUrl: 'https://www.youtube.com/embed/nL34zDTPkcs',
      practicalTask: '',
      keyTopics: 'Mavzu 1, Mavzu 2',
      visualContent: '',
    });
    setIsLessonModalOpen(true);
  };

  const handleOpenEditLesson = (les: Lesson) => {
    setEditingLesson(les);
    setLessonFormData({
      title: les.title,
      subtitle: les.subtitle,
      description: les.description,
      durationMinutes: les.durationMinutes.toString(),
      videoUrl: les.videoUrl || '',
      practicalTask: les.practicalTask,
      keyTopics: les.keyTopics.join(', '),
      visualContent: les.visualContent || '',
    });
    setIsLessonModalOpen(true);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    try {
      const payload = {
        courseId: selectedCourse.id,
        number: editingLesson ? editingLesson.number : lessons.length + 1,
        title: lessonFormData.title,
        subtitle: lessonFormData.subtitle,
        description: lessonFormData.description,
        durationMinutes: parseInt(lessonFormData.durationMinutes) || 45,
        videoUrl: lessonFormData.videoUrl,
        practicalTask: lessonFormData.practicalTask,
        keyTopics: lessonFormData.keyTopics.split(',').map((s) => s.trim()).filter(Boolean),
        visualContent: lessonFormData.visualContent,
      };

      if (editingLesson) {
        const updated = await updateLesson(editingLesson.id, payload);
        setLessons((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
        if (activeLesson?.id === updated.id) setActiveLesson(updated);
      } else {
        const created = await createLesson(payload);
        setLessons((prev) => [...prev, created]);
        if (!activeLesson) setActiveLesson(created);
      }

      setIsLessonModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'Xatolik yuz berdi');
    }
  };

  const handleDeleteLesson = async (id: string, title: string) => {
    if (!confirm(`"${title}" darsini o'chirmoqchimisiz?`)) return;
    try {
      await deleteLesson(id);
      setLessons((prev) => prev.filter((l) => l.id !== id));
      if (activeLesson?.id === id) {
        setActiveLesson(lessons.find((l) => l.id !== id) || null);
      }
    } catch (e: any) {
      alert(e.message || "O'chirishda xatolik");
    }
  };

  return (
    <div className="space-y-6">
      {/* Courses Catalog Navigation */}
      <div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-indigo-400" />
              <span>{t.courses.title}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t.courses.subtitle}
            </p>
          </div>

          {selectedCourse && (
            <button
              onClick={() => onGoToAITeacher(selectedCourse.slug)}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Ushbu kursning AI Ustoziga ulanish</span>
            </button>
          )}
        </div>

        {/* 5 Course Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {courses.map((c) => {
            const isSelected = selectedCourse?.id === c.id;
            return (
              <div
                key={c.id}
                onClick={() => handleSelectCourse(c)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-900 border-indigo-500 shadow-xl ring-2 ring-indigo-500/30 scale-[1.02]'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{c.icon}</span>
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      {c.durationWeeks} h.
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-xs sm:text-sm line-clamp-2">
                    {c.title}
                  </h4>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{c.totalLessons} ta dars</span>
                  <span className="text-indigo-400 font-bold">{c.level}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Course Header Banner */}
      {selectedCourse && (
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          <div
            className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none bg-gradient-to-tr ${selectedCourse.gradient}`}
          />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {selectedCourse.category}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-300 font-medium">
                  Ustoz: {selectedCourse.teacherName}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {selectedCourse.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                {selectedCourse.description}
              </p>
            </div>

            {/* Course Progress */}
            <div className="w-full md:w-64 p-3.5 rounded-2xl bg-slate-950 border border-slate-800 shrink-0">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-400 font-medium">Kurs O'zlashtirish:</span>
                <span className="font-mono font-bold text-emerald-400">{progressPercent}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-500 mt-1 text-right">
                {completedCount} / {lessons.length} dars yakunlangan
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Lessons Sidebar vs Interactive Player */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Lessons List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between pb-1 px-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Darslar Ro'yxati ({lessons.length})
            </h4>
            {isAdmin && (
              <button
                onClick={handleOpenAddLesson}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 shadow-md shadow-indigo-600/30"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Yangi Dars</span>
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
            {lessons.map((les) => {
              const isSelected = activeLesson?.id === les.id;
              const isDone = completedList.includes(les.id);

              return (
                <div
                  key={les.id}
                  onClick={() => {
                    setActiveLesson(les);
                    setSelectedQuizAnswer(null);
                    setIsQuizSubmitted(false);
                  }}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-indigo-950/70 border-indigo-500 ring-1 ring-indigo-500/40 text-white'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        isDone
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : les.number}
                    </div>

                    <div>
                      <h5 className="font-bold text-xs sm:text-sm line-clamp-1 group-hover:text-indigo-300 transition-colors">
                        {les.title}
                      </h5>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 font-mono">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {les.durationMinutes} daqiqa
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isAdmin && (
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditLesson(les);
                          }}
                          className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteLesson(les.id, les.title);
                          }}
                          className="p-1 rounded bg-slate-800 text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Lesson Player (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xl flex flex-col justify-between">
          {activeLesson ? (
            <div>
              {/* Header Info */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <div>
                  <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
                    {activeLesson.number}-DARS
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    {activeLesson.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{activeLesson.subtitle}</p>
                </div>

                <button
                  onClick={() => handleToggleComplete(activeLesson.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    completedList.includes(activeLesson.id)
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {completedList.includes(activeLesson.id) ? 'Yakunlandi ✓' : 'Tugatish (+25 XP)'}
                  </span>
                </button>
              </div>

              {/* Video Player or Interactive Simulation Banner */}
              <div className="mb-5 rounded-2xl overflow-hidden bg-black border border-slate-800 relative aspect-video flex items-center justify-center">
                {activeLesson.videoUrl ? (
                  <iframe
                    src={activeLesson.videoUrl}
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <div className="text-center p-6">
                    <Video className="w-12 h-12 text-indigo-400 mx-auto mb-2 opacity-60" />
                    <p className="text-xs text-slate-400">
                      Ushbu dars uchun interaktiv video darslik va sxema tayyorlandi
                    </p>
                  </div>
                )}
              </div>

              {/* Text Explanation & Key Topics */}
              <div className="space-y-4 mb-5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Mavzu Tushuntirishi:
                  </span>
                  <p className="leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/80">
                    {activeLesson.description}
                  </p>
                </div>

                {/* Visual / Code Schema */}
                {activeLesson.visualContent && (
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      Amaliy Kod / Sxema:
                    </span>
                    <pre className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-200 overflow-x-auto leading-relaxed">
                      <code>{activeLesson.visualContent}</code>
                    </pre>
                  </div>
                )}

                {/* Practical Task */}
                {activeLesson.practicalTask && (
                  <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs">
                    <span className="font-bold text-indigo-300 block mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      Mustaqil Amaliy Topshiriq:
                    </span>
                    <p className="text-slate-300">{activeLesson.practicalTask}</p>
                  </div>
                )}

                {/* Embedded Lesson Quiz */}
                {activeLesson.quiz && (
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
                    <div className="flex items-center gap-2 font-bold text-white mb-2">
                      <HelpCircle className="w-4 h-4 text-amber-400" />
                      <span>Dars Bilimini Tekshirish: {activeLesson.quiz.question}</span>
                    </div>

                    <div className="space-y-1.5 my-3">
                      {activeLesson.quiz.options.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => !isQuizSubmitted && setSelectedQuizAnswer(i)}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-center gap-2 ${
                            selectedQuizAnswer === i
                              ? 'bg-indigo-900/60 border-indigo-500 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          } ${
                            isQuizSubmitted && i === activeLesson.quiz?.correctIndex
                              ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                              : ''
                          }`}
                        >
                          <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center font-mono text-[10px] font-bold">
                            {String.fromCharCode(65 + i)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      ))}
                    </div>

                    {!isQuizSubmitted ? (
                      <button
                        onClick={() => setIsQuizSubmitted(true)}
                        disabled={selectedQuizAnswer === null}
                        className="py-1.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs disabled:opacity-50"
                      >
                        Javobni tekshirish
                      </button>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                        <span className="font-bold text-indigo-300 block mb-0.5">Izoh:</span>
                        {activeLesson.quiz.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Next Lesson Bar */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {completedList.includes(activeLesson.id) ? 'Dars yakunlangan ✓' : 'Dars hali yakunlanmadi'}
                </span>

                <button
                  onClick={handleNextLesson}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer active:scale-95"
                >
                  <span>{t.courses.nextLesson}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-20 text-center text-slate-500 text-xs">
              Ushbu kursda darslar tanlanmagan
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* ADMIN ADD/EDIT LESSON MODAL */}
      {/* ========================================================= */}
      {isLessonModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsLessonModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-white mb-4">
              {editingLesson ? "Darsni Tahrirlash" : "Yangi Dars Qo'shish"}
            </h3>

            <form onSubmit={handleSaveLesson} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Dars Nomi *</label>
                <input
                  type="text"
                  required
                  value={lessonFormData.title}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Qisqa Sarlavha</label>
                <input
                  type="text"
                  value={lessonFormData.subtitle}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, subtitle: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Davomiyligi (daqiqa)</label>
                <input
                  type="number"
                  value={lessonFormData.durationMinutes}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, durationMinutes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Video Darslik URL (Embed)</label>
                <input
                  type="text"
                  value={lessonFormData.videoUrl}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, videoUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Mavzu Tavsifi</label>
                <textarea
                  rows={3}
                  value={lessonFormData.description}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white resize-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Amaliy Topshiriq</label>
                <textarea
                  rows={2}
                  value={lessonFormData.practicalTask}
                  onChange={(e) => setLessonFormData({ ...lessonFormData, practicalTask: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsLessonModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
