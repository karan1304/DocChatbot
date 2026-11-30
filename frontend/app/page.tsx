"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FileText, Plus, Trash2 } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import ChatPanel from "@/components/ChatPanel";
import { useChats } from "@/hooks/useChats";
import { askQuestion, uploadDocument } from "@/lib/api";
import { uid, validateFile } from "@/lib/files";
import type { Message } from "@/types";

export default function Home() {
  const { chats, setActiveId, activeChat, addChat, addMessage, removeChat } =
    useChats();

  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [autoListenChatId, setAutoListenChatId] = useState<string | null>(null);

  const msg = (role: Message["role"], content: string, sources?: string[]): Message => ({
    id: uid(),
    role,
    content,
    sources,
    createdAt: Date.now(),
  });

  async function handleFile(file: File) {
    
    const problem = validateFile(file);

    if (problem) return setUploadError(problem);

    setUploadError(null);
    setUploading(true);
    try {
      const { documentId } = await uploadDocument(file);
      setDone(true); // plays the Lottie success check
      await new Promise((r) => setTimeout(r, 1300));
      const chatId = uid();
      addChat({
        id: chatId,
        title: file.name,
        documentId,
        doc: { name: file.name, size: file.size, type: file.type },
        createdAt: Date.now(),
        messages: [msg("assistant", `I've read "${file.name}". Ask your queries.`)],
      });
      setAutoListenChatId(chatId);
    } catch {
      setUploadError("We couldn't upload this file. Check your connection and try again.");
    } finally {
      setUploading(false);
      setDone(false);
    }
  }

  async function handleSend(text: string) {
    if (!activeChat) return;
    const chat = activeChat;
    addMessage(chat.id, msg("user", text));
    setLoadingId(chat.id);
    try {
      const { success, message } = await askQuestion(chat.documentId, text, chat.messages);
      if (!success || typeof message !== "string") {
        throw new Error("The chat service returned an invalid answer");
      }
      addMessage(chat.id, msg("assistant", message));
    } catch {
      addMessage(chat.id, msg("assistant", "I couldn't get an answer. Send your question again."));
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh bg-canvas text-ink">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white md:flex" aria-label="Document history">
          <div className="flex h-[60px] items-center gap-2.5 border-b border-line px-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white"><FileText className="h-4 w-4" /></span>
            <span className="font-semibold tracking-tight">DocChat</span>
          </div>
          <div className="p-3">
            <button
              onClick={() => {
                setActiveId(null);
                setUploadError(null);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" /> Upload a document
            </button>
          </div>
          <div className="px-4 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted">Your documents</div>
          <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2" aria-label="Recent documents">
            {chats.length ? chats.map((chat) => (
              <div key={chat.id} className={`group flex items-center gap-1 rounded-xl ${activeChat?.id === chat.id ? "bg-soft" : "hover:bg-hover"}`}>
                <button onClick={() => setActiveId(chat.id)} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                  <FileText className="h-4 w-4 shrink-0 text-brand" />
                  <span className="truncate text-[13px] font-medium">{chat.title}</span>
                </button>
                <button onClick={() => removeChat(chat.id)} aria-label={`Remove ${chat.title}`} title="Remove document" className="mr-1 rounded-lg p-2 text-muted opacity-0 transition hover:bg-white hover:text-danger focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand group-hover:opacity-100">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )) : <p className="px-3 py-2 text-xs leading-relaxed text-muted">Uploaded documents will appear here for quick access.</p>}
          </nav>
          <div className="border-t border-line px-4 py-3 text-xs text-muted">Your chats are saved in this browser.</div>
        </aside>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex h-[60px] items-center justify-between border-b border-line bg-white px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="font-semibold md:hidden">DocChat</span>
              {activeChat && <><span className="hidden text-muted md:inline">›</span><span className="truncate font-medium text-ink">{activeChat.doc.name}</span></>}
            </div>
            <div className="flex items-center gap-2">
              <select aria-label="Switch document" value={activeChat?.id ?? ""} onChange={(e) => setActiveId(e.target.value || null)} className="max-w-36 truncate rounded-lg border border-line bg-white px-2 py-2 text-xs text-ink md:hidden">
                <option value="">New document</option>
                {chats.map((chat) => <option key={chat.id} value={chat.id}>{chat.title}</option>)}
              </select>
              <button onClick={() => { setActiveId(null); setUploadError(null); }} className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-brand hover:bg-soft md:flex">
                <Plus className="h-4 w-4" /> New document
              </button>
            </div>
          </div>

          <div className="bg-dots min-h-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChat?.id ?? "upload"}
                className="h-full min-h-0"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {activeChat ? (
                  <ChatPanel
                    chat={activeChat}
                    loading={loadingId === activeChat.id}
                    onSend={handleSend}
                    autoListen={autoListenChatId === activeChat.id}
                    onAutoListenHandled={() => setAutoListenChatId(null)}
                  />
                ) : (
                  <div className="h-full overflow-y-auto">
                    <UploadZone onFile={handleFile} uploading={uploading} done={done} error={uploadError} />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
