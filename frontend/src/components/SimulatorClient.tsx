"use client";

import React, { useEffect, useRef, useState } from "react";
import branding from "../../branding.config.json";
import {
  UI,
  REDFLAG_OPTIONS,
  DOCUMENTARIES,
  DAILY_NEWS,
  SCENARIOS,
  GLOBAL_ATLAS,
} from "../data/simulatorData";

type Lang = "en" | "ta";
type Tab = "lab" | "atlas" | "documentary" | "news" | "sources";
type Phase = "list" | "briefing" | "play" | "debrief";
type SimMode = "roleplay" | "guided";

interface RoleplayMessage {
  role: "scammer" | "user" | "system";
  text: string;
}

const DEPARTMENT_PROS = [
  {
    badge: "MHA · I4C & 7 JCCTs",
    title: {
      en: "Indian Cyber Crime Coordination Centre (I4C) & 1930 CFCFRMS",
      ta: "இந்திய சைபர் கிரைம் ஒருங்கிணைப்பு மையம் (I4C) & 1930",
    },
    desc: {
      en: "Coordinates 7 Joint Cyber Crime Coordination Teams, runs NCRP/1930, and operates the Suspect Registry (32.08 lakh mule accounts flagged; >₹11,158 crore saved).",
      ta: "1930 உதவி எண், NCRP தளம் மற்றும் Suspect Registry மூலம் 32.08 லட்சம் Mule கணக்குகளை முடக்கி ₹11,158+ கோடியைக் காப்பாற்றியுள்ளது.",
    },
  },
  {
    badge: "MeitY · CERT-In",
    title: {
      en: "Indian Computer Emergency Response Team (CERT-In)",
      ta: "இந்திய கணினி அவசரகாலப் பதிலளிப்புக் குழு (CERT-In)",
    },
    desc: {
      en: "National nodal agency for incident response, vulnerability notes, and enterprise advisories such as CIAD-2026-0037 (OAuth Device-Code & BEC) and CIAD-2024-0060 (Deepfakes).",
      ta: "CIAD-2026-0037 (OAuth & BEC) மற்றும் CIAD-2024-0060 (Deepfake) போன்ற தேசிய தொழில்நுட்ப எச்சரிக்கைகளை வெளியிடுகிறது.",
    },
  },
  {
    badge: "State Police · TN Cyber Crime Wing",
    title: {
      en: "State Cyber Crime Wings & Cyber Arangam",
      ta: "மாநில சைபர் கிரைம் பிரிவு & தமிழ்நாடு சைபர் அரங்கம்",
    },
    desc: {
      en: "Frontline investigators freezing siphoned funds (TN CCW froze ₹771.98 crore in 2024) and running 7,706+ Cyber Arangam school, college, and public awareness drives.",
      ta: "தமிழ்நாடு சைபர் கிரைம் பிரிவு 2024-ல் ₹771.98 கோடியை முடக்கியதுடன் 7,706+ சைபர் அரங்கம் விழிப்புணர்வு முகாம்களை நடத்தியுள்ளது.",
    },
  },
  {
    badge: "DoT · Sanchar Saathi & Bank SOCs",
    title: {
      en: "Telecom Chakshu & Banking Fraud Operations",
      ta: "தொலைத்தொடர்பு சக்ஷு (Chakshu) & வங்கி SOC குழுக்கள்",
    },
    desc: {
      en: "Blocks spoofed SIMs/IMEIs (15.75 lakh SIMs & 5.77 lakh IMEIs blocked) and executes real-time Golden Hour lien-marking across Indian banks.",
      ta: "15.75 லட்சம் போலி SIM-களையும் 5.77 லட்சம் IMEI-களையும் முடக்கி, வங்கிகளில் உடனடிப் பணத் தடுப்பு நடவடிக்கை எடுக்கிறது.",
    },
  },
];

