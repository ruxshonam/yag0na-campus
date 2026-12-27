import { ChatMessage, StudentLevel, TutorId } from '../types/academy';

export interface SendMessageParams {
  tutorId: TutorId;
  studentName: string;
  studentLevel: StudentLevel;
  messages: Array<{ role: 'user' | 'assistant' | 'system'; text: string }>;
  mode?: 'chat' | 'explain_differently' | 'review_code' | 'give_task' | 'check_solution';
  contextData?: string;
}

export interface ApiStatus {
  ok: boolean;
  hasApiKey: boolean;
  model: string;
  academy: string;
}

// Check backend API status
export async function checkApiStatus(): Promise<ApiStatus> {
  try {
    const res = await fetch('/api/status');
    if (!res.ok) throw new Error('Status failed');
    return await res.json();
  } catch (e) {
    return {
      ok: false,
      hasApiKey: false,
      model: 'gemini-3.8-flash',
      academy: 'CAMPUS AI ACADEMY',
    };
  }
}

// Send message to Tutor via server API
export async function sendTutorMessage(params: SendMessageParams): Promise<string> {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok && data.error && !data.reply) {
      throw new Error(data.error);
    }
    return data.reply || 'Javob olindi.';
  } catch (error: any) {
    console.error('sendTutorMessage error:', error);
    throw error;
  }
}

// Request TTS audio from server
export async function generateTtsAudio(text: string, tutorId: TutorId): Promise<string | null> {
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, tutorId }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.audioBase64 || null;
  } catch (e) {
    console.warn('TTS fetch failed:', e);
    return null;
  }
}

// Audio Player singleton for playing base64 WAV or SpeechSynthesis
class VoiceManager {
  private currentAudio: HTMLAudioElement | null = null;
  private isSpeechSynthesisSpeaking = false;

  public playBase64Wav(base64: string, onEnd?: () => void): boolean {
    this.stop();
    try {
      const audioUrl = `data:audio/wav;base64,${base64}`;
      const audio = new Audio(audioUrl);
      this.currentAudio = audio;
      audio.onended = () => {
        this.currentAudio = null;
        if (onEnd) onEnd();
      };
      audio.onerror = () => {
        this.currentAudio = null;
        if (onEnd) onEnd();
      };
      audio.play().catch((err) => {
        console.warn('Audio play prevented:', err);
        if (onEnd) onEnd();
      });
      return true;
    } catch (e) {
      console.warn('Audio play error:', e);
      return false;
    }
  }

  public speakBrowserTts(text: string, gender: 'male' | 'female', onEnd?: () => void) {
    this.stop();
    if (!('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    // Clean text for speech
    const clean = text
      .replace(/```[\s\S]*?```/g, 'Kod bloki mavjud.')
      .replace(/[*#_`~]/g, '')
      .slice(0, 300);

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'uz-UZ'; // Prefer Uzbek or fallback to Turkish/English
    utterance.rate = 1.0;
    utterance.pitch = gender === 'female' ? 1.2 : 0.95;

    // Try finding an appropriate voice
    const voices = window.speechSynthesis.getVoices();
    const uzVoice = voices.find((v) => v.lang.startsWith('uz') || v.lang.startsWith('tr'));
    if (uzVoice) {
      utterance.voice = uzVoice;
    }

    utterance.onend = () => {
      this.isSpeechSynthesisSpeaking = false;
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      this.isSpeechSynthesisSpeaking = false;
      if (onEnd) onEnd();
    };

    this.isSpeechSynthesisSpeaking = true;
    window.speechSynthesis.speak(utterance);
  }

  public stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      this.isSpeechSynthesisSpeaking = false;
    }
  }

  public isPlaying(): boolean {
    return (
      (this.currentAudio !== null && !this.currentAudio.paused) ||
      this.isSpeechSynthesisSpeaking ||
      ('speechSynthesis' in window && window.speechSynthesis.speaking)
    );
  }
}

export const voiceManager = new VoiceManager();

// Web Speech Recognition Helper
export function createSpeechRecognizer(
  onResult: (text: string) => void,
  onError: (error: string) => void,
  onEnd: () => void
): { start: () => void; stop: () => void; isSupported: boolean } {
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return {
      start: () => onError("Brauzeringiz ovozli tanib olishni qo'llab-quvvatlamaydi."),
      stop: () => {},
      isSupported: false,
    };
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'uz-UZ';
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (event: any) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      transcript += event.results[i][0].transcript;
    }
    if (transcript) {
      onResult(transcript);
    }
  };

  recognition.onerror = (event: any) => {
    console.warn('Speech recognition error:', event.error);
    onError(event.error === 'not-allowed' ? "Mikrofon ruxsati berilmadi" : event.error);
  };

  recognition.onend = () => {
    onEnd();
  };

  return {
    start: () => {
      try {
        recognition.start();
      } catch (e) {
        console.warn('Recognition start error:', e);
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch (e) {}
    },
    isSupported: true,
  };
}

// LocalStorage Persistence
const STORAGE_KEY_PREFIX = 'campus_ai_academy_';

export function loadTutorChat(tutorId: TutorId): ChatMessage[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}chat_${tutorId}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveTutorChat(tutorId: TutorId, messages: ChatMessage[]) {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}chat_${tutorId}`, JSON.stringify(messages));
  } catch (e) {}
}

export function loadStudentProfile(): any {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}profile`);
    if (raw) return JSON.parse(raw);
  } catch (e) {}

  return {
    name: 'Muslimbek',
    level: 'boshlangich',
    xp: 250,
    streakDays: 3,
    completedLessons: ['rob-1', 'py-1'],
    quizScores: {
      'rob-1': 100,
    },
    homeworkSubmissions: {},
  };
}

export function saveStudentProfile(profile: any) {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}profile`, JSON.stringify(profile));
  } catch (e) {}
}
