"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SendHorizonal, Sparkles, Volume2, VolumeX } from "lucide-react";
import type { Chat } from "@/types";
import { formatSize } from "@/lib/files";
import FileIcon from "./FileIcon";
import LottiePlayer from "./LottiePlayer";
import VoiceInput from "./VoiceInput";
import typing from "@/lib/lottie/typing.json";

const SUGGESTIONS = [
  ["Summarize this document", "Get the gist in a few lines"],
  ["List the key points", "Pull out what matters most"],
  ["What are the important dates?", "Deadlines and milestones"],
];

interface Props {
  chat: Chat;
  loading: boolean;
  onSend: (text: string) => void;
  autoListen?: boolean;
  onAutoListenHandled?: () => void;
}

function Avatar() {
  return (
    <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand to-brand-accent text-white">
      <Sparkles className="h-4 w-4" />
    </span>
  );
}

const enter = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25 } };

function getSpeakableText(content: string): string {
  return content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/!\[[^\]]*\]\[[^\]]*\]/g, " ")
    .replace(/<img\b[^>]*\/?>/gi, " ")
    .replace(/[0-9#*]\uFE0F?\u20E3/gu, " ")
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={index} className="font-semibold text-ink">{part.slice(2, -2)}</strong>
      : part,
  );
}

