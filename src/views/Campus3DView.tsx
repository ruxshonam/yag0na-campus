import React, { useEffect, useMemo, useState } from 'react';
import { Campus3DScene } from '../components/Campus3DScene';
import { Student, Course, StudentLocation, SeatPosture } from '../types/campus';
import { getStudents, getCourses, updateStudent } from '../services/api';
import {
  CAMPUS_ROOMS,
  ROOM_MAP,
  POSTURE_OPTIONS,
  POSTURE_MAP,
  CLASSROOM_DESKS,
} from '../constants/campusRooms';
import {
  Box,
  Users,
  MapPin,
  Armchair,
  UserPlus,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Monitor,
  Footprints,
  Coffee,
  Eye,
} from 'lucide-react';

interface Campus3DViewProps {
  onNavigate: (view: string) => void;
  onStudentsCountChange?: (count: number) => void;
}

export const Campus3DView: React.FC<Campus3DViewProps> = ({
  onNavigate,
  onStudentsCountChange,
}) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewWalkers, setPreviewWalkers] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [stds, crss] = await Promise.all([getStudents(), getCourses()]);
      setStudents(stds);
      setCourses(crss);
      onStudentsCountChange?.(stds.length);

      if (stds.length === 0) {
        setPreviewWalkers(true);
        setSelectedStudentId('');
      } else {
        setSelectedStudentId((prev) =>
          prev && stds.some((s) => s.id === prev) ? prev : stds[0].id
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2800);
  };

  const handleUpdatePlacement = async (
    studentId: string,
    patch: { location?: StudentLocation; seatNumber?: number | null; posture?: SeatPosture }
  ) => {
    setSaving(true);
    try {
      const updates: Partial<Student> = {
        ...patch,
        seatNumber: patch.seatNumber === null ? undefined : patch.seatNumber,
        lastSeenAt: new Date().toISOString(),
      };
      const updated = await updateStudent(studentId, updates);
      setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showToast(`${updated.firstName} holati yangilandi!`);
    } catch (err: any) {
      showToast(err.message || 'Yangilashda xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleDeskClick = (seatNumber: number, room: StudentLocation) => {
    const occupant = students.find((s) => s.seatNumber === seatNumber);
    if (occupant) {
      setSelectedStudentId(occupant.id);
      return;
    }
    if (!selectedStudent) return;
    handleUpdatePlacement(selectedStudent.id, {
      seatNumber,
      location: room,
      posture: 'working_pc',
    });
  };

  const counts = useMemo(() => {
    const sitting = students.filter(
      (s) => s.posture === 'sitting_focused' || s.posture === 'working_pc'
    ).length;
    const entering = students.filter((s) => (s.location || 'entering') === 'entering').length;
    const reception = students.filter((s) => s.location === 'reception').length;
    const courtyard = students.filter(
      (s) => s.location === 'courtyard' || s.posture === 'break'
    ).length;
    return { total: students.length, sitting, entering, reception, courtyard };
  }, [students]);

  const leftDesks = CLASSROOM_DESKS.filter((d) => d.room === 'robotics_room');
  const rightDesks = CLASSROOM_DESKS.filter((d) => d.room === 'web_canva_room');

  const courseTitleMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of courses) map[c.id] = c.title;
    return map;
  }, [courses]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <Box className="w-6 h-6 text-cyan-400" />
            <span>3D Campus AI Academy & Jonli Joylashuv</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            O&apos;quvchilarning darvozadan kirishi, darsda qanday o&apos;tirgani va akademiya bo&apos;ylab qayerda yurganini jonli kuzating
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={loadData}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>

          <button
            onClick={() => setPreviewWalkers((p) => !p)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              previewWalkers
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{previewWalkers ? "Demo kirish: Yoqilgan" : "Demo kirish ko'rish"}</span>
          </button>

          <button
            onClick={() => onNavigate('students')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>O&apos;quvchi qo&apos;shish</span>
          </button>
        </div>
      </div>

      {/* 3D Interactive Scene Viewport (clean container, no backdrop-blur overlays) */}
      <div className="rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
        <Campus3DScene
          students={students}
          previewWalkers={previewWalkers}
          onTogglePreviewWalkers={() => setPreviewWalkers((p) => !p)}
          onSelectStudent={(id) => {
            setSelectedStudentId(id);
            showToast("O'quvchi tanlandi — pastda holatini o'zgartirishingiz mumkin");
          }}
        />
      </div>

      {/* Quick Live Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
            <span>Jami o&apos;quvchi</span>
            <Users className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-black text-white font-mono mt-1">{counts.total}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-emerald-400 text-[11px] font-semibold">
            <span>Darsda o&apos;tiribdi</span>
            <Monitor className="w-3.5 h-3.5" />
          </div>
          <div className="text-xl font-black text-emerald-300 font-mono mt-1">{counts.sitting}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-cyan-400 text-[11px] font-semibold">
            <span>Kiryapti</span>
            <Footprints className="w-3.5 h-3.5" />
          </div>
          <div className="text-xl font-black text-cyan-300 font-mono mt-1">{counts.entering}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-amber-400 text-[11px] font-semibold">
            <span>Qabulxonada</span>
            <MapPin className="w-3.5 h-3.5" />
          </div>
          <div className="text-xl font-black text-amber-300 font-mono mt-1">{counts.reception}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-lime-400 text-[11px] font-semibold">
            <span>Hovlida / Tanaffus</span>
            <Coffee className="w-3.5 h-3.5" />
          </div>
          <div className="text-xl font-black text-lime-300 font-mono mt-1">{counts.courtyard}</div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Empty State when 0 real students exist */}
      {!loading && students.length === 0 ? (
        <div className="p-8 rounded-3xl bg-slate-900/90 border border-dashed border-cyan-500/40 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 flex items-center justify-center mx-auto">
            <Sparkles className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-black text-white">
            Hali haqiqiy o&apos;quvchi ro&apos;yxatdan o&apos;tmagan
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Oldingi barcha tayyor o&apos;quvchilar o&apos;chirildi. Yuqoridagi 3D sahnadagi harakat — faqat namoyish uchun (&quot;Demo kirish ko&apos;rish&quot;). Birinchi o&apos;quvchini qo&apos;shsangiz, u avtomatik ravishda 3D darvozadan kirib, o&apos;z partasiga boradi!
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('students')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-slate-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Birinchi o&apos;quvchini ro&apos;yxatga olish</span>
            </button>
          </div>
        </div>
      ) : (
        /* Live Student Placement Controller */
        selectedStudent && (
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-indigo-500/30 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <img
                  src={selectedStudent.photo}
                  alt={selectedStudent.firstName}
                  className="w-11 h-11 rounded-2xl object-cover border border-indigo-500/40"
                />
                <div>
                  <div className="text-sm font-black text-white">
                    {selectedStudent.firstName} {selectedStudent.lastName}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {courseTitleMap[selectedStudent.courseId] || selectedStudent.selectedCourse} •{' '}
                    {selectedStudent.seatNumber
                      ? `${selectedStudent.seatNumber}-parta`
                      : 'Parta belgilanmagan'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 font-semibold">O&apos;quvchi:</span>
                <select
                  value={selectedStudent.id}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-cyan-500"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.firstName} {s.lastName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
              {/* Location Selector */}
              <div className="space-y-2">
                <label className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Qayerda yurgani (Xona / Hudud)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CAMPUS_ROOMS.map((room) => {
                    const active = (selectedStudent.location || 'entering') === room.id;
                    return (
                      <button
                        key={room.id}
                        disabled={saving}
                        onClick={() =>
                          handleUpdatePlacement(selectedStudent.id, {
                            location: room.id,
                            posture:
                              room.id === 'entering'
                                ? 'walking'
                                : room.id === 'courtyard'
                                ? 'break'
                                : room.id === 'absent'
                                ? 'absent'
                                : selectedStudent.posture || 'sitting_focused',
                          })
                        }
                        className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                          active
                            ? `${room.badgeCls} ring-1 ring-current`
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        {room.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Posture Selector */}
              <div className="space-y-2">
                <label className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <Armchair className="w-3.5 h-3.5" />
                  <span>Darsda qanday o&apos;tirgani (Holati)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {POSTURE_OPTIONS.map((p) => {
                    const active = (selectedStudent.posture || 'walking') === p.id;
                    return (
                      <button
                        key={p.id}
                        disabled={saving}
                        onClick={() =>
                          handleUpdatePlacement(selectedStudent.id, { posture: p.id })
                        }
                        className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                          active
                            ? `${p.badgeCls} ring-1 ring-current`
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        {p.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Seat Number Selector */}
              <div className="space-y-2">
                <label className="font-bold text-purple-300 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Parta raqami (1–12)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => {
                    const desk = CLASSROOM_DESKS.find((d) => d.seatNumber === num)!;
                    const active = selectedStudent.seatNumber === num;
                    const takenByOther = students.some(
                      (s) => s.seatNumber === num && s.id !== selectedStudent.id
                    );
                    return (
                      <button
                        key={num}
                        disabled={saving}
                        onClick={() =>
                          handleUpdatePlacement(selectedStudent.id, {
                            seatNumber: num,
                            location: desk.room,
                            posture: 'working_pc',
                          })
                        }
                        className={`w-8 h-8 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'bg-purple-600 border-purple-400 text-white'
                            : takenByOther
                            ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-purple-500/50'
                        }`}
                        title={takenByOther ? 'Band parta' : `${num}-parta`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* 12-Desk Interactive Seating Chart ("Darsda qanday o'tirgani") */}
      <div className="p-5 md:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Armchair className="w-5 h-5 text-indigo-400" />
              <span>Darsxona Partalari Xaritasi (12 ta o&apos;rin)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Partani bosing: band bo&apos;lsa o&apos;quvchini tanlaydi, bo&apos;sh bo&apos;lsa tanlangan o&apos;quvchini o&apos;tkazadi
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Room: Nurasyit */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-sky-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sky-300 text-sm">
                  Robototexnika & Grafik Dizayn xonasi
                </h4>
                <p className="text-[11px] text-slate-400">Ustoz: Nurasyit • 1–6 partalar</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-mono font-bold">
                {students.filter((s) => s.seatNumber && s.seatNumber >= 1 && s.seatNumber <= 6).length}/6 band
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {leftDesks.map((desk) => {
                const occupant = students.find((s) => s.seatNumber === desk.seatNumber);
                const postureInfo = occupant
                  ? POSTURE_MAP[occupant.posture || 'sitting_focused']
                  : null;
                const isSelected = occupant && occupant.id === selectedStudentId;
                return (
                  <button
                    key={desk.seatNumber}
                    onClick={() => handleDeskClick(desk.seatNumber, desk.room)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-950/60 border-sky-400 ring-1 ring-sky-400/50'
                        : occupant
                        ? 'bg-slate-900 border-sky-500/30 hover:border-sky-400/60'
                        : 'bg-slate-900/40 border-dashed border-slate-700 hover:border-sky-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        {desk.seatNumber}-PARTA
                      </span>
                      <Monitor
                        className={`w-3.5 h-3.5 ${occupant ? 'text-sky-400' : 'text-slate-600'}`}
                      />
                    </div>
                    {occupant ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <img
                            src={occupant.photo}
                            alt={occupant.firstName}
                            className="w-6 h-6 rounded-lg object-cover border border-slate-700"
                          />
                          <span className="text-xs font-bold text-white line-clamp-1">
                            {occupant.firstName} {occupant.lastName}
                          </span>
                        </div>
                        {postureInfo && (
                          <span
                            className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${postureInfo.badgeCls}`}
                          >
                            {postureInfo.short}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500 py-1">Bo&apos;sh o&apos;rin</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Room: Ruxshona */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-purple-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-purple-300 text-sm">
                  Canva & Veb Dasturlash xonasi
                </h4>
                <p className="text-[11px] text-slate-400">Ustoz: Ruxshona • 7–12 partalar</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10px] font-mono font-bold">
                {students.filter((s) => s.seatNumber && s.seatNumber >= 7 && s.seatNumber <= 12).length}/6 band
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {rightDesks.map((desk) => {
                const occupant = students.find((s) => s.seatNumber === desk.seatNumber);
                const postureInfo = occupant
                  ? POSTURE_MAP[occupant.posture || 'sitting_focused']
                  : null;
                const isSelected = occupant && occupant.id === selectedStudentId;
                return (
                  <button
                    key={desk.seatNumber}
                    onClick={() => handleDeskClick(desk.seatNumber, desk.room)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-purple-950/60 border-purple-400 ring-1 ring-purple-400/50'
                        : occupant
                        ? 'bg-slate-900 border-purple-500/30 hover:border-purple-400/60'
                        : 'bg-slate-900/40 border-dashed border-slate-700 hover:border-purple-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        {desk.seatNumber}-PARTA
                      </span>
                      <Monitor
                        className={`w-3.5 h-3.5 ${occupant ? 'text-purple-400' : 'text-slate-600'}`}
                      />
                    </div>
                    {occupant ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <img
                            src={occupant.photo}
                            alt={occupant.firstName}
                            className="w-6 h-6 rounded-lg object-cover border border-slate-700"
                          />
                          <span className="text-xs font-bold text-white line-clamp-1">
                            {occupant.firstName} {occupant.lastName}
                          </span>
                        </div>
                        {postureInfo && (
                          <span
                            className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${postureInfo.badgeCls}`}
                          >
                            {postureInfo.short}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500 py-1">Bo&apos;sh o&apos;rin</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Room Location Board ("Qayerda yurgani") */}
      <div className="p-5 md:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="pb-3 border-b border-slate-800">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <MapPin className="w-5 h-5 text-cyan-400" />
            <span>Akademiya Hududlari — Kim Qayerda?</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Har bir xona va hududdagi o&apos;quvchilarning real vaqtdagi joylashuvi
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {CAMPUS_ROOMS.map((room) => {
            const roomStudents = students.filter(
              (s) => (s.location || 'entering') === room.id
            );
            return (
              <div
                key={room.id}
                className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-white">{room.label}</div>
                    {room.teacher && (
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Mas&apos;ul: {room.teacher}
                      </div>
                    )}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${room.badgeCls}`}
                  >
                    {roomStudents.length}
                  </span>
                </div>

                {roomStudents.length > 0 ? (
                  <div className="space-y-1.5">
                    {roomStudents.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSelectedStudentId(s.id)}
                        className="w-full p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-between text-left cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={s.photo}
                            alt={s.firstName}
                            className="w-6 h-6 rounded-lg object-cover shrink-0"
                          />
                          <span className="text-xs text-white font-semibold truncate">
                            {s.firstName} {s.lastName}
                          </span>
                        </div>
                        {s.seatNumber && (
                          <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-1">
                            #{s.seatNumber}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 italic py-2">
                    Hozircha hech kim yo&apos;q
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
