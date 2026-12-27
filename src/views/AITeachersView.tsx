import React, { useState } from 'react';
import { TutorId, Lesson, ChatMessage } from '../types/academy';
import { TUTORS_DATA } from '../data/tutorsData';
import { TutorSelector } from '../components/TutorSelector';
import { TutorProfileHero, ActiveTab } from '../components/TutorProfileHero';
import { ChatWindow } from '../components/ChatWindow';
import { CurriculumView } from '../components/CurriculumView';
import { QuizModal } from '../components/QuizModal';
import { HomeworkView } from '../components/HomeworkView';
import { PersonalPlanModal } from '../components/PersonalPlanModal';
import {
  generateTtsAudio,
  loadTutorChat,
  saveTutorChat,
  sendTutorMessage,
  voiceManager,
} from '../services/geminiService';
import { useAuth } from '../context/AuthContext';

// Labs
import { RoboticsCircuitLab } from '../components/widgets/RoboticsCircuitLab';
import { PythonCodeEditor } from '../components/widgets/PythonCodeEditor';
import { AIPromptStudio } from '../components/widgets/AIPromptStudio';
import { DesignColorStudio } from '../components/widgets/DesignColorStudio';
import { ComputerOfficeLab } from '../components/widgets/ComputerOfficeLab';

interface AITeachersViewProps {
  initialTutorId?: TutorId;
}