function formatMessage(content: string) {
  return content.split("\n").map((line, index) => {
    const numbered = line.match(/^\s*(\d+)\.\s+(.*)$/);
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (numbered) {
      return <div key={index} className="flex gap-2.5 py-0.5"><span className="font-medium text-brand">{numbered[1]}.</span><span>{formatInline(numbered[2])}</span></div>;
    }
    if (bullet) {
      return <div key={index} className="flex gap-2.5 py-0.5"><span className="text-brand">•</span><span>{formatInline(bullet[1])}</span></div>;
    }
    if (!line.trim()) return <div key={index} className="h-2" aria-hidden="true" />;
    return <p key={index} className="leading-7">{formatInline(line.replace(/^#{1,6}\s+/, ""))}</p>;
  });
}

export default function ChatPanel({ chat, loading, onSend, autoListen = false, onAutoListenHandled }: Props) {
  const [input, setInput] = useState("");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [spokenWordIndex, setSpokenWordIndex] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const lastAutoSpokenId = useRef<string | null>(null);

  function stopReading() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingId(null);
    setSpokenWordIndex(null);
  }

  function readMessage(id: string, content: string) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return;
    const spokenText = getSpeakableText(content);
    if (!spokenText) return;
    window.speechSynthesis.cancel();
    setSpeakingId(id);
    setSpokenWordIndex(null);
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = navigator.language || "en-US";
    utterance.rate = 0.85;
    const words = [...spokenText.matchAll(/\S+/g)].map((match) => ({ start: match.index ?? 0, end: (match.index ?? 0) + match[0].length }));
    utterance.onboundary = (event) => {
      const index = words.findIndex((word) => event.charIndex >= word.start && event.charIndex < word.end);
      if (index >= 0) setSpokenWordIndex(index);
    };
    const clear = () => {
      setSpeakingId((current) => current === id ? null : current);
      setSpokenWordIndex(null);
    };
    utterance.onend = clear;
    utterance.onerror = clear;
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    const latestAssistant = [...chat.messages].reverse().find((message) => message.role === "assistant");
    if (!latestAssistant || latestAssistant.id === lastAutoSpokenId.current) return;
    lastAutoSpokenId.current = latestAssistant.id;
    // The first assistant message is the upload greeting, not a generated answer.
    if (chat.messages.length > 1) readMessage(latestAssistant.id, latestAssistant.content);
  }, [chat.id, chat.messages]);

  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [chat.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat.messages.length, loading]);

  useEffect(() => setInput(""), [chat.id]);

  function submit() {
    const text = input.trim();
    if (!text || loading) return;
    onSend(text);
    setInput("");
  }

  const showSuggestions = chat.messages.length === 1 && !loading;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white/50">
      <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3.5 md:px-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-brand">
          <FileIcon name={chat.doc.name} className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{chat.doc.name}</p>
          <p className="mt-0.5 text-xs text-muted">{formatSize(chat.doc.size)} · Ready to discuss</p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-medium text-ink">
          <span className="h-2 w-2 rounded-full bg-ok" />
          Ready
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-8 md:px-8">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          {chat.messages.map((m) =>
            m.role === "assistant" ? (
              <motion.div key={m.id} {...enter} className="flex items-end gap-2.5">
                <Avatar />
                <div className="max-w-[88%]">
                  <div className="rounded-2xl rounded-bl-md border border-line/80 bg-white px-5 py-4 text-[15px] leading-relaxed text-ink shadow-[0_4px_20px_rgba(30,27,75,0.05)]">
                    <div className="space-y-1 whitespace-pre-wrap">
                      {speakingId === m.id
                        ? (() => {
                            let wordIndex = 0;
                            return m.content.split(/(\s+)/).map((part, index) => {
                              if (/^\s+$/.test(part)) return part;
                              if (!/[\p{L}\p{N}]/u.test(part)) return part;
                              const currentWordIndex = wordIndex++;
                              return <span key={"word-" + index} className={spokenWordIndex === currentWordIndex ? "rounded bg-amber-200 px-0.5 text-ink ring-2 ring-amber-200" : undefined}>{part}</span>;
                            });
                          })()
                        : formatMessage(m.content)}
                    </div>
                    <button type="button" onClick={() => speakingId === m.id ? stopReading() : readMessage(m.id, m.content)} aria-label={speakingId === m.id ? "Stop reading answer" : "Read answer aloud"} title={speakingId === m.id ? "Stop reading" : "Read aloud"} className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted transition hover:bg-soft hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                      {speakingId === m.id ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      {speakingId === m.id ? "Stop" : "Listen"}
                    </button>
                  </div>
                  {m.sources && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.sources.map((s) => (
                        <span key={s} className="rounded-full border border-dot bg-soft px-2.5 py-0.5 text-xs font-medium text-brand">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={m.id}
                {...enter}
                className="max-w-[82%] self-end whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand px-5 py-3.5 text-[15px] leading-relaxed text-white shadow-md shadow-brand/15"
              >
                {m.content}
              </motion.div>
            )
          )}

          {loading && (
            <motion.div {...enter} className="flex items-end gap-2.5" aria-live="polite">
              <Avatar />
              <div className="rounded-2xl rounded-bl-md border border-line bg-white px-3 py-1.5">
                <span className="sr-only">Reading your document</span>
                <LottiePlayer data={typing} className="h-8 w-[72px]" />
              </div>
            </motion.div>
          )}

          {showSuggestions && (
            <motion.div
              className="ml-10 grid gap-2.5 sm:grid-cols-3"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }}
            >
              {SUGGESTIONS.map(([title, text]) => (
                <motion.button
                  key={title}
                  variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onSend(title)}
                  className="rounded-2xl border border-line bg-white p-3.5 text-left text-xs text-muted shadow-sm hover:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <b className="mb-0.5 block text-sm font-medium text-brand">{title}</b>
                  {text}
                </motion.button>
              ))}
            </motion.div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-white px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-4xl items-end gap-3 rounded-2xl border border-line bg-white p-3 shadow-[0_8px_28px_rgba(30,27,75,0.08)] transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand-hover/15">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder="Ask about this document"
            aria-label="Your question"
            className="max-h-40 min-h-[44px] min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] text-ink placeholder:text-muted focus:outline-none"
          />
          <VoiceInput
            setPracticeInput={setInput}
            autoStart={autoListen}
            onAutoStartHandled={onAutoListenHandled}
            disabled={loading}
          />
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={submit}
            disabled={!input.trim() || loading}
            aria-label="Send question"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
          >
            <SendHorizonal className="h-5 w-5" />
          </motion.button>
        </div>
        <p className="mx-auto mt-2 max-w-3xl px-1 text-xs text-muted">Enter to send · Shift + Enter for a new line. Voice listening stays on until you stop it.</p>
      </div>
    </div>
  );
}
