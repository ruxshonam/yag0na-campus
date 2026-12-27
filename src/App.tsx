import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AuthModal } from './components/AuthModal';
import { CertificateModal } from './components/CertificateModal';

import { DashboardView } from './views/DashboardView';
import { StudentsView } from './views/StudentsView';
import { TeachersView } from './views/TeachersView';
import { CoursesView } from './views/CoursesView';
import { Campus3DView } from './views/Campus3DView';
import { RankingView } from './views/RankingView';
import { TekinFlowAIView } from './views/TekinFlowAIView';
import { AITeachersView } from './views/AITeachersView';
import { ExamsView } from './views/ExamsView';
import { StudentProfileView } from './views/StudentProfileView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { LocationMapView } from './views/LocationMapView';
import { GroupsView } from './views/GroupsView';
import { CreatorSignature } from './components/CreatorSignature';
import { EntryGateModal } from './components/EntryGateModal';

import { useAuth } from './context/AuthContext';
import { useThemeLanguage } from './context/ThemeLanguageContext';
import { getStats } from './services/api';
import { Bot, Sparkles } from 'lucide-react';
import { TutorId } from './types/academy';
import { VisitorProfile } from './types/campus';

const VISITOR_STORAGE_KEY = 'campus_visitor_profile_v1';