export const AITeachersView: React.FC<AITeachersViewProps> = ({ initialTutorId = 'robotics' }) => {
  const { activeStudent, reloadActiveStudent } = useAuth();
  const [activeTutorId, setActiveTutorId] = useState<TutorId>(initialTutorId);
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);

  const [chats, setChats] = useState<Record<TutorId, ChatMessage[]>>({
    robotics: loadTutorChat('robotics'),
    ai: loadTutorChat('ai'),
    design: loadTutorChat('design'),
    python: loadTutorChat('python'),
    computer: loadTutorChat('computer'),
  });

  const activeTutor = TUTORS_DATA[activeTutorId];
  const currentMessages = chats[activeTutorId] || [];

  const handlePlayVoice = async (text: string, existingAudioBase64?: string) => {
    if (voiceManager.isPlaying()) {
      voiceManager.stop();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    const onEnded = () => setIsSpeaking(false);

    if (existingAudioBase64) {
      voiceManager.playBase64Wav(existingAudioBase64, onEnded);
      return;
    }

    const audioBase64 = await generateTtsAudio(text, activeTutorId);
    if (audioBase64) {
      voiceManager.playBase64Wav(audioBase64, onEnded);
    } else {
      voiceManager.speakBrowserTts(text, activeTutor.theme.voiceGender, onEnded);
    }
  };

  const handleSendMessage = async (
    text: string,
    mode: 'chat' | 'explain_differently' | 'review_code' | 'give_task' | 'check_solution' = 'chat',
    contextData?: string
  ) => {
    if (!text.trim() || isLoadingChat) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode,
    };

    const updated = [...currentMessages, userMsg];
    setChats({ ...chats, [activeTutorId]: updated });
    saveTutorChat(activeTutorId, updated);
    setIsLoadingChat(true);

    try {
      const studentName = activeStudent ? activeStudent.firstName : 'Talaba';
      const studentLevel = activeStudent ? activeStudent.level.toLowerCase() as any : 'boshlangich';

      const reply = await sendTutorMessage({
        tutorId: activeTutorId,
        studentName,
        studentLevel,
        messages: updated.map((m) => ({ role: m.role, text: m.text })),
        mode,
        contextData,
      });

      const audioBase64 = await generateTtsAudio(reply, activeTutorId);

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode,
        audioBase64: audioBase64 || undefined,
      };

      const finalMessages = [...updated, assistantMsg];
      setChats({ ...chats, [activeTutorId]: finalMessages });
      saveTutorChat(activeTutorId, finalMessages);

      if (audioBase64) {
        handlePlayVoice(reply, audioBase64);
      }
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleClearChat = () => {
    voiceManager.stop();
    setIsSpeaking(false);
    setChats({ ...chats, [activeTutorId]: [] });
    saveTutorChat(activeTutorId, []);
  };

  const handleStartLesson = (lesson: Lesson) => {
    setActiveTab('chat');
    handleSendMessage(
      `Ustoz ${activeTutor.name}, keling ${lesson.number}-darsni boshlaylik: "${lesson.title}". Menga ushbu mavzuni qadamma-qadam tushuntiring!`
    );
  };

  const handleReviewCode = (code: string) => {
    setActiveTab('chat');
    handleSendMessage(
      `Ustoz Bobur, quyidagi Python kodimni ko'rib chiqing va xatolarini Clean Code qoidalari asosida tekshiring:\n\`\`\`python\n${code}\n\`\`\``,
      'review_code',
      code
    );
  };

  const handleSubmitSolution = async (taskTitle: string, solutionText: string) => {
    const studentName = activeStudent ? activeStudent.firstName : 'Talaba';
    const replyText = await sendTutorMessage({
      tutorId: activeTutorId,
      studentName,
      studentLevel: 'boshlangich',
      messages: [
        {
          role: 'user',
          text: `Ustoz, men "${taskTitle}" vazifasini bajardim:\n\n${solutionText}\n\nIltimos, tekshirib 100 ballik shkalada baholang!`,
        },
      ],
      mode: 'check_solution',
    });

    let score = 90;
    const match = replyText.match(/(\d{1,3})\s*(?:ball|\/100|%)/i);
    if (match && match[1]) {
      const p = parseInt(match[1]);
      if (p >= 10 && p <= 100) score = p;
    }

    return { score, feedback: replyText };
  };

  return (
    <div className="space-y-6">
      {/* Mentor Switcher */}
      <TutorSelector
        activeTutorId={activeTutorId}
        onSelectTutor={(id) => {
          voiceManager.stop();
          setIsSpeaking(false);
          setActiveTutorId(id);
          setActiveTab('chat');
        }}
      />

      {/* Selected Mentor Hero */}
      <TutorProfileHero
        tutor={activeTutor}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isSpeaking={isSpeaking}
        onStartLesson={() => {
          setActiveTab('chat');
          handleSendMessage(`Assalomu alaykum ustoz ${activeTutor.name}! Darsimizni boshlaylik!`);
        }}
      />

      {/* Tab Panels */}
      <div>
        {activeTab === 'chat' && (
          <ChatWindow
            tutor={activeTutor}
            messages={currentMessages}
            onSendMessage={handleSendMessage}
            isLoading={isLoadingChat}
            onClearChat={handleClearChat}
            onPlayVoice={handlePlayVoice}
            isPlayingVoice={isSpeaking}
            studentName={activeStudent?.firstName || 'Talaba'}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumView
            tutor={activeTutor}
            completedLessonIds={activeStudent?.completedLessons || []}
            onStartLesson={handleStartLesson}
          />
        )}

        {activeTab === 'lab' && (
          <div>
            {activeTutorId === 'robotics' && (
              <RoboticsCircuitLab
                onAskTutor={(q) => {
                  setActiveTab('chat');
                  handleSendMessage(q);
                }}
              />
            )}
            {activeTutorId === 'python' && (
              <PythonCodeEditor
                onReviewCode={handleReviewCode}
                onAskTutor={(q) => {
                  setActiveTab('chat');
                  handleSendMessage(q);
                }}
              />
            )}
            {activeTutorId === 'ai' && (
              <AIPromptStudio
                onAskTutor={(q) => {
                  setActiveTab('chat');
                  handleSendMessage(q);
                }}
              />
            )}
            {activeTutorId === 'design' && (
              <DesignColorStudio
                onAskTutor={(q) => {
                  setActiveTab('chat');
                  handleSendMessage(q);
                }}
              />
            )}
            {activeTutorId === 'computer' && (
              <ComputerOfficeLab
                onAskTutor={(q) => {
                  setActiveTab('chat');
                  handleSendMessage(q);
                }}
              />
            )}
          </div>
        )}

        {activeTab === 'quiz' && (
          <QuizModal
            tutor={activeTutor}
            onFinishQuiz={() => reloadActiveStudent()}
            onAskTutorAboutQuiz={(q, a, exp) => {
              setActiveTab('chat');
              handleSendMessage(`Ustoz, ushbu savolni tushunmadim: "${q}". Men "${a}" deb belgiladim. Iltimos tushuntiring.`);
            }}
          />
        )}

        {activeTab === 'homework' && (
          <HomeworkView tutor={activeTutor} onSubmitSolution={handleSubmitSolution} />
        )}

        {activeTab === 'plan' && (
          <PersonalPlanModal
            tutor={activeTutor}
            studentName={activeStudent?.firstName || 'Talaba'}
            onClose={() => setActiveTab('chat')}
            onAskTutorPlan={(p) => {
              setActiveTab('chat');
              handleSendMessage(p);
            }}
          />
        )}
      </div>
    </div>
  );
};
