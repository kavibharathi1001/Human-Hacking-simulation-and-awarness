# Human Hacking Simulator - Full Production Blueprint

## 1. Mission & Positioning
An opt-in, citizen-first **Human Hacking (Social Engineering) Awareness Simulator** engineered for Indian public cybersecurity education and designed from day one to pass **Government of India / State Government** adoption, accessibility, privacy, and security audits.

- **Anti-Impersonation Guardrail**: Independent/pilot builds use neutral civic branding and a swappable `branding.config.json` institutional header slot. Official government emblems (State Emblem of India, MHA/I4C, State Police) are applied only after formal MoU and STQC certification.

## 2. Production Architecture (NIC MeghRaj / GI Cloud Ready)

```text
[Citizen Browser / PWA / Mobile]
   |-- Strict CSP, WCAG 2.1 AA, GIGW 3.0 Utility Bar (A-/A/A+, Contrast, EN/TA/HI)
   |-- Client-Side Safe Simulation Sandbox (zero PII leaves device)
   v
[Reverse Proxy / WAF - TLS 1.3 + HSTS]
   v
[FastAPI Backend (Stateless Containers)]
   |-- Pydantic v2 Provenance Validation
   |-- Rate Limiting (per-IP token bucket)
   |-- IST (Asia/Kolkata) NTP-Synchronized Security Audit Logging (180-day retention)
   |-- Read-Only Scenario API (ETag cached) + Anonymized Telemetry API (zero PII)
   v
[PostgreSQL 16 - Sovereign India Region]
   |-- scenarios, historical_cases, official_sources, anonymized_metrics, security_audit_logs
```

## 3. Indian Government Compliance Matrix

| Standard | Authority | Implementation in Starter Codebase |
| :--- | :--- | :--- |
| **GIGW 3.0 & GuDApps** | NIC, STQC (MeitY), CERT-In | Skip-to-content link, `A-`/`A`/`A+` root font scaler, high-contrast toggle, semantic HTML5/ARIA, EN/TA i18n, WIM metadata slot, mobile-first lightweight bundle. |
| **WCAG 2.1 Level AA** | W3C / RPwD Act 2016 | >= 4.5:1 text contrast, keyboard-only navigation, visible focus rings, non-color-only state cues. |
| **STQC Safe-to-Host** | STQC Directorate | Strict CSP, HSTS, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy, Permissions-Policy, parameterized SQL, zero hardcoded secrets. |
| **CERT-In Directions** | CERT-In (MeitY) | IST (`Asia/Kolkata`) NTP-aligned structured security logs designed for 180-day sovereign retention; 6-hour incident response runbook hook. |
| **DPDP Act 2023** | MeitY | Anonymous-by-default simulations (zero login, zero PII collection, zero third-party ad/analytics trackers). |

## 4. Original Data & Provenance Pipeline
1. Every scenario and statistic must cite an official primary source (`I4C`, `PIB`, `NCRP 1930`, `DoT Sanchar Saathi / Chakshu`, `NPCI`, `RBI`, `CERT-In`, `NCRB`).
2. `datasets/validate_dataset.py` blocks CI/CD builds if any scenario lacks `source_authority`, `https://` `source_url`, `verified_date`, `legal_mapping` (IT Act 2000 & BNS 2023), or bilingual `en`/`ta` copy.
3. Official citizen emergency links (`1930`, `https://cybercrime.gov.in`, `https://sancharsaathi.gov.in/sfc`) are surfaced on every debrief screen.
