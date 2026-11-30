"use client";

import { useRef, useState } from "react";
import { Loader2, Sparkles, UploadCloud } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ACCEPT_ATTR, MAX_SIZE_MB } from "@/lib/files";
import LottiePlayer from "./LottiePlayer";
import success from "@/lib/lottie/success.json";

gsap.registerPlugin(useGSAP);

const TYPES = [
  { label: "PDF", color: "#F43F5E" },
  { label: "Word", color: "#4F46E5" },
  { label: "TXT", color: "#64748B" },
  { label: "JPG", color: "#10B981" },
  { label: "PNG", color: "#F59E0B" },
];

const STEPS = [
  { title: "Upload", text: "Add one document" },
  { title: "Ask", text: "Type any question" },
  { title: "Get answers", text: "Based on your file" },
];

const LINES = [
  { w: "100%" }, { w: "80%" }, { w: "100%", hl: true }, { w: "65%" }, { w: "100%", hl: true }, { w: "90%" },
];

interface Props {
  onFile: (file: File) => void;
  uploading: boolean;
  done: boolean;
  error: string | null;
}

export default function UploadZone({ onFile, uploading, done, error }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  // GSAP: one entrance timeline, then a slow float on the hero illustration
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-in", { y: 24, opacity: 0, duration: 0.6, stagger: 0.1 })
        .from(".step", { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.3")
        .from(".art-page", { y: 30, rotate: -12, opacity: 0, duration: 0.7 }, 0.2)
        .from(".art-q, .art-r", { scale: 0.6, opacity: 0, duration: 0.5, stagger: 0.15, ease: "back.out(2)" }, 0.6)
        .from(".dz", { y: 28, opacity: 0, duration: 0.6 }, "-=0.3")
        .from(".chip", { scale: 0.8, opacity: 0, stagger: 0.05, duration: 0.3 }, "-=0.2");
      gsap.to(".art-page, .art-q, .art-r", {
        y: -7, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.6, stagger: 0.5,
      });
    },
    { scope: root }
  );

  function pick(files: FileList | null) {
    const file = files?.[0];
    if (file) onFile(file);
  }

  return (
    <div ref={root} className="relative min-h-full overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#EEF2FF,transparent_60%)]">
      <span className="pointer-events-none absolute -right-16 -top-24 h-[340px] w-[340px] rounded-full bg-dot opacity-60 blur-[60px]" />
      <span className="pointer-events-none absolute -left-24 bottom-8 h-[260px] w-[260px] rounded-full bg-[#10B981] opacity-15 blur-[60px]" />

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-[880px] flex-col justify-center px-6 py-10">
        <div className="grid items-center gap-8 md:grid-cols-[1fr_280px]">
          <div>
            <h1 className="hero-in text-3xl font-semibold tracking-tight text-ink md:text-4xl">
              Ask questions about your document
            </h1>
            <p className="hero-in mt-2 text-muted">
              Upload a file first. Then ask anything about what&apos;s inside it.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {STEPS.map((s) => (
                <div key={s.title} className="step flex-1 rounded-xl border border-line bg-white px-3.5 py-3 text-[13px] text-muted">
                  <b className="block text-sm font-medium text-ink">{s.title}</b>
                  {s.text}
                </div>
              ))}
            </div>
          </div>

          {/* illustration */}
          <div className="relative hidden h-[230px] md:block" aria-hidden>
            <div className="art-page absolute left-5 top-2.5 w-[170px] -rotate-[5deg] rounded-2xl border border-line bg-white px-4 py-[18px] shadow-[0_16px_40px_rgba(79,70,229,0.16)]">
              {LINES.map((l, i) => (
                <i key={i} className={`mb-2.5 block h-2 rounded ${l.hl ? "bg-dot" : "bg-line"}`} style={{ width: l.w }} />
              ))}
            </div>
            <div className="art-q absolute right-0 top-[22px] rounded-2xl rounded-br-sm bg-linear-to-br from-brand to-brand-hover px-3.5 py-2.5 text-[13px] text-white shadow-[0_10px_28px_rgba(79,70,229,0.18)]">
              When is the deadline?
            </div>
            <div className="art-r absolute bottom-5 left-[60px] right-2.5 flex items-center gap-2 rounded-2xl rounded-bl-sm border border-line bg-white px-3.5 py-2.5 text-[13px] text-ink shadow-[0_10px_28px_rgba(79,70,229,0.18)]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-brand to-brand-accent text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              March 14 · page 2
            </div>
          </div>
        </div>

        <div className="dz mt-5">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files);
            }}
            aria-describedby={error ? "upload-error upload-help" : "upload-help"}
            className={`group flex min-h-[220px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
              dragging
                ? "border-brand bg-soft"
                : "border-dot bg-linear-to-br from-white to-[#F9FBFF] hover:border-brand hover:from-soft hover:to-soft"
            }`}
          >
            {done ? (
              <>
                <LottiePlayer data={success} loop={false} className="h-20 w-20" />
                <span className="mt-2 font-medium text-ink">Document ready</span>
              </>
            ) : uploading ? (
              <>
                <Loader2 className="h-9 w-9 animate-spin text-brand" />
                <span className="mt-4 font-medium text-ink">Uploading…</span>
              </>
            ) : (
              <>
                <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-linear-to-br from-[#E0E7FF] to-soft shadow-[0_0_0_8px_rgba(99,102,241,0.08)] transition-transform group-hover:scale-110">
                  <UploadCloud className="h-7 w-7 text-brand" />
                </span>
                <span className="mt-4 font-medium text-ink">Drop your document here</span>
                <span className="mt-1 text-sm text-muted">or click to browse · up to {MAX_SIZE_MB} MB</span>
              </>
            )}
          </button>
        </div>

        <div id="upload-help" className="mt-5 flex flex-wrap items-center gap-2">
          {TYPES.map((t) => (
            <span key={t.label} className="chip flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} />
              {t.label}
            </span>
          ))}
          <span className="ml-auto text-xs text-muted">PDF, DOCX, TXT, JPG or PNG · max {MAX_SIZE_MB} MB</span>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTR}
          className="hidden"
          onChange={(e) => {
            pick(e.target.files);
            e.target.value = ""; // allow re-selecting the same file
          }}
        />

        {error && (
          <p id="upload-error" role="alert" className="mt-4 rounded-lg border border-danger-line bg-danger-soft px-4 py-3 text-sm text-ink">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
