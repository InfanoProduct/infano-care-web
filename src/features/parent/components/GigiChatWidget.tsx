'use client';

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Mic, MicOff, RotateCcw, Send, Square, Volume2, VolumeX, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChatService, type ChatMessage } from '@/services/chat.service';
import { GigiVoiceService } from '@/services/voice.service';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import {
  GIGI_START_CHIPS,
  findLocalGigiReply,
  isSafetyTrigger,
} from './gigi-kb';

const emptySubscribe = () => () => {};

interface LocalMessage extends ChatMessage {
  cta?: { label: string; href: string };
  isSafety?: boolean;
}

interface ParsedMessage {
  renderedText: React.ReactNode;
  options: { label: string; value: string }[];
}

function parseGigiMessage(text: string): ParsedMessage {
  const optionRegex = /\[\s*option\s*:\s*([^\]]+?)\s*\]/g;
  const options: { label: string; value: string }[] = [];
  let match: RegExpExecArray | null;

  while ((match = optionRegex.exec(text)) !== null) {
    const raw = match[1].trim();
    const [label, val] = raw.split('|');
    options.push({ label: label.trim(), value: (val || label).trim() });
  }

  const cleanedText = text.replace(/\[\s*option\s*:\s*[^\]]+?\s*\]/g, '').trim();
  const parts = cleanedText.split(/(\[link:[^\]]+\])/g);

  const renderedText = parts.map((part, i) => {
    const linkMatch = part.match(/^\[link:([^\]]+)\]$/);
    if (linkMatch) {
      const href = linkMatch[1];
      return (
        <Link
          key={i}
          href={href}
          className="inline-flex items-center gap-1 font-extrabold text-[#A8365A] hover:underline ml-1"
        >
          Open →
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });

  return { renderedText, options };
}

function TypingDots() {
  return (
    <div
      className="self-start bg-white border border-[#F1E4E8] rounded-[18px_18px_18px_6px] px-3.5 py-3 flex gap-1"
      aria-label="Gigi is typing"
    >
      <span className="ag-dot" />
      <span className="ag-dot" style={{ animationDelay: '0.15s' }} />
      <span className="ag-dot" style={{ animationDelay: '0.3s' }} />
    </div>
  );
}

const INITIAL_GREETING: LocalMessage = {
  id: 'gigi-greet',
  sessionId: '',
  sender: 'GIGI',
  content:
    'Hi! I’m Gigi from The Awkward Age.\nAsk me about growing up, or let me help you find the right book or course. Who’s here today?',
  createdAt: '',
};

