"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";

type SpeechAlternativeLike = { transcript: string };
type SpeechResultLike = { isFinal: boolean; 0: SpeechAlternativeLike };
type SpeechEventLike = { resultIndex: number; results: ArrayLike<SpeechResultLike> };
type RecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => RecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};

interface Props {
  setPracticeInput: (value: string) => void;
  autoStart?: boolean;
  onAutoStartHandled?: () => void;
  disabled?: boolean;
}

export default function VoiceInput({ setPracticeInput, autoStart = false, onAutoStartHandled, disabled = false }: Props) {
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const handledRef = useRef(false);
  const keepListeningRef = useRef(false);
  const restartTimerRef = useRef<number | null>(null);
  const [listening, setListening] = useState(false);
  const [available, setAvailable] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const browserWindow = window as SpeechWindow;
    setAvailable(Boolean(browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition));
    return () => {
      keepListeningRef.current = false;
      if (restartTimerRef.current !== null) window.clearTimeout(restartTimerRef.current);
      recognitionRef.current?.stop();
    };
  }, []);

  function startListening() {
    const browserWindow = window as SpeechWindow;
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice("Voice input isn’t supported here. You can type your question instead.");
      return;
    }

    setNotice("");
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language || "en-US";
    recognition.onresult = (event) => {
      const transcript = Array.from({ length: event.results.length }, (_, index) => event.results[index])
        .map((result) => result[0]?.transcript ?? "")
        .join("");
      if (transcript) setPracticeInput(transcript);
    };
    recognition.onerror = (event) => {
      keepListeningRef.current = false;
      setListening(false);
      setNotice(event.error === "not-allowed" || event.error === "service-not-allowed"
        ? "Allow microphone access in your browser to ask by voice."
        : "We couldn’t hear that. Try again or type your question.");
    };
    recognition.onend = () => {
      if (!keepListeningRef.current) {
        setListening(false);
        return;
      }
      restartTimerRef.current = window.setTimeout(() => {
        if (!keepListeningRef.current) return;
        try {
          recognition.start();
          setListening(true);
        } catch {
          keepListeningRef.current = false;
          setListening(false);
          setNotice("Voice input stopped. Tap the microphone to try again.");
        }
      }, 250);
    };
    recognitionRef.current = recognition;
    try {
      keepListeningRef.current = true;
      recognition.start();
      setListening(true);
    } catch {
      keepListeningRef.current = false;
      setListening(false);
      setNotice("Voice input couldn’t start. Tap the microphone to try again.");
    }
  }

  useEffect(() => {
    if (!autoStart || handledRef.current) return;
    const timer = window.setTimeout(() => {
      if (handledRef.current) return;
      handledRef.current = true;
      startListening();
      onAutoStartHandled?.();
    }, 0);
    return () => window.clearTimeout(timer);
    // The callback is a one-shot notification; changing its identity must not delay mic startup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  function toggleListening() {
    if (listening) {
      keepListeningRef.current = false;
      if (restartTimerRef.current !== null) window.clearTimeout(restartTimerRef.current);
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    startListening();
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        aria-label={listening ? "Stop voice input" : "Ask by voice"}
        aria-pressed={listening}
        title={available ? (listening ? "Stop listening" : "Ask by voice") : "Voice input may not be supported in this browser"}
        className={`flex h-11 w-11 items-center justify-center rounded-xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${listening ? "voice-listening bg-rose-50 text-rose-600" : "bg-indigo-50 text-brand hover:bg-indigo-100"}`}
      >
        {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </button>
      <span className="max-w-36 text-[11px] leading-tight text-muted" aria-live="polite">
        {listening ? "Listening… speak your question" : notice || "Ask by voice"}
      </span>
    </div>
  );
}
