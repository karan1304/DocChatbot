import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }

  // TODO: extract text (pdf-parse / mammoth / OCR for images), chunk it,
  // store it in your DB or vector store, and return the real document id.
  return NextResponse.json({ documentId: crypto.randomUUID() });
}
