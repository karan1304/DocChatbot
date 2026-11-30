import type { Message } from "@/types";

export async function uploadDocument(file: File): Promise<{ documentId: string }> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("http://localhost:3002/api/upload/", { method: "POST", body });
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
}

export async function askQuestion(
  documentId: string,
  question: string,
  history: Message[]
): Promise<{ success: boolean; message: string}> {
  const res = await fetch("http://localhost:3002/api/chat/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}