function loadVisitorProfile(): VisitorProfile | null {
  try {
    const raw = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitorProfile>;
    if (
      typeof parsed.firstName === 'string' &&
      parsed.firstName.trim() &&
      typeof parsed.lastName === 'string' &&
      parsed.lastName.trim() &&
      (parsed.role === 'student' || parsed.role === 'teacher') &&
      (parsed.level === 'EASY' || parsed.level === 'MEDIUM' || parsed.level === 'HARD') &&
      (parsed.gender === 'male' || parsed.gender === 'female')
    ) {
      return {
        firstName: parsed.firstName.trim(),
        lastName: parsed.lastName.trim(),
        role: parsed.role,
        level: parsed.level,
        gender: parsed.gender,
        enteredAt: typeof parsed.enteredAt === 'string' ? parsed.enteredAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const { user, activeStudent } = useAuth();
  const { theme } = useThemeLanguage();

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Visitor onboarding profile (Ism, Familiya, O'quvchi/O'qituvchi, Daraja, Jinsi)
  const [visitorProfile, setVisitorProfile] = useState<VisitorProfile | null>(() => loadVisitorProfile());
  const [entryModalOpen, setEntryModalOpen] = useState<boolean>(() => !loadVisitorProfile());

  // Google Maps quota-exceeded banner state (Case A)
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState<boolean>(false);

  // Stats for sidebar counter
  const [studentsCount, setStudentsCount] = useState<number>(0);
  const [teachersCount, setTeachersCount] = useState<number>(3);

  // Certificate Modal state
  const [certificateData, setCertificateData] = useState<{
    isOpen: boolean;
    studentName: string;
    courseName: string;
    grade: string;
  }>({
    isOpen: false,
    studentName: '',
    courseName: '',
    grade: '',
  });

  // Selected tutor for direct navigation
  const [activeTutorId, setActiveTutorId] = useState<TutorId>('robotics');

  useEffect(() => {
    const origin = window.location.origin;
    const currentUrl = `${origin}${window.location.pathname}`;
    const ogImageUrl = `${origin}/og-image.jpg`;

    const setMeta = (selector: string, tag: 'meta' | 'link', initAttrs: Record<string, string>, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement(tag);
        Object.entries(initAttrs).forEach(([k, v]) => el!.setAttribute(k, v));
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    setMeta('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', currentUrl);
    setMeta('meta[property="og:url"]', 'meta', { property: 'og:url' }, 'content', currentUrl);
    setMeta('meta[property="og:image"]', 'meta', { property: 'og:image' }, 'content', ogImageUrl);
    setMeta('meta[name="twitter:image"]', 'meta', { name: 'twitter:image' }, 'content', ogImageUrl);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const handleSaveVisitorProfile = (profile: VisitorProfile) => {
    setVisitorProfile(profile);
    try {
      window.localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
    setEntryModalOpen(false);
  };

  useEffect(() => {
    getStats()
      .then((data) => {
        if (data) {
          setStudentsCount(data.totalStudents);
          setTeachersCount(data.totalTeachers);
        }
      })
      .catch(() => {});
  }, [currentView]);

  const handleOpenAuth = () => {
    setAuthMode('login');
    setAuthModalOpen(true);
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToAITeacher = (slug: string) => {
    let tid: TutorId = 'robotics';
    if (slug.includes('robot')) tid = 'robotics';
    else if (slug.includes('ai') || slug.includes('intellect')) tid = 'ai';
    else if (slug.includes('design') || slug.includes('dizayn')) tid = 'design';
    else if (slug.includes('python')) tid = 'python';
    else if (slug.includes('comp') || slug.includes('savod')) tid = 'computer';

    setActiveTutorId(tid);
    setCurrentView('aiTeachers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCertificate = (courseName: string, grade: string) => {
    const sName = activeStudent
      ? `${activeStudent.firstName} ${activeStudent.lastName}`
      : user
      ? user.name
      : 'Talaba';

    setCertificateData({
      isOpen: true,
      studentName: sName,
      courseName,
      grade,
    });
  };

  return (
    <div
      className={`min-h-screen ${
        theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      } flex flex-col font-sans transition-colors duration-200`}
    >
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        onOpenAuth={handleOpenAuth}
        currentView={currentView}
        onNavigate={handleNavigate}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        isSidebarOpen={sidebarOpen}
        visitorProfile={visitorProfile}
        onEditVisitorProfile={() => setEntryModalOpen(true)}
      />

      {/* Main Container */}
      <div className="flex-1 flex max-w-[1720px] w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          studentsCount={studentsCount}
          teachersCount={teachersCount}
        />

        {/* Dynamic View Port */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          {currentView === 'dashboard' && (
            <DashboardView
              onNavigate={handleNavigate}
              onGoToAITeacher={handleGoToAITeacher}
            />
          )}

          {currentView === 'students' && (
            <StudentsView onStudentsCountChange={setStudentsCount} />
          )}

          {currentView === 'teachers' && <TeachersView />}

          {currentView === 'courses' && (
            <CoursesView onGoToAITeacher={handleGoToAITeacher} />
          )}

          {currentView === 'campus3d' && (
            <Campus3DView
              onNavigate={handleNavigate}
              onStudentsCountChange={setStudentsCount}
            />
          )}

          {currentView === 'ranking' && (
            <RankingView onNavigate={handleNavigate} />
          )}

          {currentView === 'tekinFlow' && <TekinFlowAIView />}

          {currentView === 'aiTeachers' && (
            <AITeachersView initialTutorId={activeTutorId} />
          )}

          {currentView === 'exams' && (
            <ExamsView onOpenCertificate={handleOpenCertificate} />
          )}

          {currentView === 'profile' && (
            <StudentProfileView
              onOpenCertificate={handleOpenCertificate}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'location' && <LocationMapView />}

          {currentView === 'groups' && (
            <GroupsView visitorProfile={visitorProfile} />
          )}

          {currentView === 'admin' && (
            <AdminDashboardView onNavigate={handleNavigate} />
          )}
        </main>
      </div>

      {/* Corner Creator Signature */}
      <CreatorSignature />

      {/* Floating Quick AI Teacher Launcher if not on AI tab */}
      {currentView !== 'aiTeachers' && (
        <div className="fixed bottom-6 right-6 z-40 group">
          <button
            onClick={() => handleNavigate('aiTeachers')}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-105 active:scale-95 transition-all"
          >
            <div className="relative">
              <Bot className="w-6 h-6 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 border-2 border-indigo-700 rounded-full"></span>
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold leading-tight flex items-center gap-1">
                5 Ta AI Ustoz <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              </p>
              <p className="text-[10px] text-blue-100">Jonli darslar & laboratoriyalar</p>
            </div>
          </button>
        </div>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />

      {entryModalOpen && (
        <EntryGateModal
          isOpen={entryModalOpen}
          initialProfile={visitorProfile}
          canClose={Boolean(visitorProfile)}
          onClose={() => setEntryModalOpen(false)}
          onComplete={handleSaveVisitorProfile}
        />
      )}

      {certificateData.isOpen && (
        <CertificateModal
          studentName={certificateData.studentName}
          courseName={certificateData.courseName}
          grade={certificateData.grade}
          onClose={() => setCertificateData((prev) => ({ ...prev, isOpen: false }))}
        />
      )}
    </div>
  );
}
