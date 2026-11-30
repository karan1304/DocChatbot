export const ACCEPTED_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png"];
export const ACCEPT_ATTR = ACCEPTED_EXTENSIONS.join(",");
export const MAX_SIZE_MB = 10;

export function uid(): string {
  return crypto.randomUUID();
}

export function getExtension(name: string): string {
  const i = name.lastIndexOf(".");
  return i === -1 ? "" : name.slice(i).toLowerCase();
}

/** Returns an error message, or null if the file is OK. */
export function validateFile(file: File): string | null {
  if (!ACCEPTED_EXTENSIONS.includes(getExtension(file.name))) {
    return "This file type isn't supported. Upload a PDF, Word, text, JPG, JPEG or PNG file.";
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return `This file is larger than ${MAX_SIZE_MB} MB. Upload a smaller file.`;
  }
  if (file.size === 0) return "This file is empty.";
  return null;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
