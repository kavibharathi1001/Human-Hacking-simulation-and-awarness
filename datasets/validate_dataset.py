#!/usr/bin/env python3
"""Validate Human Hacking Simulator dataset provenance and bilingual completeness."""
import json
import sys
from pathlib import Path

REQUIRED_TOP = {"id", "category", "channel", "languages", "title", "psychology_triggers",
                "red_flags", "legal_mapping", "official_action_steps", "provenance"}
REQUIRED_PROV = {"source_authority", "source_url", "verified_date", "data_type"}

def validate(path: Path) -> int:
    data = json.loads(path.read_text(encoding="utf-8"))
    errors = []
    for idx, sc in enumerate(data.get("scenarios", [])):
        missing = REQUIRED_TOP - set(sc.keys())
        if missing:
            errors.append(f"Scenario[{idx}] missing fields: {sorted(missing)}")
        prov = sc.get("provenance", {})
        pmiss = REQUIRED_PROV - set(prov.keys())
        if pmiss:
            errors.append(f"Scenario {sc.get('id')} missing provenance: {sorted(pmiss)}")
        if not str(prov.get("source_url", "")).startswith("https://"):
            errors.append(f"Scenario {sc.get('id')} source_url must be https://")
        for lang in ("en", "ta"):
            for field in ("title", "summary", "red_flags", "official_action_steps"):
                if lang not in sc.get(field, {}) or not sc[field][lang]:
                    errors.append(f"Scenario {sc.get('id')} missing {field}.{lang}")
    if errors:
        print("VALIDATION FAILED:")
        for e in errors:
            print(" -", e)
        return 1
    print(f"OK: Validated {len(data.get('scenarios', []))} bilingual scenarios with full provenance.")
    return 0

if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent / "scenarios_in.json"
    sys.exit(validate(target))
