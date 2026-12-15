"""Automated provenance link-health checker and official Indian cyber advisory RSS sync."""
import argparse
import json
from pathlib import Path
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
DATASETS = ROOT / "datasets"

OFFICIAL_FEEDS = [
    {
        "source": "PIB Press Releases (MHA / MeitY)",
        "url": "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3",
    },
    {
        "source": "CERT-In Advisories",
        "url": "https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES02",
    },
]

KEYWORDS = ("cyber", "upi", "phishing", "digital arrest", "scam", "apk", "oauth", "cert-in", "i4c", "fraud")


def _walk_urls(obj, dataset_name: str, parent_id: str, out: list[tuple[str, str, str]]) -> None:
    if isinstance(obj, dict):
        cur_id = str(obj.get("id", parent_id))
        for k, v in obj.items():
            if k in ("url", "source_url", "secondary_url", "sourceUrl") and isinstance(v, str) and v.strip():
                out.append((dataset_name, cur_id, v.strip()))
            else:
                _walk_urls(v, dataset_name, cur_id, out)
    elif isinstance(obj, list):
        for item in obj:
            _walk_urls(item, dataset_name, parent_id, out)


def collect_provenance_urls() -> list[tuple[str, str, str]]:
    urls: list[tuple[str, str, str]] = []
    for fname in ("scenarios_in.json", "case_documentaries_in.json", "daily_awareness_news_in.json"):
        data = json.loads((DATASETS / fname).read_text(encoding="utf-8"))
        _walk_urls(data, fname, "root", urls)
    return urls


def validate_urls(check_live: bool) -> int:
    urls = collect_provenance_urls()
    failures = 0
    for dataset_name, item_id, url in urls:
        if not url.startswith("https://"):
            print(f"FAIL [{dataset_name}:{item_id}] Non-HTTPS URL: {url}")
            failures += 1
            continue
        if check_live:
            req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "HumanHackingSimulator-LinkAudit/1.0"})
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    if resp.status >= 400:
                        print(f"WARN [{dataset_name}:{item_id}] HTTP {resp.status}: {url}")
            except urllib.error.HTTPError as err:
                if err.code in (403, 405):
                    print(f"INFO [{dataset_name}:{item_id}] Reachable (HEAD {err.code}): {url}")
                else:
                    print(f"WARN [{dataset_name}:{item_id}] HTTP {err.code}: {url}")
            except Exception as exc:
                print(f"WARN [{dataset_name}:{item_id}] Network check skipped/failed ({exc}): {url}")
    print(f"OK: Audited {len(urls)} provenance URLs across 3 datasets (failures={failures}).")
    return 1 if failures else 0


def sync_feeds() -> None:
    candidates = []
    for feed in OFFICIAL_FEEDS:
        try:
            req = urllib.request.Request(feed["url"], headers={"User-Agent": "HumanHackingSimulator-FeedSync/1.0"})
            with urllib.request.urlopen(req, timeout=12) as resp:
                xml_bytes = resp.read()
            root = ET.fromstring(xml_bytes)
            for item in root.findall(".//item")[:25]:
                title = (item.findtext("title") or "").strip()
                link = (item.findtext("link") or "").strip()
                pub_date = (item.findtext("pubDate") or "").strip()
                if any(k in title.lower() for k in KEYWORDS):
                    candidates.append(
                        {"source": feed["source"], "title": title, "url": link, "pubDate": pub_date, "status": "pending_human_review"}
                    )
        except Exception as exc:
            print(f"INFO: Feed '{feed['source']}' skipped ({exc})")

    out_path = DATASETS / "pending_advisories.json"
    out_path.write_text(json.dumps({"candidates": candidates}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"OK: Staged {len(candidates)} candidate advisories in {out_path.relative_to(ROOT)} for editorial review.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate provenance links and sync official cyber advisories.")
    parser.add_argument("--check-live", action="store_true", help="Perform live HTTP HEAD checks on provenance URLs.")
    parser.add_argument("--sync-feeds", action="store_true", help="Fetch official RSS feeds into pending_advisories.json.")
    args = parser.parse_args()

    rc = validate_urls(check_live=args.check_live)
    if args.sync_feeds:
        sync_feeds()
    return rc


if __name__ == "__main__":
    sys.exit(main())
