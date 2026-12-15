# Human Hacking Simulator (India Cyber Awareness Platform)

Bilingual (English + Tamil) civic cybersecurity awareness web application built with **Next.js 15**, **FastAPI**, and **PostgreSQL 16**. Features 18 interactive Duolingo-style social engineering simulations, Scammer Audio Call + Voice Mic (`SpeechRecognition`) roleplay, 11 voice-narrated Case Documentaries, Daily Cyber Awareness Newsroom, and the Global Scam Atlas.
Live : https://human-hacking-simulation-and-awarness-1.onrender.com/
## 1. Unzip & Run with Docker

```bash
unzip human_hacking_simulator_starter.zip
cd human-hacking-simulator
cp .env.example .env
docker compose up --build
```

- **Web App (Next.js 15)**: http://localhost:3000
- **API Docs (FastAPI)**: http://localhost:8000/docs
- **Stop containers**: `docker compose down`

## 2. Run Verification Audits

```bash
python3 datasets/validate_dataset.py
python3 scripts/audit_security_and_wcag.py
python3 scripts/advisory_sync_and_link_check.py
```

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "feat: Human Hacking Simulator (Next.js 15 + FastAPI + Docker)"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/human-hacking-simulator.git
git push -u origin main
```
