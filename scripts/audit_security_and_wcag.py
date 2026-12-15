"""Automated STQC Safe-to-Host header, DPDP zero-PII, and WCAG 2.1 AA structural audit."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent


def check_contains(path: Path, needles: list[str], label: str) -> list[str]:
    text = path.read_text(encoding="utf-8")
    missing = [n for n in needles if n not in text]
    if missing:
        return [f"[{label}] Missing in {path.relative_to(ROOT)}: {', '.join(missing)}"]
    return []


def main() -> int:
    errors: list[str] = []

    # 1. Backend STQC headers
    errors += check_contains(
        ROOT / "backend" / "main.py",
        [
            "Content-Security-Policy",
            "Strict-Transport-Security",
            "X-Content-Type-Options",
            "X-Frame-Options",
            "Referrer-Policy",
            "Permissions-Policy",
        ],
        "STQC-Backend",
    )

    # 2. Frontend Next.js STQC headers & PWA
    errors += check_contains(
        ROOT / "frontend" / "next.config.mjs",
        [
            "Content-Security-Policy",
            "object-src 'none'",
            "worker-src 'self'",
            "poweredByHeader: false",
            "X-Frame-Options",
        ],
        "STQC-Frontend",
    )

    # 3. PWA assets present
    for pwa_file in [
        ROOT / "frontend" / "public" / "manifest.webmanifest",
        ROOT / "frontend" / "public" / "sw.js",
        ROOT / "frontend" / "tailwind.config.ts",
        ROOT / "frontend" / "src" / "components" / "VoiceNarrator.tsx",
    ]:
        if not pwa_file.exists():
            errors.append(f"[PWA/A11y] Missing required file: {pwa_file.relative_to(ROOT)}")

    # 4. Zero-PII schema check
    schema_text = (ROOT / "backend" / "schemas.py").read_text(encoding="utf-8").lower()
    for forbidden in ["phone", "aadhaar", "email", "ip_address", "pan_number"]:
        if forbidden in schema_text:
            errors.append(f"[DPDP-PII] Forbidden PII identifier '{forbidden}' found in backend/schemas.py")

    # 5. WCAG 2.1 AA structural checks on Next.js layout
    errors += check_contains(
        ROOT / "frontend" / "src" / "app" / "layout.tsx",
        ["Skip to Main Content", "manifest.webmanifest", 'lang="en"'],
        "WCAG-Layout",
    )

    if errors:
        print("AUDIT FAILED:")
        for e in errors:
            print(" -", e)
        return 1

    print("OK: STQC security headers, Zero-PII DPDP schema, PWA assets, and WCAG 2.1 AA checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
