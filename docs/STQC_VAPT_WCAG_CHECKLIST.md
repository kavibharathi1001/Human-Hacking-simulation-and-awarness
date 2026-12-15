# STQC Safe-to-Host VAPT & WCAG 2.1 AA Compliance Checklist

## 1. STQC Safe-to-Host & OWASP ASVS L2 Controls
- **Strict Content Security Policy (CSP)**: Enforced in `backend/main.py` and `frontend/next.config.mjs` (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `worker-src 'self'`).
- **Transport & Framing**: `Strict-Transport-Security` (`max-age=63072000; includeSubDomains; preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Server Fingerprint Suppression**: `poweredByHeader: false` in Next.js; FastAPI `redoc_url=None`.
- **Rate Limiting & Audit Logging**: Per-IP sliding window (`120 req/min`) and IST (`Asia/Kolkata`) structured logs without PII.
- **DPDP Act 2023 Zero-PII Telemetry**: `AnonymizedOutcomeIn` accepts only `scenario_id`, `language`, `outcome`, and `stage_reached`.

## 2. GIGW 3.0 & WCAG 2.1 AA Accessibility Controls
- **Perceivable**: High-contrast mode (`data-contrast="high"`), `A- / A / A+` font scaling, bilingual English + Tamil (`ta-IN` / `en-IN`) Web Speech API voice narration for low-literacy and senior users.
- **Operable**: Skip-to-Main-Content link, keyboard-accessible tabs/choices, visible `3px` `:focus-visible` outlines, no `user-scalable=no` viewport lock.
- **Understandable & Robust**: Dynamic `<html lang="en|ta">`, `aria-live="polite"` status announcements, `role="status"` / `role="group"` / `aria-pressed` semantics.

## 3. Pre-Deployment Verification Commands
```bash
python3 datasets/validate_dataset.py
python3 scripts/audit_security_and_wcag.py
python3 scripts/advisory_sync_and_link_check.py --check-live
```
