import React, { useState, useEffect } from 'react';
import { Teacher, Course } from '../types/campus';
import {
  getTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getCourses,
} from '../services/api';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import {
  GraduationCap,
  UserPlus,
  Search,
  Edit,
  Trash2,
  Phone,
  BookOpen,
  Award,
  Users,
  Eye,
  X,
  Mail,
  Sparkles,
} from 'lucide-react';

export const TeachersView: React.FC = () => {
  const { t } = useThemeLanguage();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [viewingTeacher, setViewingTeacher] = useState<Teacher | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '+998 ',
    subject: '',
    experienceYears: '5',
    bio: '',
    photo: '',
    email: '',
    assignedCourses: [] as string[],
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [tchs, crss] = await Promise.all([getTeachers(), getCourses()]);
      setTeachers(tchs);
      setCourses(crss);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredTeachers = teachers.filter((tch) => {
    const q = searchQuery.toLowerCase();
    return (
      tch.firstName.toLowerCase().includes(q) ||
      tch.lastName.toLowerCase().includes(q) ||
      tch.subject.toLowerCase().includes(q) ||
      tch.phone.includes(q)
    );
  });

  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setFormData({
      firstName: '',
      lastName: '',
      phone: '+998 ',
      subject: courses[0]?.title || 'Python Dasturlash & Backend',
      experienceYears: '5',
      bio: '',
      photo: '',
      email: '',
      assignedCourses: courses[0] ? [courses[0].id] : [],
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tch: Teacher) => {
    setEditingTeacher(tch);
    setFormData({
      firstName: tch.firstName,
      lastName: tch.lastName,
      phone: tch.phone,
      subject: tch.subject,
      experienceYears: tch.experienceYears.toString(),
      bio: tch.bio,
      photo: '',
      email: tch.email || '',
      assignedCourses: tch.assignedCourses || [],
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.phone.trim()) {
      alert("Iltimos, ism, familiya va telefon raqamini to'ldiring!");
      return;
    }

    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject,
        experienceYears: parseInt(formData.experienceYears) || 3,
        experienceText: `${formData.experienceYears || 3} yillik sohaviy tajriba`,
        bio: formData.bio,
        photo: '',
        email: formData.email,
        assignedCourses: formData.assignedCourses,
      };

      if (editingTeacher) {
        const updated = await updateTeacher(editingTeacher.id, payload);
        setTeachers((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const created = await createTeacher(payload);
        setTeachers((prev) => [...prev, created]);
      }

      setIsModalOpen(false);
      setEditingTeacher(null);
    } catch (err: any) {
      alert(err.message || 'Xatolik yuz berdi');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`${name} ni ro'yxatdan o'chirishni tasdiqlaysizmi?`)) return;
    try {
      await deleteTeacher(id);
      setTeachers((prev) => prev.filter((t) => t.id !== id));
      if (viewingTeacher?.id === id) setViewingTeacher(null);
    } catch (e: any) {
      alert(e.message || "O'chirishda xatolik");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-indigo-400" />
            <span>{t.teachers.title}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t.teachers.subtitle} (CAMPUS AI ACADEMY, Oltinko'l)
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.teachers.addTeacher}</span>
        </button>
      </div>

      {/* Search Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="O'qituvchi ismi, fani yoki telefon bo'yicha qidirish..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="text-xs text-slate-400 font-medium">
          Jami: <span className="font-bold text-white">{teachers.length} ta</span> ustoz
        </div>
      </div>

      {/* Teachers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTeachers.map((tch) => {
          const isReceptionist = tch.role === 'receptionist';
          const fullName = `${tch.firstName} ${tch.lastName}`.trim();
          return (
            <div
              key={tch.id}
              className={`p-5 rounded-3xl bg-slate-900/90 border transition-all flex flex-col justify-between group shadow-xl ${
                isReceptionist
                  ? 'border-amber-500/30 hover:border-amber-400/60'
                  : 'border-slate-800 hover:border-indigo-500/50'
              }`}
            >
              <div>
                {/* Role Badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      isReceptionist
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                    }`}
                  >
                    {tch.position || (isReceptionist ? 'Qabul qiluvchi' : 'Ustoz')}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Faol
                  </span>
                </div>

                {/* Header: Monogram Badge, Name & Subject (No teacher photos) */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center font-black text-2xl shrink-0 shadow-md transition-colors ${
                      isReceptionist
                        ? 'bg-gradient-to-br from-amber-500/20 to-orange-600/20 border-amber-500/40 text-amber-300 group-hover:border-amber-400'
                        : 'bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border-indigo-500/40 text-cyan-300 group-hover:border-indigo-400'
                    }`}
                  >
                    {(tch.firstName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-black text-white text-lg group-hover:text-indigo-300 transition-colors">
                      {fullName}
                    </h3>
                    <div
                      className={`text-xs font-bold mt-0.5 ${
                        isReceptionist ? 'text-amber-300' : 'text-cyan-400'
                      }`}
                    >
                      {tch.subject}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {tch.phone}
                    </div>
                  </div>
                </div>

                {/* Specialty Tags */}
                {tch.specialties && tch.specialties.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {tch.specialties.map((sp) => (
                      <span
                        key={sp}
                        className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] font-semibold text-slate-300"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bio snippet */}
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-4">
                  {tch.bio || tch.experienceText}
                </p>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs mb-4">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Tajriba:</span>
                    <span className="font-bold text-indigo-300 font-mono">
                      {tch.experienceYears} yil
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">
                      {isReceptionist ? 'Mas\'uliyat:' : 'Talabalar:'}
                    </span>
                    <span className="font-bold text-emerald-400 font-mono">
                      {isReceptionist ? 'Qabul bo\'limi' : `${tch.assignedStudentsCount} ta`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => setViewingTeacher(tch)}
                  className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Batafsil</span>
                </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(tch)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-colors"
                  title="Tahrirlash"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(tch.id, fullName)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors"
                  title="O'chirish"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* ADD / EDIT TEACHER MODAL */}
      {/* ========================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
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
                  {editingTeacher ? t.teachers.editTeacher : t.teachers.addTeacher}
                </h3>
                <p className="text-xs text-slate-400">
                  Akademiya o'qituvchilar tarkibiga mutaxassis biriktirish
                </p>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Ism *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Masalan: Nurasyit"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Familiya</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Ixtiyoriy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <label className="font-semibold text-slate-300 block mb-1">Ish Tajribasi (Yil)</label>
                  <input
                    type="number"
                    min="1"
                    max="40"
                    value={formData.experienceYears}
                    onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Mutaxassislik Fani *</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Robototexnika, Python, Dizayn..."
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Qisqa Tarjimai Hol (Bio)</label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Tajribasi, sertifikatlari va yutuqlari..."
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/30"
                >
                  {editingTeacher ? 'Saqlash' : "O'qituvchini Qo'shish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW TEACHER DETAILS MODAL */}
      {/* ========================================================= */}
      {viewingTeacher && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setViewingTeacher(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pb-4 border-b border-slate-800">
              <div
                className={`w-20 h-20 rounded-2xl border-2 mx-auto mb-3 shadow-xl flex items-center justify-center font-black text-3xl ${
                  viewingTeacher.role === 'receptionist'
                    ? 'bg-gradient-to-br from-amber-500/20 to-orange-600/20 border-amber-500/50 text-amber-300'
                    : 'bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border-indigo-500/50 text-cyan-300'
                }`}
              >
                {(viewingTeacher.firstName || 'U').charAt(0).toUpperCase()}
              </div>
              <h3 className="text-lg font-black text-white">
                {viewingTeacher.firstName} {viewingTeacher.lastName}
              </h3>
              <p className="text-xs text-cyan-400 font-semibold mt-0.5">
                {viewingTeacher.subject}
              </p>
            </div>

            <div className="py-4 space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400">Telefon:</span>
                <span className="font-mono text-white font-bold">{viewingTeacher.phone}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400">Tajriba:</span>
                <span className="text-white font-medium">{viewingTeacher.experienceYears} yil</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950">
                <span className="text-slate-400">Biriktirilgan talabalar:</span>
                <span className="text-emerald-400 font-bold">{viewingTeacher.assignedStudentsCount} ta</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 text-slate-300">
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">Tarjimai hol:</span>
                <p className="leading-relaxed">{viewingTeacher.bio}</p>
              </div>
            </div>

            <button
              onClick={() => setViewingTeacher(null)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs"
            >
              Yopish
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
