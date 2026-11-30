import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { question } = (await req.json()) as {
    documentId: string;
    question: string;
    history: unknown[];
  };

  // TODO: retrieve relevant chunks for `documentId` and call your LLM here.
  await new Promise((r) => setTimeout(r, 900)); // simulate latency
  return NextResponse.json({
    sources: ["Page 1", "Page 3"], // TODO: return the real source pages/chunks
    answer: `This is a placeholder answer to: "${question}"\n\nConnect /api/chat to your model to get real answers from the document.`,
  });
}
