# Human Hacking Simulator (India Cyber Awareness Platform)

Bilingual (English + Tamil) civic cybersecurity awareness web application built with **Next.js 15**, **FastAPI**, and **PostgreSQL 16**. Features 18 interactive Duolingo-style social engineering simulations, Scammer Audio Call + Voice Mic (`SpeechRecognition`) roleplay, 11 voice-narrated Case Documentaries, Daily Cyber Awareness Newsroom, and the Global Scam Atlas.
Live : https://human-hacking-simulation-and-awarness-1.onrender.com/

# Human Hacking Simulator — Citizen & Enterprise Cyber Awareness Platform

A bilingual (**English & Tamil**) civic cybersecurity awareness and interactive social-engineering defense simulator built with **Next.js 15**, **FastAPI**, and **PostgreSQL 16**. Designed to align with **GIGW 3.0**, **WCAG 2.1 AA**, **DPDP Act 2023 (Zero-PII)**, **STQC Safe-to-Host**, and **CERT-In** guidelines.

---

## Key Capabilities

- **18 Bilingual Interactive Scenarios**: 15 Citizen & Senior Citizen scenarios (Digital Arrest, UPI Collect/QR Traps, Fake Govt APK Malware, Discord/Job Money-Mule Traps, Fake Loan-App Harassment, SIM-Swap OTP Hijack, Pig Butchering Crypto/Gold Scams) + 3 Professional/SOC scenarios (OAuth Device-Code Phishing, BEC Deepfake Wire Fraud, AI Vendor Spoofing).
- **Duolingo-Style Learning Engine**: Mission progress bar, cumulative **Defense XP (`+20 XP`)**, immediate *why-wrong* explanations with **Try This Step Again**, and *why-right* reinforcement before advancing.
- **Scammer Audio Call & Voice Reply (`Web Speech API`)**: Text-to-Speech scammer call playback (`en-IN` / `ta-IN`) paired with **type**, **quick-select**, or **speak** (`SpeechRecognition` microphone) user responses.
- **Global Scam Atlas**: Plain-language English & Tamil breakdown of global cybercrime intelligence (GASA/UNDP, FBI IC3, MHA I4C / NCRP).
- **11 Voice-Narrated Case Documentaries & Daily Newsroom**: Real-world incident reconstructions with *"In Simple Words"*, *"Who Scammers Target"*, and *"3-Second Family Safety Rule"*, backed by 38 verified official provenance URLs.
- **Zero-PII Red-Flag Self-Check & Offline PWA**: Local browser execution with Service Worker caching and zero login or personal data collection.

---

## System Architecture

```mermaid
flowchart LR
    U["Citizen / Student / SOC Analyst<br/>(Browser · PWA · Voice/Mic)"] -->|"HTTPS · CSP · WCAG 2.1 AA"| FE["Next.js 15 Frontend<br/>(React 19 · Tailwind CSS · Port 3000)"]
    FE -->|"REST JSON /api/v1/*"| BE["FastAPI Backend<br/>(Pydantic v2 · STQC Headers · Port 8000)"]
    BE -->|"Parameterized SQL"| DB["PostgreSQL 16<br/>(hhs_db · Asia/Kolkata IST)"]
    BE -->|"Structured IST Logs"| LOG["180-Day CERT-In Audit Stream"]
```

### Layer Breakdown
1. **Presentation & Simulation Client (`frontend/`)**: Next.js 15 App Router + React 19 + Tailwind CSS + PWA (`manifest.webmanifest`, `sw.js`). Runs simulations client-side with zero PII transmission and supports `A- / A / A+` font scaling, High Contrast mode, and `en-IN` / `ta-IN` Web Speech synthesis & recognition.
2. **API & Security Gateway (`backend/`)**: FastAPI + Pydantic v2 with strict STQC HTTP security headers (`Content-Security-Policy`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`), CORS restrictions, sliding-window rate limiting, and IST (`UTC+05:30`) structured logging.
3. **Sovereign Data Layer (`backend/db/` & `datasets/`)**: PostgreSQL 16 initialized via `schema.sql` storing provenance-verified scenario metadata and aggregate-only, non-PII outcome counts (`safe_count`, `risky_count`).

---

## Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15.1, React 19, TypeScript 5.7, Tailwind CSS 3.4, Web Speech API (`speechSynthesis` & `SpeechRecognition`), PWA Service Worker |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic v2 |
| **Database** | PostgreSQL 16 (`alpine`) |
| **DevOps & Deployment** | Docker, Docker Compose (healthchecks & persistent volumes), Render / Vercel ready |
| **Quality & Compliance Audits** | Python dataset schema validator, STQC/WCAG 2.1 AA static auditor, automated provenance URL health checker |

---

## Core Algorithms & Security Mechanisms

1. **Zero-PII Digit-Masking Guard (`evaluateRoleplayReply`)**:
   - Before any free-text or voice-transcribed user reply is processed or rendered in chat history, a regex sanitizer (`/\b\d{6,12}\b/g`) intercepts 6–12 digit sequences (OTPs, PINs, Aadhaar-like numbers, phone numbers), replaces them with `[MASKED]`, and triggers an in-page safety alert.
2. **Bilingual Intent & Escalation State Machine**:
   - Classifies live user responses across English and Tamil (`strongSafeRegex` vs. `riskyRegex`) to drive multi-turn scammer escalation. Decisive actions (`1930`, `cybercrime.gov.in`, `Chakshu`, `hang up`, `block`) immediately defeat the scammer; cautious partial pushback escalates to Stage 2 pressure tactics; risky compliance triggers a safe pause with contextual remediation.
3. **Duolingo-Style Mastery & XP Progression Loop**:
   - Tracks per-turn correctness without punitive dead-ends: wrong moves explain the exact psychological/technical trap and allow instant retry (`duoRetryBtn`), while verified safe moves award `+20 Defense XP`, unlock the next stage, and culminate in a legal/technical X-Ray Debrief.
4. **Sliding-Window In-Memory Rate Limiter (`backend/main.py`)**:
   - Protects API endpoints (`POST /api/v1/telemetry/outcome`) against abuse using a per-client IP 60-second sliding timestamp window (`collections.defaultdict(list)`), returning `HTTP 429` when exceeded.
5. **IST (`Asia/Kolkata`) Audit Formatter**:
   - Formats all backend security and telemetry logs with explicit `UTC+05:30` ISO-8601 timestamps aligned with CERT-In 180-day log retention guidelines—while strictly omitting user IP payloads or PII from stored database rows.

---

## Quick Start (Docker)

```bash
git clone [https://github.com/kavibharathi1001/Human-Hacking-simulation-and-awarness.git](https://github.com/kavibharathi1001/Human-Hacking-simulation-and-awarness.git)
cd Human-Hacking-simulation-and-awarness
cp .env.example .env
docker compose up --build
```

- **Web App**: `http://localhost:3000`
- **API Swagger Docs**: `http://localhost:8000/api/v1/docs`
- **Health Check**: `http://localhost:8000/api/v1/health`

## Verification Audits

```bash
python3 datasets/validate_dataset.py
python3 scripts/audit_security_and_wcag.py
python3 scripts/advisory_sync_and_link_check.py
```

---

## Disclaimer & Official Reporting

This is an independent educational cybersecurity awareness platform. For real cybercrime incidents in India, dial **1930** immediately (Golden Hour) or report at **[cybercrime.gov.in](https://cybercrime.gov.in)** and **[Sanchar Saathi Chakshu](https://sancharsaathi.gov.in/sfc)**.
