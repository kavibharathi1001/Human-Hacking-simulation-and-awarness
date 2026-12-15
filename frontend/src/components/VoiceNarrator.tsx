"use client";

import { useEffect, useState } from "react";

interface VoiceNarratorProps {
  text: string;
  lang: "en" | "ta";
  labelEn?: string;
  labelTa?: string;
}

export function VoiceNarrator({
  text,
  lang,
  labelEn = "Listen (Audio)",
  labelTa = "ஒலியில் கேளுங்கள்",
}: VoiceNarratorProps) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text, lang]);

  const toggleSpeak = () => {
    if (!supported) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices() || [];
    if (lang === "ta") {
      utter.lang = "ta-IN";
      utter.rate = 0.92;
      const taVoice = voices.find((v) => v.lang?.toLowerCase().startsWith("ta"));
      if (taVoice) utter.voice = taVoice;
    } else {
      utter.lang = "en-IN";
      utter.rate = 0.95;
      const enVoice =
        voices.find((v) => v.lang?.toLowerCase() === "en-in") ||
        voices.find((v) => v.lang?.toLowerCase().startsWith("en"));
      if (enVoice) utter.voice = enVoice;
    }
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={toggleSpeak}
      aria-pressed={speaking}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
    >
      <span aria-hidden="true">{speaking ? "⏹" : "🔊"}</span>
      <span>
        {speaking
          ? lang === "ta"
            ? "ஒலியை நிறுத்துக"
            : "Stop Audio"
          : lang === "ta"
          ? labelTa
          : labelEn}
      </span>
    </button>
  );
}
