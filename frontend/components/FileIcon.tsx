import { FileImage, FileText, File as FileGeneric } from "lucide-react";
import { getExtension } from "@/lib/files";

export default function FileIcon({ name, className }: { name: string; className?: string }) {
  const ext = getExtension(name);
  if ([".jpg", ".jpeg", ".png"].includes(ext)) return <FileImage className={className} />;
  if ([".pdf", ".doc", ".docx", ".txt"].includes(ext)) return <FileText className={className} />;
  return <FileGeneric className={className} />;
}
