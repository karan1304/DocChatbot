export type Role = "user" | "assistant";

export interface Message {
  id: string;
  role: Role;
  content: string;
  sources?: string[];
  createdAt: number;
}

export interface DocMeta {
  name: string;
  size: number;
  type: string;
}

export interface Chat {
  id: string;
  title: string;
  documentId: string;
  doc: DocMeta;
  messages: Message[];
  createdAt: number;
}