export function GigiChatWidget() {
  const { isAuthenticated } = useAuthStore();
  const { isCartOpen } = useCartStore();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<LocalMessage[]>([INITIAL_GREETING]);
  const [chips, setChips] = useState<string[]>(GIGI_START_CHIPS);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Voice states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [autoVoiceResponse, setAutoVoiceResponse] = useState(false);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);
  const msgSeqRef = useRef(0);

  const nextId = (prefix: string) => {
    msgSeqRef.current += 1;
    return `${prefix}-${msgSeqRef.current}`;
  };

  useEffect(() => {
    GigiVoiceService.initSynth();
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 250);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    GigiVoiceService.stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMsgId(null);
    if (stopListeningRef.current) {
      stopListeningRef.current();
      stopListeningRef.current = null;
      setIsListening(false);
    }
  };

  const handleOpen = async () => {
    setIsOpen(true);
    if (isAuthenticated && sessionId && messages.length <= 1) {
      try {
        const history = await ChatService.getHistory(sessionId);
        if (history.length > 0) {
          setMessages(history);
        }
      } catch {
        // Keep greeting on silent failure
      }
    }
  };

  const handleReset = () => {
    GigiVoiceService.stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMsgId(null);
    setSessionId(null);
    setMessages([INITIAL_GREETING]);
    setChips(GIGI_START_CHIPS);
    setInput('');
  };

  const toggleSpeakMessage = (text: string, msgId: string) => {
    if (isSpeaking && speakingMsgId === msgId) {
      GigiVoiceService.stopSpeaking();
      setIsSpeaking(false);
      setSpeakingMsgId(null);
    } else {
      setSpeakingMsgId(msgId);
      GigiVoiceService.speak(
        text,
        () => setIsSpeaking(true),
        () => {
          setIsSpeaking(false);
          setSpeakingMsgId(null);
        }
      );
    }
  };

  const sendText = async (rawText: string, triggeredByVoice = false) => {
    const cleanText = rawText.trim();
    if (!cleanText || isLoading) return;

    GigiVoiceService.stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMsgId(null);

    const tempId = nextId('user');
    const userMsg: LocalMessage = {
      id: tempId,
      sessionId: sessionId || '',
      sender: 'USER',
      content: cleanText,
      createdAt: '',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Immediate child-safety response if triggered
    if (isSafetyTrigger(cleanText)) {
      const safetyReply = findLocalGigiReply(cleanText);
      const safetyMsg: LocalMessage = {
        id: nextId('safety'),
        sessionId: sessionId || '',
        sender: 'GIGI',
        content: safetyReply.lines.join('\n\n'),
        isSafety: true,
        createdAt: '',
      };
      setMessages((prev) => [...prev, safetyMsg]);
      setChips(safetyReply.chips);
      setIsLoading(false);
      return;
    }

    try {
      const historyPayload = messages
        .filter(
          (m) =>
            m.id !== 'gigi-greet' &&
            !m.id.startsWith('user-') &&
            !m.id.startsWith('local-') &&
            !m.id.startsWith('safety-')
        )
        .slice(-10)
        .map((m) => ({
          sender: m.sender,
          content: m.content,
        }));

      const res = await ChatService.sendMessage(
        cleanText,
        sessionId || undefined,
        undefined,
        historyPayload
      );
      const gigiMsg = res?.message;
      const sid = res?.sessionId ?? sessionId ?? '';
      setSessionId(sid);

      if (gigiMsg) {
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== tempId),
          { ...userMsg, sessionId: sid },
          gigiMsg,
        ]);

        if (triggeredByVoice || autoVoiceResponse) {
          setSpeakingMsgId(gigiMsg.id);
          GigiVoiceService.speak(
            gigiMsg.content,
            () => setIsSpeaking(true),
            () => {
              setIsSpeaking(false);
              setSpeakingMsgId(null);
            }
          );
        }
      } else {
        throw new Error('Empty response');
      }
    } catch {
      // Seamless local KB fallback so Gigi always responds helpfully
      const localMatch = findLocalGigiReply(cleanText);
      const fallbackMsg: LocalMessage = {
        id: nextId('local'),
        sessionId: sessionId || '',
        sender: 'GIGI',
        content: localMatch.lines.join('\n\n'),
        cta: localMatch.cta,
        isSafety: localMatch.safety,
        createdAt: '',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      setChips(localMatch.chips);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setIsListening(false);
      return;
    }

    if (!GigiVoiceService.isSpeechRecognitionSupported()) {
      return;
    }

    GigiVoiceService.stopSpeaking();
    setIsSpeaking(false);

    const stop = GigiVoiceService.startListening({
      onStart: () => setIsListening(true),
      onTranscript: (transcript, isFinal) => {
        setInput(transcript);
        if (isFinal && transcript.trim()) {
          setIsListening(false);
          sendText(transcript, true);
        }
      },
      onEnd: () => setIsListening(false),
      onError: () => setIsListening(false),
    });

    stopListeningRef.current = stop;
  };

  const cleanPathname = pathname ? pathname.replace(/^\/en-(us|uk)/, '') : '';
  const normalizedPath = (cleanPathname || '/').replace(/\/+$/, '') || '/';
  const isHomePage = normalizedPath === '/';

  const LANDING_EXACT_PATHS = new Set([
    '/',
    '/about',
    '/all-products',
    '/course',
    '/ecosystem',
    '/experts',
    '/gigi-the-awkward-age-book',
    '/gigi-the-awkward-age-ebook',
    '/impact',
    '/parents',
    '/parents/quiz',
    '/safety',
    '/schools',
    '/the-support-circle',
  ]);

  const isLandingPage =
    LANDING_EXACT_PATHS.has(normalizedPath) ||
    normalizedPath.startsWith('/products/') ||
    (normalizedPath.startsWith('/schools/') &&
      !normalizedPath.startsWith('/schools/dashboard') &&
      normalizedPath !== '/schools/login') ||
    (normalizedPath.startsWith('/course/') && normalizedPath !== '/course/checkout');

  const excludedPathSegments = new Set([
    'admin',
    'blog',
    'blogs',
    'checkout',
    'contact',
    'dashboard',
    'resource',
    'resources',
  ]);
  const hasExcludedPathSegment = normalizedPath
    .split('/')
    .some((segment) => excludedPathSegments.has(segment));

  if (!mounted || !isLandingPage || hasExcludedPathSegment || isCartOpen) return null;

  const chatDialog = isOpen ? (
    <>
      <div className="fixed inset-0 z-[88]" onClick={handleClose} />
      <section
        role="dialog"
        aria-label="Ask Gigi chat"
        onClick={(e) => e.stopPropagation()}
        className={`ag-pop fixed right-6 ${
          isHomePage ? 'bottom-[108px]' : 'bottom-[96px]'
        } z-[89] w-[380px] max-w-[calc(100vw-24px)] h-[580px] max-h-[calc(100vh-130px)] bg-[#FFFAF6] rounded-[28px] shadow-[0_30px_70px_rgba(46,34,64,0.35)] overflow-hidden flex flex-col border border-[#F1E4E8] font-[var(--font-noto-sans),Noto_Sans,sans-serif] text-[#3D2C4A]`}
      >
        {/* Header */}
        <header
          className="relative shrink-0 text-white px-4 py-3.5 flex gap-3 items-center overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #3D2C4A, #5A3E9B 70%, #C2456A)',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[30px] -top-[40px] w-[140px] h-[140px] rounded-full bg-[#F4A3B4]/25"
          />
          <span className="relative shrink-0 w-12 h-12 rounded-full overflow-hidden border-[3px] border-white bg-[#FBD3DC]">
            <img
              src="/home-template/img/gigi-face.webp"
              alt="Gigi"
              className="w-full h-full object-cover"
            />
          </span>
          <span className="relative flex-1 min-w-0">
            <strong className="block font-[var(--font-fraunces),Fraunces,Georgia,serif] text-[19px] leading-[1.1]">
              Ask Gigi
            </strong>
            <span className="text-[12px] text-[#F4D9E2] inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#8ED1A8]" />
              Your big sister for growing up
            </span>
          </span>

          <button
            type="button"
            onClick={() => {
              if (isSpeaking) {
                GigiVoiceService.stopSpeaking();
                setIsSpeaking(false);
              }
              setAutoVoiceResponse((prev) => !prev);
            }}
            aria-label={autoVoiceResponse ? 'Mute voice replies' : 'Enable voice replies'}
            title={autoVoiceResponse ? 'Voice replies on' : 'Voice replies off'}
            className="relative w-9 h-9 rounded-full border-none bg-white/14 text-white grid place-items-center cursor-pointer hover:bg-white/25 transition-colors"
          >
            {autoVoiceResponse ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Start over"
            title="Start over"
            className="relative w-9 h-9 rounded-full border-none bg-white/14 text-white grid place-items-center cursor-pointer hover:bg-white/25 transition-colors"
          >
            <RotateCcw size={16} />
          </button>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close chat"
            title="Close chat"
            className="relative w-9 h-9 rounded-full border-none bg-white/14 text-white grid place-items-center cursor-pointer hover:bg-white/25 transition-colors"
          >
            <X size={18} />
          </button>
        </header>

        {/* Log */}
        <div
          role="log"
          aria-live="polite"
          className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-2.5"
          style={{
            background:
              'radial-gradient(circle at 90% 10%, #FDEFF0 0, transparent 40%), radial-gradient(circle at 0 90%, #EFE7FB 0, transparent 45%), #FFFAF6',
          }}
        >
          {messages.map((m) => {
            const isUser = m.sender === 'USER';
            const { renderedText, options } = isUser
              ? { renderedText: m.content, options: [] }
              : parseGigiMessage(m.content);
            const isSpeakingThis = isSpeaking && speakingMsgId === m.id;

            return (
              <div
                key={m.id}
                className={`ag-in flex flex-col gap-1.5 ${
                  isUser ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[86%] px-3.5 py-2.5 text-[14.5px] leading-[1.45] whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#3D2C4A] text-white rounded-[18px_18px_6px_18px]'
                      : m.isSafety
                      ? 'bg-[#FDEFF0] border-[1.5px] border-[#F4A3B4] text-[#3D2C4A] rounded-[18px_18px_18px_6px]'
                      : 'bg-white border border-[#F1E4E8] text-[#3D2C4A] rounded-[18px_18px_18px_6px] shadow-[0_4px_10px_rgba(61,44,74,0.05)]'
                  }`}
                >
                  <div>{renderedText}</div>

                  {!isUser && m.id !== 'gigi-greet' && (
                    <button
                      type="button"
                      onClick={() => toggleSpeakMessage(m.content, m.id)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#6E5B7A] hover:text-[#A8365A] bg-transparent border-none p-0 cursor-pointer"
                    >
                      {isSpeakingThis ? (
                        <Square size={10} className="fill-[#A8365A] text-[#A8365A]" />
                      ) : (
                        <Volume2 size={12} />
                      )}
                      <span>{isSpeakingThis ? 'Stop' : 'Listen'}</span>
                    </button>
                  )}
                </div>

                {m.cta && (
                  <Link
                    href={m.cta.href}
                    target={m.cta.href.startsWith('http') ? '_blank' : undefined}
                    rel={m.cta.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="self-start min-h-[42px] inline-flex items-center gap-2 px-4 rounded-full bg-[#C2456A] text-white font-extrabold text-[13.5px] no-underline shadow-[0_8px_18px_rgba(194,69,106,0.3)] hover:bg-[#a8365a] transition-colors"
                  >
                    {m.cta.label} →
                  </Link>
                )}

                {options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 max-w-[88%]">
                    {options.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => sendText(opt.value, false)}
                        className="min-h-[36px] px-3 rounded-full border-[1.5px] border-[#E3D3EE] bg-white text-[#5A3E9B] font-extrabold text-[13px] cursor-pointer hover:bg-[#FDEFF0] transition-colors"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {m.isSafety && (
                  <div className="grid grid-cols-2 gap-2 max-w-[86%] w-full">
                    <a
                      href="tel:1098"
                      className="bg-[#3D2C4A] text-white rounded-[16px] p-2.5 no-underline text-center"
                    >
                      <strong className="block text-[22px] font-[var(--font-fraunces),Fraunces,serif] leading-tight">
                        1098
                      </strong>
                      <span className="text-[12px]">Childline · free, 24×7</span>
                    </a>
                    <a
                      href="tel:112"
                      className="bg-[#C2456A] text-white rounded-[16px] p-2.5 no-underline text-center"
                    >
                      <strong className="block text-[22px] font-[var(--font-fraunces),Fraunces,serif] leading-tight">
                        112
                      </strong>
                      <span className="text-[12px]">Emergency</span>
                    </a>
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && <TypingDots />}
          <div ref={messagesEndRef} />
        </div>

        {/* Listening Bar */}
        {isListening && (
          <div className="shrink-0 bg-[#C2456A] text-white px-4 py-1.5 flex items-center justify-between text-[12px] font-bold">
            <span>Listening… speak now</span>
            <button
              type="button"
              onClick={toggleVoiceInput}
              className="underline bg-transparent border-none text-white text-[12px] font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

        {/* Quick Chips */}
        <div className="px-3 pt-2 flex gap-1.5 overflow-x-auto shrink-0">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => sendText(chip, false)}
              className="shrink-0 min-h-[38px] px-3 rounded-full border-[1.5px] border-[#E3D3EE] bg-white text-[#5A3E9B] font-extrabold text-[13px] whitespace-nowrap cursor-pointer hover:bg-[#FDEFF0] transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendText(input, false);
          }}
          className="px-3 py-2.5 flex gap-2 shrink-0 items-center"
        >
          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-label={isListening ? 'Stop voice input' : 'Speak to Gigi'}
            title={isListening ? 'Stop listening' : 'Speak to Gigi'}
            className={`shrink-0 w-11 h-11 rounded-full border-[1.5px] grid place-items-center cursor-pointer transition-colors ${
              isListening
                ? 'bg-[#C2456A] border-[#C2456A] text-white'
                : 'bg-white border-[#E9DDE6] text-[#3D2C4A] hover:bg-[#FDEFF0]'
            }`}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <input
            ref={inputRef}
            aria-label="Type your question"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? 'Listening…' : 'Ask about periods, books, delivery…'}
            maxLength={300}
            disabled={isLoading}
            className="flex-1 min-w-0 min-h-[46px] rounded-full border-[1.5px] border-[#E9DDE6] bg-white px-4 text-[14.5px] text-[#3D2C4A] placeholder:text-[#9A8AA3] focus:outline-none focus:border-[#C2456A]"
          />

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send"
            className="shrink-0 w-11 h-11 rounded-full border-none bg-[#3D2C4A] text-white grid place-items-center cursor-pointer hover:bg-[#231832] transition-colors disabled:opacity-40"
          >
            <Send size={17} />
          </button>
        </form>

        <p className="m-0 px-3.5 pb-2.5 text-[11px] text-[#8A7896] text-center shrink-0">
          Gigi gives general information, not medical advice. Emergency: 112 · Childline: 1098
        </p>
      </section>
    </>
  ) : null;

  return (
    <>
      <div
        className={`fixed right-3 sm:right-6 ${
          isHomePage ? 'bottom-24' : 'bottom-28 sm:bottom-6'
        } z-40 flex items-center gap-2.5`}
      >
        {!isOpen && (
          <button
            type="button"
            onClick={handleOpen}
            className="ag-tease hidden sm:block min-h-[44px] bg-white border-none rounded-[18px_18px_6px_18px] px-3.5 py-2.5 shadow-[0_12px_28px_rgba(61,44,74,0.18)] font-extrabold text-[14px] text-[#3D2C4A] text-left cursor-pointer"
          >
            Got an awkward question?
            <span className="block font-semibold text-[#C2456A]">Ask Gigi, it’s free</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => (isOpen ? handleClose() : handleOpen())}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close Ask Gigi' : 'Open Ask Gigi chat'}
          className="ag-launch relative w-[56px] h-[56px] sm:w-[70px] sm:h-[70px] rounded-full border-4 border-white p-0 overflow-hidden bg-[#FBD3DC] shadow-[0_16px_34px_rgba(194,69,106,0.45)] cursor-pointer"
        >
          <img
            src="/home-template/img/gigi-face.webp"
            alt="Gigi"
            className="w-full h-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 w-3.5 h-3.5 rounded-full bg-[#8ED1A8] border-2 border-white"
          />
        </button>
      </div>

      {mounted && createPortal(chatDialog, document.body)}

      <style>{`
        .ag-pop {
          animation: ag-pop 0.35s cubic-bezier(0.2, 1.3, 0.4, 1);
          transform-origin: 100% 100%;
        }
        @keyframes ag-pop {
          0% { opacity: 0; transform: scale(0.85) translateY(20px); }
          100% { opacity: 1; transform: none; }
        }
        .ag-in {
          animation: ag-in 0.3s ease both;
        }
        @keyframes ag-in {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: none; }
        }
        .ag-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #B79CE6;
          animation: ag-dot 1s ease-in-out infinite;
        }
        @keyframes ag-dot {
          0%, 100% { transform: translateY(0); opacity: 0.5; }
          50% { transform: translateY(-5px); opacity: 1; }
        }
        .ag-launch {
          animation: ag-launch 2.6s ease-in-out infinite;
        }
        @keyframes ag-launch {
          0%, 100% { box-shadow: 0 16px 34px rgba(194,69,106,0.45), 0 0 0 0 rgba(244,163,180,0.6); }
          50% { box-shadow: 0 16px 34px rgba(194,69,106,0.45), 0 0 0 12px rgba(244,163,180,0); }
        }
        .ag-tease {
          animation: ag-tease 4s ease-in-out infinite;
        }
        @keyframes ag-tease {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ag-pop, .ag-in, .ag-dot, .ag-launch, .ag-tease {
            animation: none !important;
          }
        }
      `}</style>
    </>
  );
}
