import React, { useEffect, useMemo, useState } from 'react';
import { Student, Course, ExamAttempt } from '../types/campus';
import { getStudents, getCourses, getExamAttempts } from '../services/api';
import { ROOM_MAP } from '../constants/campusRooms';
import {
  Trophy,
  Crown,
  Medal,
  Search,
  Star,
  BookOpen,
  Award,
  Users,
  UserPlus,
  MapPin,
  TrendingUp,
} from 'lucide-react';

interface RankingViewProps {
  onNavigate: (view: string) => void;
}

type SortKey = 'points' | 'examAvg' | 'lessons';

interface RankedStudent {
  student: Student;
  examCount: number;
  passedCount: number;
  avgExamPct: number;
  lessonsCount: number;
  tier: { label: string; cls: string };
}

function getTier(points: number, avgPct: number): { label: string; cls: string } {
  if (points >= 500 || avgPct >= 90) {
    return {
      label: 'Legend',
      cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    };
  }
  if (points >= 250 || avgPct >= 75) {
    return {
      label: 'Pro',
      cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    };
  }
  if (points >= 100 || avgPct >= 50) {
    return {
      label: 'Faol',
      cls: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    };
  }
  return {
    label: 'Yangi',
    cls: 'bg-slate-800 text-slate-300 border-slate-700',
  };
}

