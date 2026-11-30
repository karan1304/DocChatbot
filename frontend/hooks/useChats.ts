"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Chat, Message } from "@/types";

const KEY = "docchat:history";

export function useChats() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Load history once on the client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setChats(JSON.parse(raw));
    } catch {
      /* ignore corrupted storage */
    }
    setReady(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(chats));
    } catch {
      /* storage full or unavailable */
    }
  }, [chats, ready]);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeId) ?? null,
    [chats, activeId]
  );

  const addChat = useCallback((chat: Chat) => {
    setChats((prev) => [chat, ...prev]);
    setActiveId(chat.id);
  }, []);

  const addMessage = useCallback((chatId: string, message: Message) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, message] } : c
      )
    );
  }, []);

  const removeChat = useCallback((chatId: string) => {
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    setActiveId((cur) => (cur === chatId ? null : cur));
  }, []);

  return { chats, activeId, setActiveId, activeChat, addChat, addMessage, removeChat, ready };
}
