import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Tutor } from '../types/academy';
import { ChatMessageBubble } from './ChatMessageBubble';
import {
  Send,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Bot,
  HelpCircle,
  Volume2,
  AlertCircle,
} from 'lucide-react';
import { createSpeechRecognizer } from '../services/geminiService';

interface ChatWindowProps {
  tutor: Tutor;
  messages: ChatMessage[];
  onSendMessage: (text: string, mode?: 'chat' | 'explain_differently') => void;
  isLoading: boolean;
  onClearChat: () => void;
  onPlayVoice: (text: string, audioBase64?: string) => void;
  isPlayingVoice: boolean;
  studentName: string;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  tutor,
  messages,
  onSendMessage,
  isLoading,
  onClearChat,
  onPlayVoice,
  isPlayingVoice,
  studentName,
}) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Speech recognition controller
  const recognizerRef = useRef<any>(null);

  const toggleRecording = () => {
    if (isRecording) {
      if (recognizerRef.current) recognizerRef.current.stop();
      setIsRecording(false);
      return;
    }

    setSpeechError(null);
    const rec = createSpeechRecognizer(
      (transcript) => {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
      (error) => {
        setSpeechError(error);
        setIsRecording(false);
      },
      () => {
        setIsRecording(false);
      }
    );

    if (!rec.isSupported) {
      setSpeechError("Brauzeringiz ovoz orqali yozishni qo'llab-quvvatlamaydi.");
      return;
    }

    recognizerRef.current = rec;
    rec.start();
    setIsRecording(true);
  };

  const handleSend = () => {
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[650px] max-h-[80vh] backdrop-blur-xl">
      {/* Chat Header Bar */}
      <div className="bg-slate-950/90 px-4 sm:px-6 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-lg">
            {tutor.emoji}
          </div>
          <div>
            <h3 className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5">
              <span>{tutor.name} bilan Jonli Dars</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </h3>
            <p className="text-[11px] text-slate-400">{tutor.specialty.split(',')[0]} ustozi</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={onClearChat}
              className="text-xs text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
              title="Suhbat tarixini tozalash"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Tozalash</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2">
        {/* If fresh chat, show welcoming message from tutor */}
        {messages.length === 0 && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/30 text-center max-w-xl mx-auto my-6 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-indigo-500/40 flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg">
              {tutor.emoji}
            </div>
            <h4 className="font-bold text-white text-base mb-1">
              {tutor.name} ga xush kelibsiz, {studentName}!
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              "{tutor.welcomeMessage}"
            </p>
            <div className="text-[11px] text-slate-400 font-medium mb-3">
              Quyidagi savollardan birini tanlab darsni boshlashingiz mumkin:
            </div>

            {/* Quick Starter Prompts */}
            <div className="flex flex-col gap-2 text-left">
              {tutor.samplePrompts.slice(0, 3).map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(prompt)}
                  className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-300 hover:text-white transition-all text-left flex items-start gap-2 group cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Render History Messages */}
        {messages.map((msg) => (
          <ChatMessageBubble
            key={msg.id}
            message={msg}
            tutor={tutor}
            onPlayVoice={onPlayVoice}
            isPlayingVoice={isPlayingVoice}
            onExplainDifferently={() =>
              onSendMessage(
                `Ustoz ${tutor.name}, avvalgi tushuntirganingizni to'liq tushunmadim. Iltimos, mutlaqo boshqa usulda, juda sodda hayotiy o'xshatishlar bilan qaytadan tushuntirib bering.`,
                'explain_differently'
              )
            }
            onAskFollowup={(followup) => onSendMessage(followup)}
          />
        ))}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex gap-3 items-center text-slate-400 text-xs py-2">
            <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-base">
              {tutor.emoji}
            </div>
            <div className="bg-slate-900/90 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              <span className="text-slate-300 font-medium">Ustoz javob tayyorlamoqda...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Question Chips Bar */}
      {messages.length > 0 && (
        <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold shrink-0">
            Tezkor:
          </span>
          {tutor.samplePrompts.slice(0, 3).map((prompt, i) => (
            <button
              key={i}
              onClick={() => onSendMessage(prompt)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white whitespace-nowrap transition-colors shrink-0"
            >
              {prompt.length > 40 ? prompt.slice(0, 38) + '...' : prompt}
            </button>
          ))}
        </div>
      )}

      {/* Speech Error Banner */}
      {speechError && (
        <div className="px-4 py-1.5 bg-rose-950/60 border-t border-rose-800/50 text-[11px] text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Input Box Bar */}
      <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800">
        <div className="flex items-end gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2 focus-within:border-indigo-500/60 transition-colors shadow-inner">
          {/* Microphone button */}
          <button
            onClick={toggleRecording}
            className={`p-2.5 rounded-xl transition-all cursor-pointer ${
              isRecording
                ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={isRecording ? "Ovoz yozishni to'xtatish" : "Ovoz orqali savol berish (Mikrofon)"}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Text input textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isRecording
                ? "Ovozingiz eshitilmoqda, gapiring..."
                : `Ustoz ${tutor.name}ga savol yozing... (Enter - jo'natish)`
            }
            className="w-full bg-transparent text-slate-100 placeholder:text-slate-500 text-xs sm:text-sm resize-none focus:outline-none py-1.5 px-2 max-h-28"
          />

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading}
            className={`p-2.5 rounded-xl font-bold transition-all flex items-center justify-center shrink-0 cursor-pointer ${
              inputText.trim() && !isLoading
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 active:scale-95'
                : 'text-slate-600 bg-slate-800/40 cursor-not-allowed'
            }`}
            title="Jo'natish"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        {/* Footer Subtext */}
        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 px-1">
          <span>O'zbek tilida savol bering • Ovozli javob olish uchun yuqoridagi karnayni yoqing</span>
          <span className="hidden sm:inline">CAMPUS AI ACADEMY</span>
        </div>
      </div>
    </div>
  );
};
