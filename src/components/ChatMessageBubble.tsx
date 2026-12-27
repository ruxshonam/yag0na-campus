import React, { useState } from 'react';
import { ChatMessage, Tutor } from '../types/academy';
import { Volume2, VolumeX, Copy, Check, Sparkles, RefreshCw, BookOpen, ArrowRight } from 'lucide-react';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  tutor: Tutor;
  onPlayVoice: (text: string, audioBase64?: string) => void;
  isPlayingVoice: boolean;
  onExplainDifferently: (lastMsg: string) => void;
  onAskFollowup: (prompt: string) => void;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  tutor,
  onPlayVoice,
  isPlayingVoice,
  onExplainDifferently,
  onAskFollowup,
}) => {
  const isUser = message.role === 'user';
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);

  const copyCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 2000);
  };

  // Render markdown text and formatted code blocks
  const renderFormattedContent = (content: string) => {
    // Split by code blocks ```lang ... ```
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).trim().split('\n');
        const lang = lines[0].trim();
        const code = (lang.length > 0 && !lang.includes(' ') && lines.length > 1)
          ? lines.slice(1).join('\n')
          : lines.join('\n');

        return (
          <div key={index} className="my-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/90 font-mono text-xs">
            <div className="bg-slate-900/90 px-3 py-1.5 flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800">
              <span className="text-cyan-400 font-semibold">{lang || 'kod'}</span>
              <button
                onClick={() => copyCode(code, index)}
                className="hover:text-white transition-colors flex items-center gap-1"
              >
                {copiedCodeIdx === index ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Nusxalandi</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Nusxalash</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3 overflow-x-auto text-emerald-200 text-xs leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Format bold, italic, and paragraphs
      const paragraphs = part.split('\n\n');
      return (
        <div key={index} className="space-y-2">
          {paragraphs.map((p, pIdx) => {
            if (!p.trim()) return null;

            // Handle unordered list lines
            if (p.includes('\n- ') || p.startsWith('- ') || p.startsWith('* ')) {
              const listItems = p.split('\n').filter(l => l.trim().startsWith('- ') || l.trim().startsWith('* '));
              return (
                <ul key={pIdx} className="list-disc list-inside space-y-1 my-1.5 text-slate-300">
                  {listItems.map((li, liIdx) => (
                    <li key={liIdx} className="text-xs leading-relaxed">
                      {formatInlineText(li.replace(/^[-*]\s*/, ''))}
                    </li>
                  ))}
                </ul>
              );
            }

            return (
              <p key={pIdx} className="text-xs sm:text-sm leading-relaxed text-slate-200">
                {formatInlineText(p)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  // Helper for **bold** and `code`
  const formatInlineText = (text: string) => {
    const boldTokens = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return boldTokens.map((tok, i) => {
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return <strong key={i} className="text-white font-bold">{tok.slice(2, -2)}</strong>;
      }
      if (tok.startsWith('`') && tok.endsWith('`')) {
        return (
          <code key={i} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 font-mono text-xs">
            {tok.slice(1, -1)}
          </code>
        );
      }
      return tok;
    });
  };

  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Tutor Avatar Icon */}
      {!isUser && (
        <div className="shrink-0">
          <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${tutor.theme.gradient} p-0.5 shadow-md flex items-center justify-center`}>
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-base">
              {tutor.emoji}
            </div>
          </div>
        </div>
      )}

      {/* Bubble Container */}
      <div className={`max-w-[88%] sm:max-w-[80%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Name & Timestamp */}
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-[11px] font-semibold text-slate-400">
            {isUser ? 'Siz' : tutor.name}
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            {message.timestamp}
          </span>
        </div>

        {/* Bubble Box */}
        <div
          className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm shadow-lg leading-relaxed relative ${
            isUser
              ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-tr-xs'
              : 'bg-slate-900/90 border border-slate-800 text-slate-100 rounded-tl-xs backdrop-blur-md'
          }`}
        >
          {renderFormattedContent(message.text)}

          {/* Action Footer for Tutor Message */}
          {!isUser && (
            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
              {/* Play Audio Button */}
              <button
                onClick={() => onPlayVoice(message.text, message.audioBase64)}
                className="flex items-center gap-1.5 text-[11px] font-medium text-cyan-400 hover:text-cyan-300 transition-colors bg-cyan-950/40 px-2.5 py-1 rounded-lg border border-cyan-800/40"
              >
                {isPlayingVoice ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 animate-pulse text-cyan-300" />
                    <span>To'xtatish</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Ovozli eshitish</span>
                  </>
                )}
              </button>

              {/* Action Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => onExplainDifferently(message.text)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-medium transition-colors border border-amber-500/20 flex items-center gap-1"
                  title="Soddaroq hayotiy misol bilan qayta tushuntirish"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Boshqacha tushuntiring 💡</span>
                </button>

                <button
                  onClick={() => onAskFollowup(`Ushbu mavzu bo'yicha menga bitta amaliy mustaqil mashq yoki savol bering.`)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-colors border border-slate-700 flex items-center gap-1"
                >
                  <BookOpen className="w-3 h-3 text-cyan-400" />
                  <span>Amaliy vazifa</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