export const RankingView: React.FC<RankingViewProps> = ({ onNavigate }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('points');

  useEffect(() => {
    Promise.all([getStudents(), getCourses(), getExamAttempts()])
      .then(([stds, crss, atts]) => {
        setStudents(stds);
        setCourses(crss);
        setAttempts(atts);
      })
      .finally(() => setLoading(false));
  }, []);

  const rankedList = useMemo<RankedStudent[]>(() => {
    const attemptMap: Record<string, ExamAttempt[]> = {};
    for (const a of attempts) {
      if (!attemptMap[a.studentId]) attemptMap[a.studentId] = [];
      attemptMap[a.studentId].push(a);
    }

    const mapped = students
      .filter((s) => {
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          s.firstName.toLowerCase().includes(q) ||
          s.lastName.toLowerCase().includes(q);
        const matchCourse =
          courseFilter === 'ALL' || s.courseId === courseFilter;
        return matchSearch && matchCourse;
      })
      .map((s) => {
        const sAtts = attemptMap[s.id] || [];
        const examCount = sAtts.length;
        const passedCount = sAtts.filter((a) => a.passed).length;
        const avgExamPct =
          examCount > 0
            ? Math.round(sAtts.reduce((sum, a) => sum + a.percentage, 0) / examCount)
            : 0;
        const lessonsCount = s.completedLessons?.length || 0;
        return {
          student: s,
          examCount,
          passedCount,
          avgExamPct,
          lessonsCount,
          tier: getTier(s.points || 0, avgExamPct),
        };
      });

    mapped.sort((a, b) => {
      if (sortBy === 'examAvg') {
        return b.avgExamPct - a.avgExamPct || b.student.points - a.student.points;
      }
      if (sortBy === 'lessons') {
        return b.lessonsCount - a.lessonsCount || b.student.points - a.student.points;
      }
      return (
        (b.student.points || 0) - (a.student.points || 0) ||
        b.avgExamPct - a.avgExamPct ||
        b.lessonsCount - a.lessonsCount
      );
    });

    return mapped;
  }, [students, attempts, search, courseFilter, sortBy]);

  const top3 = rankedList.slice(0, 3);
  const totalLessonsCompleted = useMemo(
    () => rankedList.reduce((sum, r) => sum + r.lessonsCount, 0),
    [rankedList]
  );
  const overallAvgExam = useMemo(() => {
    const withExams = rankedList.filter((r) => r.examCount > 0);
    if (withExams.length === 0) return 0;
    return Math.round(
      withExams.reduce((sum, r) => sum + r.avgExamPct, 0) / withExams.length
    );
  }, [rankedList]);

  const topXP = rankedList[0]?.student.points || 0;

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="p-6 md:p-7 rounded-3xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/60 border border-amber-500/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold mb-2">
            <Trophy className="w-3.5 h-3.5" />
            <span>Akademiya Chempionlari Reytingi</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            O&apos;quvchilar Reytingi (Leaderboard)
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            XP ballari, imtihon o&apos;rtacha natijalari va yakunlangan darslar bo&apos;yicha jonli jadval
          </p>
        </div>

        <button
          onClick={() => onNavigate('students')}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 self-start md:self-center shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Ro&apos;yxatdan o&apos;tish</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 font-semibold block">Ishtirokchilar</span>
            <span className="text-2xl font-black text-white font-mono">{rankedList.length}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-amber-400 font-semibold block">Eng yuqori XP</span>
            <span className="text-2xl font-black text-amber-300 font-mono">{topXP}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Star className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-emerald-400 font-semibold block">O&apos;rtacha imtihon</span>
            <span className="text-2xl font-black text-emerald-300 font-mono">{overallAvgExam}%</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-cyan-400 font-semibold block">Jami darslar</span>
            <span className="text-2xl font-black text-cyan-300 font-mono">{totalLessonsCompleted}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="O'quvchi ismini qidirish..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">Barcha kurslar</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.title}
              </option>
            ))}
          </select>

          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
            {[
              { id: 'points' as SortKey, label: 'XP ball' },
              { id: 'examAvg' as SortKey, label: "Imtihon %" },
              { id: 'lessons' as SortKey, label: 'Darslar' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSortBy(opt.id)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  sortBy === opt.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {!loading && students.length === 0 ? (
        <div className="p-10 rounded-3xl bg-slate-900/90 border border-dashed border-amber-500/40 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center mx-auto">
            <Crown className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-white">
            1-o&apos;rin sizni kutmoqda!
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            Hali birorta o&apos;quvchi ro&apos;yxatdan o&apos;tmagan. O&apos;zingizni qo&apos;shing, darslarni yakunlang va testlardan yuqori natija olib reytingda 1-o&apos;rinni egallang!
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => onNavigate('students')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Birinchi bo&apos;lib yozilish</span>
            </button>
            <button
              onClick={() => onNavigate('campus3d')}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>3D Akademiyani ko&apos;rish</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {top3.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              {/* 2nd Place */}
              {top3[1] ? (
                <div className="order-2 md:order-1 p-5 rounded-3xl bg-gradient-to-b from-slate-800/80 to-slate-950 border border-slate-400/40 text-center space-y-2.5 shadow-xl">
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-300/20 border border-slate-300/40 text-slate-200 text-[11px] font-bold">
                    <Medal className="w-3.5 h-3.5" />
                    <span>2-O&apos;RIN • KUMUSH</span>
                  </div>
                  <img
                    src={top3[1].student.photo}
                    alt={top3[1].student.firstName}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-300 mx-auto"
                  />
                  <div>
                    <div className="font-black text-white text-sm">
                      {top3[1].student.firstName} {top3[1].student.lastName}
                    </div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">
                      {top3[1].student.selectedCourse}
                    </div>
                  </div>
                  <div className="text-xl font-black text-slate-200 font-mono">
                    {top3[1].student.points} XP
                  </div>
                  <div className="flex justify-center gap-3 text-[11px] text-slate-400 font-mono">
                    <span>Imtihon: {top3[1].avgExamPct}%</span>
                    <span>•</span>
                    <span>Dars: {top3[1].lessonsCount}</span>
                  </div>
                </div>
              ) : (
                <div className="hidden md:block order-1" />
              )}

              {/* 1st Place */}
              <div className="order-1 md:order-2 p-6 rounded-3xl bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-950 border-2 border-amber-400/60 text-center space-y-3 shadow-2xl shadow-amber-500/15 md:pb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">
                  <Crown className="w-4 h-4" />
                  <span>1-O&apos;RIN • OLTIN</span>
                </div>
                <img
                  src={top3[0].student.photo}
                  alt={top3[0].student.firstName}
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-amber-400 mx-auto shadow-lg"
                />
                <div>
                  <div className="font-black text-white text-base">
                    {top3[0].student.firstName} {top3[0].student.lastName}
                  </div>
                  <div className="text-xs text-amber-200/80 line-clamp-1">
                    {top3[0].student.selectedCourse}
                  </div>
                </div>
                <div className="text-3xl font-black text-amber-400 font-mono">
                  {top3[0].student.points} XP
                </div>
                <div className="flex justify-center gap-3 text-xs text-slate-300 font-mono">
                  <span>Imtihon: {top3[0].avgExamPct}%</span>
                  <span>•</span>
                  <span>Dars: {top3[0].lessonsCount}</span>
                </div>
              </div>

              {/* 3rd Place */}
              {top3[2] ? (
                <div className="order-3 p-5 rounded-3xl bg-gradient-to-b from-orange-950/50 to-slate-950 border border-orange-500/40 text-center space-y-2.5 shadow-xl">
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-300 text-[11px] font-bold">
                    <Medal className="w-3.5 h-3.5" />
                    <span>3-O&apos;RIN • BRONZA</span>
                  </div>
                  <img
                    src={top3[2].student.photo}
                    alt={top3[2].student.firstName}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-orange-400 mx-auto"
                  />
                  <div>
                    <div className="font-black text-white text-sm">
                      {top3[2].student.firstName} {top3[2].student.lastName}
                    </div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">
                      {top3[2].student.selectedCourse}
                    </div>
                  </div>
                  <div className="text-xl font-black text-orange-300 font-mono">
                    {top3[2].student.points} XP
                  </div>
                  <div className="flex justify-center gap-3 text-[11px] text-slate-400 font-mono">
                    <span>Imtihon: {top3[2].avgExamPct}%</span>
                    <span>•</span>
                    <span>Dars: {top3[2].lessonsCount}</span>
                  </div>
                </div>
              ) : (
                <div className="hidden md:block order-3" />
              )}
            </div>
          )}

          {/* Full Ranking Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-semibold uppercase text-[11px] tracking-wider">
                    <th className="p-3.5">#</th>
                    <th className="p-3.5">O&apos;quvchi</th>
                    <th className="p-3.5">Kurs</th>
                    <th className="p-3.5">Joylashuv</th>
                    <th className="p-3.5">Imtihon</th>
                    <th className="p-3.5">Darslar</th>
                    <th className="p-3.5">XP Ball</th>
                    <th className="p-3.5 text-right">Unvon</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {rankedList.length > 0 ? (
                    rankedList.map((entry, idx) => {
                      const room = ROOM_MAP[entry.student.location || 'entering'];
                      return (
                        <tr key={entry.student.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-3.5 font-mono font-black">
                            {idx === 0 ? (
                              <span className="text-amber-400">🥇 1</span>
                            ) : idx === 1 ? (
                              <span className="text-slate-200">🥈 2</span>
                            ) : idx === 2 ? (
                              <span className="text-orange-300">🥉 3</span>
                            ) : (
                              <span className="text-slate-400">{idx + 1}</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={entry.student.photo}
                                alt={entry.student.firstName}
                                className="w-8 h-8 rounded-xl object-cover border border-slate-700"
                              />
                              <div>
                                <div className="font-bold text-white">
                                  {entry.student.firstName} {entry.student.lastName}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {entry.student.level} • {entry.student.grade}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 text-slate-300 max-w-[190px] truncate">
                            {entry.student.selectedCourse}
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${room.badgeCls}`}
                            >
                              <MapPin className="w-3 h-3" />
                              {room.shortLabel}
                              {entry.student.seatNumber ? ` #${entry.student.seatNumber}` : ''}
                            </span>
                          </td>
                          <td className="p-3.5 font-mono">
                            <span
                              className={`font-bold ${
                                entry.avgExamPct >= 70
                                  ? 'text-emerald-400'
                                  : entry.examCount > 0
                                  ? 'text-amber-400'
                                  : 'text-slate-500'
                              }`}
                            >
                              {entry.examCount > 0 ? `${entry.avgExamPct}%` : '—'}
                            </span>
                            {entry.examCount > 0 && (
                              <span className="text-[10px] text-slate-500 ml-1">
                                ({entry.examCount})
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 font-mono text-cyan-300 font-bold">
                            {entry.lessonsCount} ta
                          </td>
                          <td className="p-3.5 font-mono text-amber-400 font-black">
                            {entry.student.points || 0} XP
                          </td>
                          <td className="p-3.5 text-right">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${entry.tier.cls}`}
                            >
                              {entry.tier.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500 text-xs">
                        Qidiruv bo&apos;yicha o&apos;quvchi topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
