import React, { useState, useEffect } from 'react';
import { Student, Course, KnowledgeLevel } from '../types/campus';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getCourses,
} from '../services/api';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  Award,
  Phone,
  Calendar,
  Sparkles,
  X,
  GraduationCap,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { ROOM_MAP } from '../constants/campusRooms';

interface StudentsViewProps {
  onStudentsCountChange?: (count: number) => void;
}

export const StudentsView: React.FC<StudentsViewProps> = ({ onStudentsCountChange }) => {
  const { t } = useThemeLanguage();
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [selectedLevelFilter, setSelectedLevelFilter] = useState('ALL');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '+998 ',
    age: '16',
    grade: '10-sinf',
    selectedCourse: '',
    courseId: '',
    level: 'EASY' as KnowledgeLevel,
    photo: '',
    address: "Oltinko'l tumani",
    notes: '',
    parentName: '',
    parentPhone: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [stds, crss] = await Promise.all([getStudents(), getCourses()]);
      setStudents(stds);
      setCourses(crss);
      onStudentsCountChange?.(stds.length);
      if (crss.length > 0 && !formData.selectedCourse) {
        setFormData((prev) => ({
          ...prev,
          selectedCourse: crss[0].title,
          courseId: crss[0].id,
        }));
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

  // Filtered Students
  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      s.firstName.toLowerCase().includes(q) ||
      s.lastName.toLowerCase().includes(q) ||
      s.phone.includes(q);

    const matchCourse =
      selectedCourseFilter === 'ALL' ||
      s.courseId === selectedCourseFilter ||
      s.selectedCourse === selectedCourseFilter;

    const matchLevel =
      selectedLevelFilter === 'ALL' || s.level === selectedLevelFilter;

    return matchSearch && matchCourse && matchLevel;
  });

  // Automatic Statistics
  const totalStudents = students.length;
  const easyCount = students.filter((s) => s.level === 'EASY').length;
  const mediumCount = students.filter((s) => s.level === 'MEDIUM').length;
  const hardCount = students.filter((s) => s.level === 'HARD').length;

  const handleOpenAdd = () => {
    setFormData({
      firstName: '',
      lastName: '',
      phone: '+998 ',
      age: '16',
      grade: '10-sinf',
      selectedCourse: courses[0]?.title || 'Python Dasturlash Asoslari va Algoritmlar',
      courseId: courses[0]?.id || 'crs-python',
      level: 'EASY',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      address: "Oltinko'l tumani",
      notes: '',
      parentName: '',
      parentPhone: '',
    });
    setEditingStudent(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (s: Student) => {
    setEditingStudent(s);
    setFormData({
      firstName: s.firstName,
      lastName: s.lastName,
      phone: s.phone,
      age: s.age.toString(),
      grade: s.grade,
      selectedCourse: s.selectedCourse,
      courseId: s.courseId,
      level: s.level,
      photo: s.photo,
      address: s.address || "Oltinko'l tumani",
      notes: s.notes || '',
      parentName: s.parentName || '',
      parentPhone: s.parentPhone || '',
    });
    setIsAddModalOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.phone.trim()) {
      alert("Iltimos, ism, familiya va telefon raqamini to'ldiring!");
      return;
    }

    try {
      const selectedC = courses.find((c) => c.title === formData.selectedCourse || c.id === formData.courseId);

      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim(),
        age: parseInt(formData.age) || 16,
        grade: formData.grade,
        selectedCourse: selectedC ? selectedC.title : formData.selectedCourse,
        courseId: selectedC ? selectedC.id : 'crs-python',
        level: formData.level,
        photo: formData.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        address: formData.address,
        notes: formData.notes,
        parentName: formData.parentName.trim(),
        parentPhone: formData.parentPhone.trim(),
      };

      if (editingStudent) {
        const updated = await updateStudent(editingStudent.id, payload);
        setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      } else {
        const created = await createStudent(payload);
        setStudents((prev) => {
          const next = [created, ...prev];
          onStudentsCountChange?.(next.length);
          return next;
        });
      }

      setIsAddModalOpen(false);
      setEditingStudent(null);
    } catch (err: any) {
      alert(err.message || 'Xatolik yuz berdi');
    }
  };

  const handleDeleteStudent = async (id: string, name: string) => {
    if (!confirm(`${name} ni ro'yxatdan o'chirishni tasdiqlaysizmi?`)) return;
    try {
      await deleteStudent(id);
      setStudents((prev) => {
        const next = prev.filter((s) => s.id !== id);
        onStudentsCountChange?.(next.length);
        return next;
      });
      if (viewingStudent?.id === id) setViewingStudent(null);
    } catch (e: any) {
      alert(e.message || "O'chirishda xatolik");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            <span>{t.students.title}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t.students.subtitle} (Andijon viloyati, Oltinko'l)
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.students.addStudent}</span>
        </button>
      </div>

      {/* Automatic Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">Jami Talabalar</span>
            <span className="text-xl sm:text-2xl font-black text-white font-mono mt-0.5 block">
              {totalStudents}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-emerald-400 block">EASY — Boshlang'ich</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-300 font-mono mt-0.5 block">
              {easyCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-amber-400 block">MEDIUM — O'rta</span>
            <span className="text-xl sm:text-2xl font-black text-amber-300 font-mono mt-0.5 block">
              {mediumCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-purple-400 block">HARD — Ilg'or</span>
            <span className="text-xl sm:text-2xl font-black text-purple-300 font-mono mt-0.5 block">
              {hardCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.students.searchPlaceholder}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          {/* Course Filter */}
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">Barcha kurslar ({courses.length})</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.title}
              </option>
            ))}
          </select>

          {/* Level Filter */}
          <select
            value={selectedLevelFilter}
            onChange={(e) => setSelectedLevelFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">Barcha darajalar</option>
            <option value="EASY">EASY — Boshlang'ich</option>
            <option value="MEDIUM">MEDIUM — O'rta</option>
            <option value="HARD">HARD — Ilg'or</option>
          </select>
        </div>
      </div>

      {/* Students Table / Directory */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-semibold uppercase text-[11px] tracking-wider">
                <th className="p-3.5">Talaba</th>
                <th className="p-3.5">Telefon</th>
                <th className="p-3.5">Sinf / Yosh</th>
                <th className="p-3.5">Tanlangan Kurs</th>
                <th className="p-3.5">Bilim Darajasi</th>
                <th className="p-3.5">Ball (XP)</th>
                <th className="p-3.5">A'zo bo'lgan</th>
                <th className="p-3.5 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Name & Avatar */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={s.photo}
                          alt={s.firstName}
                          className="w-9 h-9 rounded-xl object-cover border border-slate-700 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-white text-xs sm:text-sm">
                            {s.firstName} {s.lastName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            ID: {s.id.slice(-6)}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="p-3.5 font-mono text-slate-300 whitespace-nowrap">
                      {s.phone}
                    </td>

                    {/* Grade & Age */}
                    <td className="p-3.5 text-slate-300">
                      <span>{s.grade}</span>
                      <span className="text-slate-500 text-[11px] ml-1.5">({s.age} yosh)</span>
                    </td>

                    {/* Course */}
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold line-clamp-1 max-w-[200px]">
                        {s.selectedCourse}
                      </span>
                    </td>

                    {/* Knowledge Level Badge */}
                    <td className="p-3.5">
                      {s.level === 'EASY' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                          EASY (Boshlang'ich)
                        </span>
                      )}
                      {s.level === 'MEDIUM' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                          MEDIUM (O'rta)
                        </span>
                      )}
                      {s.level === 'HARD' && (
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold">
                          HARD (Ilg'or)
                        </span>
                      )}
                    </td>

                    {/* Points */}
                    <td className="p-3.5 font-mono font-bold text-amber-400">
                      {s.points} XP
                    </td>

                    {/* Enrolled date */}
                    <td className="p-3.5 text-slate-400 text-[11px] font-mono whitespace-nowrap">
                      {s.enrollmentDate}
                    </td>

                    {/* Action buttons */}
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingStudent(s)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                          title="Profilni ko'rish"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(s)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-colors"
                          title="Tahrirlash"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(s.id, `${s.firstName} ${s.lastName}`)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors"
                          title="O'chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-10 text-center">
                    {students.length === 0 && !loading ? (
                      <div className="max-w-md mx-auto space-y-2.5">
                        <div className="text-sm font-bold text-white">
                          Hali o&apos;quvchi ro&apos;yxatdan o&apos;tmagan
                        </div>
                        <p className="text-xs text-slate-400">
                          Oldingi tayyor o&apos;quvchilar o&apos;chirildi. Birinchi o&apos;quvchini qo&apos;shsangiz, u avtomatik 3D Akademiyaga kiradi va Reytingda ko&apos;rinadi!
                        </p>
                        <button
                          type="button"
                          onClick={handleOpenAdd}
                          className="mt-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Birinchi o&apos;quvchini qo&apos;shish</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-500 text-xs">{t.students.noStudentsFound}</span>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ADD / EDIT STUDENT MODAL */}
      {/* ========================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {editingStudent ? t.students.editStudent : t.students.addStudent}
                </h3>
                <p className="text-xs text-slate-400">
                  Oltinko'l filiali talabalar bazasiga ma'lumot kiritish
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Ism *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Masalan: Muslimbek"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Familiya *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Masalan: Aliyev"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Telefon raqam *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
                    placeholder="+998 90 123 45 67"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Yosh</label>
                  <input
                    type="number"
                    min="8"
                    max="65"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Sinf / Bosqich</label>
                  <input
                    type="text"
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    placeholder="10-sinf / Talaba"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Tanlangan Kurs</label>
                  <select
                    value={formData.selectedCourse}
                    onChange={(e) => setFormData({ ...formData, selectedCourse: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.icon} {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Bilim Darajasi</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value as KnowledgeLevel })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="EASY">EASY — Boshlang'ich (Beginner)</option>
                    <option value="MEDIUM">MEDIUM — O'rta (Intermediate)</option>
                    <option value="HARD">HARD — Ilg'or (Advanced)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Profil Rasmi (URL)</label>
                <input
                  type="text"
                  value={formData.photo}
                  onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Yashash Manzili</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Oltinko'l tumani, Bo'ston MFY..."
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Qo'shimcha Izoh</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Qobiliyati, qiziqishi yoki maktabi..."
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                <div>
                  <span className="font-bold text-cyan-300 block">
                    Ota-ona ma'lumotlari (ixtiyoriy)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Oldindan to'ldirilmagan — ota-onalar o'zlari kiritishi mumkin
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={formData.parentName}
                    onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    placeholder="Ota-ona ismi (o'zi kiritadi)"
                  />
                  <input
                    type="text"
                    value={formData.parentPhone}
                    onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                    placeholder="+998 __ ___ __ __"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/30"
                >
                  {editingStudent ? 'O\'zgarishlarni Saqlash' : 'Talabani Ro\'yxatga Olish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW STUDENT PROFILE CARD MODAL */}
      {/* ========================================================= */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setViewingStudent(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pb-5 border-b border-slate-800">
              <img
                src={viewingStudent.photo}
                alt={viewingStudent.firstName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-500/50 mx-auto mb-3 shadow-xl"
              />
              <h3 className="text-lg font-black text-white">
                {viewingStudent.firstName} {viewingStudent.lastName}
              </h3>
              <p className="text-xs text-indigo-400 font-semibold mt-0.5">
                {viewingStudent.selectedCourse}
              </p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-[10px] border border-indigo-500/30">
                  {viewingStudent.level} DARAJA
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] border border-amber-500/30 font-bold">
                  {viewingStudent.points} XP
                </span>
              </div>
            </div>

            <div className="py-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-cyan-400" />
                  Telefon:
                </span>
                <span className="font-mono font-bold text-white">{viewingStudent.phone}</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                  Sinf / Yosh:
                </span>
                <span className="text-white font-medium">{viewingStudent.grade} ({viewingStudent.age} yosh)</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  A'zo bo'lgan sana:
                </span>
                <span className="font-mono text-white">{viewingStudent.enrollmentDate}</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  Manzil:
                </span>
                <span className="text-white font-medium">{viewingStudent.address || "Oltinko'l tumani"}</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Akademiyadagi joyi:
                </span>
                <span className="text-cyan-300 font-semibold">
                  {ROOM_MAP[viewingStudent.location || 'entering'].shortLabel}
                  {viewingStudent.seatNumber ? ` • ${viewingStudent.seatNumber}-parta` : ''}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="text-[10px] text-cyan-400 uppercase font-bold block mb-1">
                  Ota-ona ma'lumoti:
                </span>
                {viewingStudent.parentName || viewingStudent.parentPhone ? (
                  <div className="flex items-center justify-between text-white">
                    <span className="font-medium">{viewingStudent.parentName || '—'}</span>
                    <span className="font-mono text-slate-300">{viewingStudent.parentPhone || ''}</span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">
                    Hali kiritilmagan — ota-onalar shaxsiy kabinetdan o'zlari kiritishi mumkin.
                  </p>
                )}
              </div>

              {viewingStudent.notes && (
                <div className="p-2.5 rounded-xl bg-slate-950 text-slate-300">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Izoh:</span>
                  <p className="leading-relaxed">{viewingStudent.notes}</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setViewingStudent(null)}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