export function SimulatorClient() {
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<Tab>("lab");
  const [fontScale, setFontScale] = useState<number>(100);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [autoVoice, setAutoVoice] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [liveMsg, setLiveMsg] = useState<string>("");

  const [trackFilter, setTrackFilter] = useState<"all" | "citizen" | "pro">("all");
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("list");
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [simMode, setSimMode] = useState<SimMode>("roleplay");

  const [roleplayLog, setRoleplayLog] = useState<RoleplayMessage[]>([]);
  const [roleplayTurn, setRoleplayTurn] = useState<number>(0);
  const [roleplayOutcome, setRoleplayOutcome] = useState<"safe" | "risky" | null>(null);
  const [roleplayExplanation, setRoleplayExplanation] = useState<string>("");
  const [roleplayPiiWarning, setRoleplayPiiWarning] = useState<boolean>(false);
  const [rpInput, setRpInput] = useState<string>("");
  const [duoXp, setDuoXp] = useState<number>(0);
  const [rpFeedback, setRpFeedback] = useState<{ type: "correct" | "wrong"; text: string; hasNext?: boolean; nextStage?: number } | null>(null);
  const [micListening, setMicListening] = useState<boolean>(false);
  const [micNotice, setMicNotice] = useState<string>("");

  const [lastOutcome, setLastOutcome] = useState<"safe" | "risky" | null>(null);
  const [lastExplanation, setLastExplanation] = useState<string>("");
  const [spottedIds, setSpottedIds] = useState<Set<string>>(new Set());
  const [checkedRedFlags, setCheckedRedFlags] = useState<Set<string>>(new Set());
  const [activeDocId, setActiveDocId] = useState<string>("doc-oswal-2024");
  const [newsFilter, setNewsFilter] = useState<string>("all");

  const chatBoxRef = useRef<HTMLDivElement | null>(null);

  const t = (key: string): string => UI[lang]?.[key] || UI.en[key] || key;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.style.fontSize = `${fontScale}%`;
    if (highContrast) {
      document.documentElement.setAttribute("data-contrast", "high");
    } else {
      document.documentElement.removeAttribute("data-contrast");
    }
  }, [lang, fontScale, highContrast]);

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine !== false : true);
    const onUp = () => setIsOnline(true);
    const onDown = () => setIsOnline(false);
    window.addEventListener("online", onUp);
    window.addEventListener("offline", onDown);
    return () => {
      window.removeEventListener("online", onUp);
      window.removeEventListener("offline", onDown);
    };
  }, []);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [roleplayLog]);

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakText = (textToRead: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setLiveMsg(t("voiceUnsupported"));
      return;
    }
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToRead);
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
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const initRoleplay = (sc: any, targetLang: Lang = lang) => {
    setRoleplayLog([{ role: "scammer", text: sc.stages[0].message[targetLang] }]);
    setRoleplayTurn(0);
    setRoleplayOutcome(null);
    setRoleplayExplanation("");
    setRoleplayPiiWarning(false);
    setRpInput("");
    setRpFeedback(null);
    setMicNotice("");
  };

  const openScenario = (scenarioId: string) => {
    stopSpeaking();
    const sc = SCENARIOS.find((item: any) => item.id === scenarioId);
    setTab("lab");
    setActiveScenarioId(scenarioId);
    setPhase("briefing");
    setStageIndex(0);
    setLastOutcome(null);
    setLastExplanation("");
    if (sc) initRoleplay(sc);
  };

  const openDocumentary = (docId: string) => {
    stopSpeaking();
    setTab("documentary");
    setActiveDocId(docId);
  };

  const startMicReply = (sc: any) => {
    const win = window as any;
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setLiveMsg(t("micUnsupported"));
      setMicNotice(t("micUnsupported"));
      return;
    }
    setMicNotice("");
    stopSpeaking();
    const rec = new SR();
    rec.lang = lang === "ta" ? "ta-IN" : "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setMicListening(true);
    rec.onresult = (event: any) => {
      const spoken = event.results[0][0].transcript;
      setMicListening(false);
      evaluateRoleplayReply(sc, spoken);
    };
    rec.onerror = () => setMicListening(false);
    rec.onend = () => setMicListening(false);
    rec.start();
  };

  const evaluateRoleplayReply = (sc: any, rawText: string) => {
    let cleanText = rawText.trim();
    if (!cleanText) return;

    if (/\b\d{6,12}\b/.test(cleanText)) {
      setRoleplayPiiWarning(true);
      cleanText = cleanText.replace(/\b\d{6,12}\b/g, "[MASKED]");
    } else {
      setRoleplayPiiWarning(false);
    }

    const nextLog: RoleplayMessage[] = [...roleplayLog, { role: "user", text: cleanText }];
    const lower = cleanText.toLowerCase();

    const strongSafeRegex =
      /(1930|cybercrime|chakshu|hang\s*up|block|police\s*station|scam|fraud|fake|won't\s*pay|will\s*not\s*pay|no\s*pin|no\s*otp|no\s*anydesk|never\s*share|verify\s*official|call\s*my\s*family|ask\s*my|நிறுத்து|போலி|மோசடி|காவல்துறை|தர\s*மாட்டேன்|பணம்\s*அனுப்ப|மாட்டேன்|குடும்ப|புகார்)/i;
    const riskyRegex =
      /^(ok|okay|yes|sure|done|sent|sending|here|சரி|அனுப்பு|இதோ)|(enter(ing)?\s*pin|install(ing)?\s*anydesk|share\s*code|pay(ing)?\s*now|download(ing)?|otp\s*is|code\s*is|அனுப்புகிறேன்|நிறுவுகிறேன்|சரி\s*அனுப்பு)/i;

    if (riskyRegex.test(lower) && !strongSafeRegex.test(lower)) {
      const st = sc.stages[Math.min(roleplayTurn, sc.stages.length - 1)];
      const riskyChoice =
        st.choices.find((c: any) => c.outcome === "risky") ||
        sc.stages[0].choices.find((c: any) => c.outcome === "risky");
      const exp = riskyChoice ? riskyChoice.explanation[lang] : sc.redFlags[lang][0];
      setRoleplayLog(nextLog);
      setRpFeedback({ type: "wrong", text: exp });
      setRoleplayExplanation(exp);
      if (autoVoice) speakText(`${t("duoWrongTitle")}. ${exp}`);
      setRpInput("");
      return;
    }

    if (strongSafeRegex.test(lower)) {
      const st = sc.stages[Math.min(roleplayTurn, sc.stages.length - 1)];
      const safeChoice =
        st.choices.find((c: any) => c.outcome === "safe") ||
        sc.stages[0].choices.find((c: any) => c.outcome === "safe");
      const exp = safeChoice ? safeChoice.explanation[lang] : sc.actions[lang][0];
      const decisiveStop =
        /(1930|cybercrime|chakshu|hang\s*up|block|disconnect|நிறுத்து|துண்டிக்க|புகார்)/i.test(lower);
      setDuoXp((x) => x + 20);
      if (roleplayTurn === 0 && !decisiveStop && sc.stages.length > 1) {
        setRoleplayLog(nextLog);
        setRpFeedback({ type: "correct", text: exp, hasNext: true, nextStage: 1 });
        if (autoVoice) speakText(`${t("duoCorrectTitle")}. ${exp}`);
        setRpInput("");
        return;
      }

      const defeatLine =
        lang === "ta"
          ? "[மோசடியாளர் பயந்து அழைப்பைத் துண்டித்துவிட்டார்]"
          : "[The scammer panicked and disconnected immediately]";
      setRoleplayLog([...nextLog, { role: "system", text: defeatLine }]);
      setRoleplayOutcome("safe");
      setRoleplayExplanation(exp);
      setRpFeedback({ type: "correct", text: exp, hasNext: false });
      setSpottedIds((prev) => new Set(prev).add(sc.id));
      if (autoVoice) speakText(`${t("duoCorrectTitle")}. ${exp}`);
      setRpInput("");
      return;
    }

    const nextTurn = roleplayTurn + 1;
    setRoleplayTurn(nextTurn);
    const nextSt = sc.stages[Math.min(nextTurn, sc.stages.length - 1)];
    const stallReply =
      nextTurn === 1 && sc.stages.length > 1
        ? nextSt.message[lang]
        : lang === "ta"
        ? "நான் அதிகாரப்பூர்வமாகப் பேசுகிறேன்! கேள்வி கேட்டு நேரத்தை வீணாக்காதீர்கள்—உடனே நான் சொல்வதைச் செய்யுங்கள்!"
        : "Stop wasting time asking questions! This is urgent official verification—do it right now or face consequences!";
    setRoleplayLog([...nextLog, { role: "scammer", text: stallReply }]);
    if (autoVoice) speakText(stallReply);
    setRpInput("");
  };

  const activeScenario = SCENARIOS.find((s: any) => s.id === activeScenarioId);
  const activeDoc = DOCUMENTARIES.find((d: any) => d.id === activeDocId) || DOCUMENTARIES[0];
  const visibleScenarios =
    trackFilter === "all" ? SCENARIOS : SCENARIOS.filter((s: any) => s.track === trackFilter);
  const visibleNews =
    newsFilter === "all" ? DAILY_NEWS : DAILY_NEWS.filter((n: any) => n.category === newsFilter);

  const bgClass = highContrast ? "bg-black text-white" : "bg-white text-slate-900";
  const cardClass = highContrast
    ? "bg-black border border-yellow-400 text-white"
    : "bg-white border border-slate-200 text-slate-900";
  const subtleClass = highContrast
    ? "bg-slate-900 border border-yellow-400 text-yellow-200"
    : "bg-slate-50 border border-slate-200 text-slate-800";
  const mutedClass = highContrast ? "text-yellow-300" : "text-slate-600";

  return (
    <div className={`min-h-screen flex flex-col ${bgClass}`}>
      {/* GIGW 3.0 Top Accessibility Utility Bar */}
      <div className={`${subtleClass} border-b text-xs sm:text-sm`} role="region" aria-label="Accessibility and Language Controls">
        <div className="max-w-5xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold tracking-tight">{t("utilBadge")}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                isOnline
                  ? "bg-green-100 text-green-800 border-green-300"
                  : "bg-amber-100 text-amber-900 border-amber-300"
              }`}
              role="status"
            >
              {isOnline ? t("netOnline") : t("netOffline")}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded border border-slate-300 overflow-hidden" role="group" aria-label="Text size controls">
              <button type="button" onClick={() => setFontScale((s) => Math.max(87.5, s - 12.5))} className="px-2 py-1 font-semibold hover:opacity-80" aria-label="Decrease text size">A-</button>
              <button type="button" onClick={() => setFontScale(100)} className="px-2 py-1 border-x border-slate-300 font-semibold hover:opacity-80" aria-label="Reset text size">A</button>
              <button type="button" onClick={() => setFontScale((s) => Math.min(125, s + 12.5))} className="px-2 py-1 font-semibold hover:opacity-80" aria-label="Increase text size">A+</button>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !autoVoice;
                setAutoVoice(next);
                if (!next) stopSpeaking();
                setLiveMsg(next ? t("voiceAutoOn") : t("voiceAutoOff"));
              }}
              className="px-2.5 py-1 rounded border border-slate-400 font-medium hover:opacity-80"
              aria-pressed={autoVoice}
            >
              {autoVoice ? `🔊 ${t("voiceAutoOn")}` : `🔈 ${t("voiceAutoOff")}`}
            </button>
            <button
              type="button"
              onClick={() => setHighContrast((c) => !c)}
              className="px-2.5 py-1 rounded border border-slate-400 font-medium hover:opacity-80"
              aria-pressed={highContrast}
            >
              {t("highContrast")}
            </button>
            <div className="inline-flex rounded border border-blue-700 overflow-hidden" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setLang("en");
                }}
                aria-pressed={lang === "en"}
                className={`px-2.5 py-1 font-semibold ${lang === "en" ? "bg-blue-700 text-white" : "bg-white text-blue-800"}`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setLang("ta");
                }}
                aria-pressed={lang === "ta"}
                className={`px-2.5 py-1 font-semibold ${lang === "ta" ? "bg-blue-700 text-white" : "bg-white text-blue-800"}`}
              >
                தமிழ்
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Helpline Ribbon */}
      <div className="bg-red-700 text-white text-xs sm:text-sm" role="region" aria-label="Official Cybercrime Emergency Helpline">
        <div className="max-w-5xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium">
            {lang === "ta" ? (
              <>இணைய மோசடியில் பணம் இழந்தீர்களா? உடனே <strong>1930</strong> அழைக்கவும் அல்லது <strong>cybercrime.gov.in</strong> தளத்தில் புகாரளிக்கவும்.</>
            ) : (
              <>Lost money to cyber fraud? Dial <strong>1930</strong> immediately (Golden Hour) or report at <strong>cybercrime.gov.in</strong>.</>
            )}
          </p>
          <div className="flex items-center gap-3 font-semibold underline">
            <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a>
            <a href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener noreferrer">Chakshu (DoT)</a>
          </div>
        </div>
      </div>

      {/* White-Label Institutional Header */}
      <header className={`${cardClass} border-b`}>
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold text-base shrink-0" aria-hidden="true">
              HS
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold leading-tight">{branding.orgName[lang]}</h1>
              <p className={`text-xs ${mutedClass}`}>{branding.departmentSubtitle[lang]}</p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-1.5" aria-label="Primary sections">
            {(
              [
                ["lab", t("tabLab")],
                ["atlas", t("tabAtlas")],
                ["documentary", t("tabDoc")],
                ["news", t("tabNews")],
                ["sources", t("tabSources")],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setTab(id);
                }}
                aria-current={tab === id ? "page" : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap ${
                  tab === id ? "bg-blue-700 text-white" : subtleClass
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <div className="sr-only" aria-live="polite" aria-atomic="true">{liveMsg}</div>

        {/* TAB 1: SIMULATION LAB */}
        {tab === "lab" && (
          <section className="space-y-5">
            <div className={`${subtleClass} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3`}>
              <div>
                <p className="text-sm font-semibold">{t("privacyTitle")}</p>
                <p className={`text-xs ${mutedClass}`}>{t("privacyDesc")}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className={`text-xs ${mutedClass}`}>{t("duoXpLabel")}</div>
                  <div className="text-lg font-bold text-amber-700">⚡ {duoXp}</div>
                </div>
                <div className="text-right">
                  <div className={`text-xs ${mutedClass}`}>{t("scoreLabel")}</div>
                  <div className="text-lg font-bold text-green-700">{spottedIds.size} / {SCENARIOS.length}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSpottedIds(new Set());
                    setCheckedRedFlags(new Set());
                    setDuoXp(0);
                    setPhase("list");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${cardClass}`}
                >
                  {t("resetBtn")}
                </button>
              </div>
            </div>

            {phase === "list" && (
              <>
                <div className={`${cardClass} rounded-xl p-4 border-l-4 border-l-blue-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-red-700">
                      {DAILY_NEWS[0].date} &middot; {DAILY_NEWS[0].badge[lang]}
                    </span>
                    <p className="text-sm font-bold mt-0.5">{DAILY_NEWS[0].headline[lang]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("news")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 ${subtleClass}`}
                  >
                    {t("openNewsBtn")} &rarr;
                  </button>
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter simulations by audience">
                  {(
                    [
                      ["all", t("trackAll")],
                      ["citizen", t("trackCitizen")],
                      ["pro", t("trackPro")],
                    ] as ["all" | "citizen" | "pro", string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTrackFilter(id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
                        trackFilter === id ? "bg-blue-700 text-white" : cardClass
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {visibleScenarios.map((sc: any) => {
                    const done = spottedIds.has(sc.id);
                    const isPro = sc.track === "pro";
                    return (
                      <article
                        key={sc.id}
                        className={`${cardClass} rounded-xl p-5 flex flex-col justify-between gap-4 shadow-sm ${
                          isPro ? "border-t-4 border-t-slate-800" : ""
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${subtleClass} ${isPro ? "text-slate-900" : "text-blue-700"}`}>
                              {sc.channelBadge[lang]}
                            </span>
                            {done && (
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-800">
                                &#10003; {t("spottedBadge")}
                              </span>
                            )}
                          </div>
                          <h2 className="text-lg font-bold mb-2">{sc.title[lang]}</h2>
                          <p className={`text-sm ${mutedClass} mb-3`}>{sc.summary[lang]}</p>
                          <div className={`${subtleClass} rounded-lg p-2.5 text-xs ${mutedClass}`}>
                            <strong className="text-blue-700">{t("realCaseLabel")}:</strong> {sc.realCaseTeaser[lang]}
                          </div>
                        </div>
                        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openDocumentary(sc.relatedDocId)}
                            className="text-xs font-semibold underline text-blue-700"
                          >
                            {t("readDocBtn")}
                          </button>
                          <button
                            type="button"
                            onClick={() => openScenario(sc.id)}
                            className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800"
                          >
                            {done ? t("replayBtn") : t("startBtn")}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Quick Zero-PII Scam Red-Flag Checker */}
                <div className={`${cardClass} rounded-xl p-5`}>
                  <h2 className="text-base sm:text-lg font-bold mb-1">{t("checkerTitle")}</h2>
                  <p className={`text-xs sm:text-sm ${mutedClass} mb-4`}>{t("checkerSub")}</p>
                  <div className="space-y-2 mb-4">
                    {REDFLAG_OPTIONS.map((opt: any) => {
                      const checked = checkedRedFlags.has(opt.id);
                      return (
                        <label key={opt.id} className={`flex items-start gap-2.5 p-2.5 rounded-lg ${subtleClass} cursor-pointer text-xs sm:text-sm`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setCheckedRedFlags((prev) => {
                                const next = new Set(prev);
                                if (next.has(opt.id)) next.delete(opt.id);
                                else next.add(opt.id);
                                return next;
                              });
                            }}
                            className="mt-0.5 h-4 w-4 accent-blue-700"
                          />
                          <span>{opt.label[lang]}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className={`rounded-lg p-3.5 border-l-4 ${checkedRedFlags.size > 0 ? "bg-red-50 border-red-700 text-red-950" : `${subtleClass} border-slate-400`}`} role="status">
                    <p className="text-xs sm:text-sm font-bold">{checkedRedFlags.size > 0 ? t("checkerHighRisk") : t("checkerSafe")}</p>
                    {checkedRedFlags.size > 0 && <p className="text-xs mt-1">{t("checkerAction")}</p>}
                  </div>
                </div>
              </>
            )}

            {/* BRIEFING / PLAY / DEBRIEF */}
            {phase !== "list" && activeScenario && (
              <div className="space-y-4">
                <div className="bg-amber-100 text-amber-900 border border-amber-400 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2" role="status">
                  <span>&#128737; {t("safeBadge")}</span>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setPhase("list");
                    }}
                    className="underline font-semibold"
                  >
                    {t("backBtn")}
                  </button>
                </div>

                {phase === "briefing" && (
                  <div className={`${cardClass} rounded-xl p-6 max-w-2xl mx-auto`}>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${subtleClass} text-blue-700`}>
                      {activeScenario.channelBadge[lang]}
                    </span>
                    <h2 className="text-xl font-bold mt-3 mb-2">{activeScenario.title[lang]}</h2>
                    <p className={`text-xs ${mutedClass} mb-3`}>{activeScenario.realCaseTeaser[lang]}</p>
                    <div className={`${subtleClass} rounded-lg p-4 my-4`}>
                      <h3 className="text-sm font-bold mb-1">{t("briefingTitle")}</h3>
                      <p className={`text-sm ${mutedClass}`}>{t("briefingConsent")}</p>
                    </div>
                    <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Simulation interaction mode">
                      <button
                        type="button"
                        onClick={() => setSimMode("roleplay")}
                        className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold ${simMode === "roleplay" ? "bg-blue-700 text-white" : subtleClass}`}
                      >
                        💬 {t("modeRoleplay")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimMode("guided")}
                        className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold ${simMode === "guided" ? "bg-blue-700 text-white" : subtleClass}`}
                      >
                        📋 {t("modeGuided")}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        initRoleplay(activeScenario);
                        setStageIndex(0);
                        setPhase("play");
                      }}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800"
                    >
                      {t("beginScenario")}
                    </button>
                  </div>
                )}

                {phase === "play" && simMode === "roleplay" && (() => {
                  const totalSteps = Math.max(activeScenario.stages.length, 1);
                  const pct =
                    roleplayOutcome === "safe"
                      ? 100
                      : Math.min(
                          95,
                          Math.round(((roleplayTurn + (rpFeedback?.type === "correct" ? 1 : 0.35)) / totalSteps) * 100)
                        );
                  const latestScammerMsg = [...roleplayLog].reverse().find((m) => m.role === "scammer");
                  return (
                    <div className={`${cardClass} rounded-xl p-5 sm:p-6 max-w-2xl mx-auto space-y-4`}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                            <span>{t("duoProgress")}</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                            <div className="h-full bg-green-600 transition-all duration-300" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
                          ⚡ {duoXp} {t("duoXpLabel")}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-red-700">{t("roleplayBadge")}</div>
                          <h2 className="text-base sm:text-lg font-bold">{activeScenario.title[lang]}</h2>
                          <div className={`text-xs ${mutedClass}`}>{activeScenario.stages[0].sender[lang]}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            stopSpeaking();
                            setSimMode("guided");
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${subtleClass}`}
                        >
                          📋 {t("modeGuided")}
                        </button>
                      </div>

                      <div className="rounded-xl p-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span className={`w-2.5 h-2.5 rounded-full ${isSpeaking ? "bg-green-400 animate-pulse" : "bg-red-500"}`} />
                          <span>📞 {t("callAudioLabel")}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (latestScammerMsg) speakText(latestScammerMsg.text);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white"
                          aria-pressed={isSpeaking}
                        >
                          {isSpeaking ? `⏹ ${t("stopAudioBtn")}` : `🔊 ${t("hearCallBtn")}`}
                        </button>
                      </div>

                      <p className={`text-xs ${mutedClass}`}>{t("roleplayHint")}</p>

                      <div ref={chatBoxRef} className={`${subtleClass} rounded-xl p-4 space-y-3 max-h-80 overflow-y-auto`} aria-live="polite">
                        {roleplayLog.map((msg, i) =>
                          msg.role === "system" ? (
                            <div key={i} className="text-center text-xs font-bold text-green-800 bg-green-100 rounded-lg py-2 px-3">
                              {msg.text}
                            </div>
                          ) : (
                            <div key={i} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                              <span className={`text-[11px] font-bold uppercase tracking-wide ${mutedClass} mb-1`}>
                                {msg.role === "user" ? t("youLabel") : t("scammerLabel")}
                              </span>
                              <div
                                className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                                  msg.role === "user" ? "bg-blue-700 text-white" : `${cardClass} border-l-4 border-l-red-600`
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          )
                        )}
                      </div>

                      {roleplayPiiWarning && (
                        <div className="rounded-lg bg-amber-100 text-amber-900 border border-amber-300 px-3 py-2 text-xs font-semibold" role="alert">
                          {t("roleplayPiiWarn")}
                        </div>
                      )}

                      {micNotice && (
                        <div className="rounded-lg bg-blue-50 text-blue-900 border border-blue-300 px-3 py-2 text-xs font-semibold" role="status">
                          {micNotice}
                        </div>
                      )}

                      {rpFeedback ? (
                        <div
                          className={`rounded-xl p-4 border-l-4 ${
                            rpFeedback.type === "correct"
                              ? "bg-green-50 border-green-700 text-green-950"
                              : "bg-red-50 border-red-700 text-red-950"
                          }`}
                          role="status"
                        >
                          <div className="text-sm font-bold mb-1">
                            {rpFeedback.type === "correct" ? `✅ ${t("duoCorrectTitle")}` : `⚠️ ${t("duoWrongTitle")}`}
                          </div>
                          <p className="text-xs sm:text-sm mb-3">{rpFeedback.text}</p>
                          <div className="flex flex-wrap gap-2">
                            {rpFeedback.type === "wrong" ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopSpeaking();
                                    setRoleplayLog((prev) => prev.slice(0, -1));
                                    setRpFeedback(null);
                                  }}
                                  className="px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white"
                                >
                                  ↻ {t("duoRetryBtn")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopSpeaking();
                                    setLastOutcome("risky");
                                    setLastExplanation(rpFeedback.text);
                                    setPhase("debrief");
                                  }}
                                  className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-red-700 hover:bg-red-800 text-white"
                                >
                                  {t("duoFinishDebrief")}
                                </button>
                              </>
                            ) : rpFeedback.hasNext && typeof rpFeedback.nextStage === "number" ? (
                              <button
                                type="button"
                                onClick={() => {
                                  stopSpeaking();
                                  const nxt = rpFeedback.nextStage as number;
                                  setRoleplayTurn(nxt);
                                  const nextMsg = activeScenario.stages[nxt].message[lang];
                                  setRoleplayLog((prev) => [...prev, { role: "scammer", text: nextMsg }]);
                                  setRpFeedback(null);
                                  if (autoVoice) speakText(nextMsg);
                                }}
                                className="px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-green-700 hover:bg-green-800 text-white"
                              >
                                {t("duoContinueBtn")} →
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  stopSpeaking();
                                  setLastOutcome("safe");
                                  setLastExplanation(rpFeedback.text);
                                  setPhase("debrief");
                                }}
                                className="px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-green-700 hover:bg-green-800 text-white"
                              >
                                {t("roleplayFinishSafe")} →
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <>
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (rpInput.trim()) evaluateRoleplayReply(activeScenario, rpInput);
                            }}
                            className="flex flex-col sm:flex-row gap-2"
                          >
                            <input
                              type="text"
                              value={rpInput}
                              onChange={(e) => setRpInput(e.target.value)}
                              className={`flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm ${cardClass}`}
                              placeholder={t("roleplayPlaceholder")}
                              autoComplete="off"
                            />
                            <button
                              type="button"
                              onClick={() => startMicReply(activeScenario)}
                              className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold shrink-0 ${
                                micListening ? "bg-red-600 text-white animate-pulse" : subtleClass
                              }`}
                            >
                              🎙️ {micListening ? t("micListening") : t("micBtn")}
                            </button>
                            <button type="submit" className="px-4 py-2.5 rounded-xl text-sm font-semibold btn-primary shrink-0">
                              {t("roleplaySend")}
                            </button>
                          </form>
                          <div className="space-y-2 pt-1">
                            <div className={`text-xs font-semibold ${mutedClass}`}>{t("roleplayQuickLabel")}</div>
                            <div className="grid grid-cols-1 gap-2">
                              {activeScenario.stages[Math.min(roleplayTurn, activeScenario.stages.length - 1)].choices.map((ch: any, idx: number) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    const nextLog: RoleplayMessage[] = [...roleplayLog, { role: "user", text: ch.text[lang] }];
                                    if (typeof ch.nextStage === "number") {
                                      setDuoXp((x) => x + 20);
                                      setRoleplayLog(nextLog);
                                      setRpFeedback({
                                        type: "correct",
                                        text: ch.explanation ? ch.explanation[lang] : activeScenario.actions[lang][0],
                                        hasNext: true,
                                        nextStage: ch.nextStage,
                                      });
                                    } else if (ch.outcome === "safe") {
                                      setDuoXp((x) => x + 20);
                                      setRoleplayLog([
                                        ...nextLog,
                                        {
                                          role: "system",
                                          text: lang === "ta" ? "[மோசடியாளர் பயந்து அழைப்பைத் துண்டித்துவிட்டார்]" : "[The scammer panicked and disconnected immediately]",
                                        },
                                      ]);
                                      setSpottedIds((prev) => new Set(prev).add(activeScenario.id));
                                      setRoleplayOutcome("safe");
                                      setRoleplayExplanation(ch.explanation[lang]);
                                      setRpFeedback({ type: "correct", text: ch.explanation[lang], hasNext: false });
                                    } else {
                                      setRoleplayLog(nextLog);
                                      setRpFeedback({ type: "wrong", text: ch.explanation[lang] });
                                    }
                                  }}
                                  className={`text-left p-3 rounded-xl ${subtleClass} hover:border-blue-700 border transition text-xs sm:text-sm font-medium`}
                                >
                                  &ldquo;{ch.text[lang]}&rdquo;
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()}

                {phase === "play" && simMode === "guided" && (
                  <div className={`${cardClass} rounded-xl p-6 max-w-2xl mx-auto`}>
                    <div className={`flex items-center justify-between text-xs ${mutedClass} mb-3`}>
                      <span className="font-semibold">{activeScenario.title[lang]}</span>
                      <span>{t("stageLabel")} {stageIndex + 1} {t("ofLabel")} {activeScenario.stages.length}</span>
                    </div>
                    <div className={`rounded-xl ${subtleClass} p-5 border-l-4 border-l-blue-700 mb-5`}>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className={`text-xs font-bold uppercase tracking-wide ${mutedClass}`}>
                          {activeScenario.stages[stageIndex].sender[lang]}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const st = activeScenario.stages[stageIndex];
                            speakText(`${st.sender[lang]}. ${st.message[lang]}`);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold ${cardClass}`}
                        >
                          {isSpeaking ? `⏹ ${t("stopAudioBtn")}` : `🔊 ${t("listenBtn")}`}
                        </button>
                      </div>
                      <p className="text-base font-medium leading-relaxed">{activeScenario.stages[stageIndex].message[lang]}</p>
                    </div>
                    <div className="space-y-3" role="group" aria-label="Simulation response choices">
                      {activeScenario.stages[stageIndex].choices.map((ch: any, idx: number) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (typeof ch.nextStage === "number") {
                              setStageIndex(ch.nextStage);
                            } else {
                              setLastOutcome(ch.outcome);
                              setLastExplanation(ch.explanation[lang]);
                              if (ch.outcome === "safe") setSpottedIds((prev) => new Set(prev).add(activeScenario.id));
                              setPhase("debrief");
                            }
                          }}
                          className={`w-full text-left p-4 rounded-xl ${cardClass} hover:border-blue-700 border-2 transition font-medium text-sm sm:text-base`}
                        >
                          {ch.text[lang]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {phase === "debrief" && (
                  <div className={`${cardClass} rounded-xl p-6 space-y-5`}>
                    <div className={`rounded-xl p-5 border-l-4 ${lastOutcome === "safe" ? "bg-green-50 border-green-700 text-green-950" : "bg-red-50 border-red-700 text-red-950"}`}>
                      <h2 className="text-lg font-bold mb-1">{lastOutcome === "safe" ? t("outcomeSafeTitle") : t("outcomeRiskyTitle")}</h2>
                      <p className="text-sm">{lastExplanation}</p>
                    </div>
                    <div>
                      <h3 className="text-base font-bold mb-3">{t("xrayTitle")}</h3>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {activeScenario.triggers[lang].map((tr: string, i: number) => (
                          <span key={i} className={`text-xs font-semibold px-3 py-1 rounded-full ${subtleClass}`}>{tr}</span>
                        ))}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`${subtleClass} rounded-lg p-4`}>
                          <h4 className="text-sm font-bold mb-2">{t("redFlagsLabel")}</h4>
                          <ul className="text-sm space-y-1.5 list-disc pl-5">
                            {activeScenario.redFlags[lang].map((rf: string, i: number) => <li key={i}>{rf}</li>)}
                          </ul>
                        </div>
                        <div className={`${subtleClass} rounded-lg p-4`}>
                          <h4 className="text-sm font-bold mb-2">{t("actionLabel")}</h4>
                          <ul className="text-sm space-y-1.5 list-disc pl-5">
                            {activeScenario.actions[lang].map((ac: string, i: number) => <li key={i}>{ac}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                    <div className={`${subtleClass} rounded-lg p-4 text-xs sm:text-sm space-y-1.5`}>
                      <p><strong>{t("legalLabel")}:</strong> {activeScenario.legal[lang]}</p>
                      <p>
                        <strong>{t("provenanceLabel")}:</strong>{" "}
                        <a href={activeScenario.provenance.url} target="_blank" rel="noopener noreferrer" className="underline text-blue-700">
                          {activeScenario.provenance.authority}
                        </a>{" "}
                        (Verified: {activeScenario.provenance.verifiedDate})
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => speakText(`${lastOutcome === "safe" ? t("outcomeSafeTitle") : t("outcomeRiskyTitle")}. ${lastExplanation}. ${activeScenario.actions[lang].join(". ")}`)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold ${subtleClass}`}
                      >
                        {isSpeaking ? `⏹ ${t("stopAudioBtn")}` : `🔊 ${t("listenDebriefBtn")}`}
                      </button>
                      <button type="button" onClick={() => openDocumentary(activeScenario.relatedDocId)} className={`px-4 py-2 rounded-lg text-sm font-semibold ${subtleClass}`}>
                        {t("readDocBtn")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeaking();
                          initRoleplay(activeScenario);
                          setStageIndex(0);
                          setPhase("play");
                        }}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold ${subtleClass}`}
                      >
                        {t("replayBtn")}
                      </button>
                      <button type="button" onClick={() => { stopSpeaking(); setPhase("list"); }} className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white">
                        {t("backBtn")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: CASE DOCUMENTARIES */}
        {tab === "documentary" && (
          <section className="space-y-5">
            <div className={`${subtleClass} rounded-xl p-5`}>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{t("docKicker")}</span>
              <h2 className="text-xl font-bold mt-1">{t("docHeading")}</h2>
              <p className={`text-sm ${mutedClass} mt-1`}>{t("docSub")}</p>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Documentary episodes">
              {DOCUMENTARIES.map((d: any) => (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={d.id === activeDoc.id}
                  onClick={() => {
                    stopSpeaking();
                    setActiveDocId(d.id);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
                    d.id === activeDoc.id ? "bg-blue-700 text-white" : cardClass
                  }`}
                >
                  {d.episodeTag[lang]}
                </button>
              ))}
            </div>
            <article className={`${cardClass} rounded-xl p-6 space-y-5`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{activeDoc.episodeTag[lang]}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${activeDoc.title[lang]}. ${activeDoc.plainExplain[lang]}. ${activeDoc.timeline[lang]
                          .map((x: any) => `${x.step}: ${x.detail}`)
                          .join(". ")}. ${activeDoc.lesson[lang]}`
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${subtleClass}`}
                  >
                    {isSpeaking ? `⏹ ${t("stopAudioBtn")}` : `🔊 ${t("docListenFull")}`}
                  </button>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-50 text-red-800 border border-red-200">
                    {activeDoc.impactBadge[lang]}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">{activeDoc.title[lang]}</h3>
                <p className={`text-sm sm:text-base ${mutedClass}`}>{activeDoc.hook[lang]}</p>
              </div>
              <div className="rounded-xl p-4 bg-blue-50 border-l-4 border-blue-700 text-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <h4 className="text-sm font-bold text-blue-900">{t("docSimpleTitle")}</h4>
                  <button
                    type="button"
                    onClick={() => speakText(`${activeDoc.title[lang]}. ${activeDoc.plainExplain[lang]}. ${activeDoc.familyRule[lang]}`)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-blue-300 text-blue-900"
                  >
                    {isSpeaking ? `⏹ ${t("stopAudioBtn")}` : `🔊 ${t("docListenSimple")}`}
                  </button>
                </div>
                <p className="text-sm leading-relaxed">{activeDoc.plainExplain[lang]}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`${subtleClass} rounded-lg p-4`}>
                  <h4 className="text-sm font-bold mb-1">{t("docTargetTitle")}</h4>
                  <p className={`text-sm ${mutedClass}`}>{activeDoc.whoIsTargeted[lang]}</p>
                </div>
                <div className="bg-amber-100 text-amber-900 border border-amber-400 rounded-lg p-4">
                  <h4 className="text-sm font-bold mb-1">{t("docFamilyTitle")}</h4>
                  <p className="text-sm font-medium">{activeDoc.familyRule[lang]}</p>
                </div>
              </div>
              <div>
                <h4 className={`text-sm font-bold uppercase tracking-wide ${mutedClass} mb-3`}>{t("docTimelineTitle")}</h4>
                <ol className="space-y-3 border-l-2 border-blue-700 pl-4">
                  {activeDoc.timeline[lang].map((item: any, idx: number) => (
                    <li key={idx} className={`${subtleClass} rounded-lg p-3.5`}>
                      <div className="text-xs font-bold text-blue-700 mb-0.5">{item.step}</div>
                      <p className="text-sm">{item.detail}</p>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`${subtleClass} rounded-lg p-4`}>
                  <h4 className="text-sm font-bold mb-1.5">{t("docPsychTitle")}</h4>
                  <p className={`text-sm ${mutedClass}`}>{activeDoc.psychology[lang]}</p>
                </div>
                <div className={`${subtleClass} rounded-lg p-4`}>
                  <h4 className="text-sm font-bold mb-1.5">{t("docOutcomeTitle")}</h4>
                  <p className={`text-sm ${mutedClass}`}>{activeDoc.outcome[lang]}</p>
                </div>
              </div>
              <div className="rounded-xl p-4 bg-green-50 border-l-4 border-green-700 text-green-950">
                <h4 className="text-sm font-bold mb-1">{t("docLessonTitle")}</h4>
                <p className="text-sm">{activeDoc.lesson[lang]}</p>
              </div>
              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <span className={`text-xs ${mutedClass}`}>
                  <strong>{t("provenanceLabel")}:</strong>{" "}
                  <a href={activeDoc.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline text-blue-700">
                    {activeDoc.sourceName}
                  </a>
                </span>
                <button
                  type="button"
                  onClick={() => openScenario(activeDoc.relatedScenarioId)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white"
                >
                  {t("practiceSimBtn")}
                </button>
              </div>
            </article>
          </section>
        )}

        {/* TAB 3: DAILY CYBER AWARENESS NEWS */}
        {tab === "news" && (
          <section className="space-y-5">
            <div className={`${subtleClass} rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-700">{t("newsKicker")}</span>
                <h2 className="text-xl font-bold mt-1">{t("newsHeading")}</h2>
                <p className={`text-sm ${mutedClass} mt-1`}>{t("newsSub")}</p>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter news by category">
                {[
                  ["all", t("filterAll")],
                  ["crackdown", t("filterCrackdown")],
                  ["policy", t("filterPolicy")],
                  ["defense", t("filterDefense")],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setNewsFilter(id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${newsFilter === id ? "bg-blue-700 text-white" : cardClass}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {visibleNews.map((n: any) => (
                <article key={n.id} className={`${cardClass} rounded-xl p-5 flex flex-col justify-between gap-4 shadow-sm`}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${subtleClass} text-blue-700`}>{n.badge[lang]}</span>
                      <span className={`text-xs font-medium ${mutedClass}`}>{n.date}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold mb-2">{n.headline[lang]}</h3>
                    <p className={`text-sm ${mutedClass} mb-3`}>{n.summary[lang]}</p>
                    <div className="bg-amber-100 text-amber-900 border border-amber-400 rounded-lg p-3 text-xs font-semibold">{n.actionTip[lang]}</div>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline text-blue-700">
                      {t("verifySource")}: {n.sourceName}
                    </a>
                    <button
                      type="button"
                      onClick={() => (n.relatedScenarioId ? openScenario(n.relatedScenarioId) : openDocumentary(n.relatedDocId))}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-700 text-white"
                    >
                      {n.relatedScenarioId ? t("startBtn") : t("readDocBtn")}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB: GLOBAL SCAM ATLAS */}
        {tab === "atlas" && (
          <section className="space-y-5">
            <div className={`${subtleClass} rounded-xl p-5`}>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{t("atlasKicker")}</span>
              <h2 className="text-xl font-bold mt-1">{t("atlasHeading")}</h2>
              <p className={`text-sm ${mutedClass} mt-1`}>{t("atlasSub")}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {GLOBAL_ATLAS.kpis.map((k: any, i: number) => (
                <div key={i} className={`${cardClass} rounded-xl p-5 border-t-4 border-t-blue-700`}>
                  <div className="text-2xl font-extrabold text-blue-700 mb-1">{k.value}</div>
                  <div className="text-sm font-bold mb-1">{k.label[lang]}</div>
                  <p className={`text-xs ${mutedClass} mb-2`}>{k.detail[lang]}</p>
                  <a href={k.source} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline text-blue-700">
                    {t("verifySource")} &rarr;
                  </a>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {GLOBAL_ATLAS.engines.map((e: any, i: number) => (
                <article key={i} className={`${cardClass} rounded-xl p-5 space-y-3`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${subtleClass} text-blue-700`}>{e.tag[lang]}</span>
                    <button
                      type="button"
                      onClick={() => speakText(`${e.title[lang]}. ${e.explain[lang]}`)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${subtleClass}`}
                    >
                      🔊 {t("listenBtn")}
                    </button>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold">{e.title[lang]}</h3>
                  <p className={`text-sm ${mutedClass}`}>{e.explain[lang]}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: OFFICIAL HELP & CYBERCRIME DEPARTMENT RECOGNITION */}
        {tab === "sources" && (
          <section className="space-y-6">
            <div className={`${cardClass} rounded-xl p-6`}>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{t("deptKicker")}</span>
              <h2 className="text-xl font-bold mt-1 mb-2">{t("deptTitle")}</h2>
              <p className={`text-sm ${mutedClass} mb-5`}>{t("deptSub")}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DEPARTMENT_PROS.map((d, i) => (
                  <div key={i} className={`${subtleClass} rounded-xl p-4`}>
                    <div className="text-xs font-bold text-blue-700 mb-1">{d.badge}</div>
                    <h3 className="text-base font-bold mb-1">{d.title[lang]}</h3>
                    <p className={`text-xs ${mutedClass}`}>{d.desc[lang]}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className={`${subtleClass} border-t mt-8`}>
        <div className={`max-w-5xl mx-auto px-4 py-5 text-xs ${mutedClass} flex flex-col sm:flex-row sm:items-center justify-between gap-2`}>
          <p>{t("footerNotice")}</p>
          <p className="font-medium">GIGW 3.0 &middot; WCAG 2.1 AA &middot; DPDP Act 2023</p>
        </div>
      </footer>
    </div>
  );
}
