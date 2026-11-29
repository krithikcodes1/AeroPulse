import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage, FamilyProfile } from '../types/cleanAir';
import { DEFAULT_CHAT_CHIPS, UI_STRINGS } from '../data/constants';
import {
  ArrowRight,
  MessageSquare,
  Send,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';

interface ChatPanelProps {
  profile: FamilyProfile;
  planSummary: string;
  followUpChips: string[];
  messages: ChatMessage[];
  isStreaming: boolean;
  activeContextLabel: string | null;
  onClearContextLabel: () => void;
  onSendMessage: (text: string) => void;
  onCloseMobileDrawer?: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  profile,
  followUpChips,
  messages,
  isStreaming,
  activeContextLabel,
  onClearContextLabel,
  onSendMessage,
  onCloseMobileDrawer,
}) => {
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const t = UI_STRINGS[profile.language];
  const isHi = profile.language === 'hi';

  const chipsToShow =
    followUpChips && followUpChips.length > 0
      ? followUpChips
      : DEFAULT_CHAT_CHIPS[profile.language];

  useEffect(() => {
    if (messages.length > 0 && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isStreaming) {
        onSendMessage(input.trim());
        setInput('');
      }
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isStreaming) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <aside
      aria-label={t.chatTitle}
      className={`bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-emerald-950/10 dark:border-emerald-400/15 shadow-sm rounded-2xl flex flex-col overflow-hidden ${
        onCloseMobileDrawer
          ? 'max-h-[85vh]'
          : 'lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
              {t.chatTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {t.chatSubtitle}
            </p>
          </div>
        </div>
        {onCloseMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            aria-label="Close chat panel"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Messages Stream (ARIA live region) */}
      <div
        ref={scrollContainerRef}
        aria-live="polite"
        className={`flex-1 min-h-0 p-3.5 space-y-3 ${
          messages.length > 0 || onCloseMobileDrawer ? 'overflow-y-auto' : ''
        }`}
      >
        {messages.length === 0 ? (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-teal-50/80 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800/70 text-xs sm:text-sm text-slate-800 dark:text-slate-200 space-y-1 leading-relaxed">
              <div className="font-bold text-teal-900 dark:text-teal-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {isHi
                    ? 'नमस्ते! कोई भी सवाल आसान भाषा में पूछें।'
                    : 'Hello! Ask me any question in simple words.'}
                </span>
              </div>
              <p>
                {isHi
                  ? 'आप नीचे दिए गए किसी भी सवाल पर सीधे टैप कर सकते हैं:'
                  : 'You can tap any common question below to get an immediate answer:'}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                {isHi ? 'आम सवाल (पूछने के लिए टैप करें):' : 'Common Questions (Tap one to ask):'}
              </div>
              <div className="flex flex-col gap-1.5">
                {chipsToShow.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => onSendMessage(chip)}
                    className="text-left px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-teal-600 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 transition-colors cursor-pointer flex items-center justify-between gap-2 min-h-[42px]"
                  >
                    <span>{chip}</span>
                    <ArrowRight className="w-4 h-4 text-teal-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex flex-col items-end">
                  {msg.contextLabel && (
                    <span className="text-xs text-slate-500 mb-1">
                      {isHi ? 'विषय:' : 'Topic:'} {msg.contextLabel}
                    </span>
                  )}
                  <div className="max-w-[88%] rounded-2xl rounded-tr-xs px-4 py-3 bg-teal-700 text-white text-sm font-medium leading-relaxed">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const s = msg.structured;
            return (
              <div key={msg.id} className="flex flex-col items-start space-y-2.5">
                <div className="max-w-[96%] rounded-2xl rounded-tl-xs p-4 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-100 space-y-3">
                  {s ? (
                    <>
                      <p className="leading-relaxed whitespace-pre-wrap">{s.answer}</p>

                      {s.why_it_matters && (
                        <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-950 dark:text-teal-200 leading-relaxed">
                          <strong className="font-bold">
                            {isHi ? 'यह क्यों जरूरी है:' : 'How this helps you:'}
                          </strong>{' '}
                          {s.why_it_matters}
                        </div>
                      )}

                      {s.next_step && (
                        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5 leading-relaxed">
                          <ArrowRight className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
                          <div>
                            <strong className="font-bold text-slate-900 dark:text-white">
                              {isHi ? 'आज क्या करें:' : 'What to do next:'}
                            </strong>{' '}
                            <span>{s.next_step}</span>
                          </div>
                        </div>
                      )}

                      {s.needs_doctor && (
                        <div
                          role="alert"
                          className="p-3 rounded-xl bg-red-100 dark:bg-red-950/80 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 flex items-start gap-2.5 font-semibold leading-relaxed"
                        >
                          <Stethoscope className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                          <span>
                            {isHi
                              ? 'कृपया डॉक्टर को दिखाएं: यदि सांस फूलने, सीने में दर्द या लगातार खांसी की शिकायत हो, तो तुरंत डॉक्टर से सलाह लें।'
                              : 'Please consult a doctor promptly if anyone has trouble breathing, wheezing, or chest discomfort.'}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="leading-relaxed whitespace-pre-wrap">
                      {msg.content || (isHi ? 'जवाब तैयार हो रहा है...' : 'Writing answer...')}
                    </p>
                  )}
                </div>

                {/* Clickable follow-up chips */}
                {s?.suggested_chips && s.suggested_chips.length > 0 && !msg.isStreaming && (
                  <div className="flex flex-wrap gap-2 pl-1">
                    {s.suggested_chips.map((chip, cIdx) => (
                      <button
                        key={cIdx}
                        type="button"
                        disabled={isStreaming}
                        onClick={() => onSendMessage(chip)}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-600 text-xs font-bold text-teal-800 dark:text-teal-300 transition-colors cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}

        {isStreaming && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 pl-1 font-medium">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-teal-600 animate-ping" />
            <span>
              {isHi ? 'AeroPulse AI जवाब लिख रहा है...' : 'AeroPulse AI is writing...'}
            </span>
          </div>
        )}
      </div>

      {/* Quick chips strip above input when messages exist */}
      {messages.length > 0 && (
        <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {DEFAULT_CHAT_CHIPS[profile.language].map((chip, i) => (
            <button
              key={i}
              type="button"
              disabled={isStreaming}
              onClick={() => onSendMessage(chip)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Active module context badge if present */}
      {activeContextLabel && (
        <div className="px-3.5 py-2 bg-teal-50 dark:bg-teal-950/60 border-t border-teal-200 dark:border-teal-800 flex items-center justify-between text-xs text-teal-900 dark:text-teal-200">
          <span className="truncate">
            <strong>{isHi ? 'विषय:' : 'Asking about:'}</strong> {activeContextLabel}
          </span>
          <button
            type="button"
            onClick={onClearContextLabel}
            className="text-teal-700 dark:text-teal-300 font-bold hover:underline ml-2 shrink-0 cursor-pointer"
          >
            {isHi ? 'हटाएं' : 'Clear'}
          </button>
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={handleSend}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex items-end gap-2"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t.chatPlaceholder}
          className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 resize-none focus-visible:outline-2 focus-visible:outline-teal-600"
        />
        <button
          type="submit"
          disabled={!input.trim() || isStreaming}
          aria-label="Send message"
          className="p-3 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white transition-colors shrink-0 min-h-[48px] min-w-[48px] flex items-center justify-center cursor-pointer"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </aside>
  );
};
