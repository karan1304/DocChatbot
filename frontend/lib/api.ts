import type { Message } from "@/types";

const url = process.env.NEXT_PUBLIC_API_URL

export async function uploadDocument(file: File): Promise<{ documentId: string }> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(`${url}/api/upload/`, { method: "POST", body });
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
}

export async function askQuestion(
  documentId: string,
  question: string,
  history: Message[]
): Promise<{ success: boolean; message: string}> {
  const res = await fetch(`${url}/api/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}
