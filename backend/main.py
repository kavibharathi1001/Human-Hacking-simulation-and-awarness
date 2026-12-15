"""Human Hacking Simulator - STQC/CERT-In/DPDP-ready FastAPI backend."""
from collections import defaultdict
from datetime import datetime, timezone, timedelta
import json
import logging
from pathlib import Path
import time
from typing import Dict, List

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
try:
    from backend.schemas import AnonymizedOutcomeIn, ScenarioRecord
except ImportError:
    from schemas import AnonymizedOutcomeIn, ScenarioRecord

IST = timezone(timedelta(hours=5, minutes=30))

class ISTFormatter(logging.Formatter):
    def formatTime(self, record, datefmt=None):
        return datetime.fromtimestamp(record.created, tz=IST).isoformat()

handler = logging.StreamHandler()
handler.setFormatter(ISTFormatter("%(asctime)s | %(levelname)s | %(message)s"))
logger = logging.getLogger("hhs_audit")
logger.setLevel(logging.INFO)
logger.addHandler(handler)

app = FastAPI(
    title="Human Hacking Simulator API",
    version="1.0.0",
    docs_url="/api/v1/docs",
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# Simple in-memory rate limiter (replace with Redis in multi-replica NIC MeghRaj deployment)
RATE_BUCKET: Dict[str, List[float]] = defaultdict(list)
OUTCOME_COUNTS: Dict[str, Dict[str, int]] = defaultdict(lambda: defaultdict(int))

DATASET_PATH = Path(__file__).resolve().parent.parent / "datasets" / "scenarios_in.json"


def load_scenarios() -> List[ScenarioRecord]:
    raw = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    return [ScenarioRecord(**item) for item in raw["scenarios"]]


@app.middleware("http")
async def security_headers_and_rate_limit(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    window = [t for t in RATE_BUCKET[client_ip] if now - t < 60.0]
    if len(window) >= 120:
        logger.warning("rate_limit_exceeded path=%s", request.url.path)
        return Response(content='{"detail":"Rate limit exceeded"}', status_code=429, media_type="application/json")
    window.append(now)
    RATE_BUCKET[client_ip] = window

    response = await call_next(request)
    # STQC Safe-to-Host & OWASP ASVS security headers
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none'; base-uri 'self'"
    response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), camera=(), microphone=()"
    return response


@app.get("/api/v1/health")
def health():
    return {
        "status": "ok",
        "timezone": "Asia/Kolkata",
        "server_time_ist": datetime.now(tz=IST).isoformat(),
        "pii_collection": False,
    }


@app.get("/api/v1/scenarios", response_model=List[ScenarioRecord])
def list_scenarios():
    return load_scenarios()


@app.get("/api/v1/scenarios/{scenario_id}", response_model=ScenarioRecord)
def get_scenario(scenario_id: str):
    for sc in load_scenarios():
        if sc.id == scenario_id:
            return sc
    raise HTTPException(status_code=404, detail="Scenario not found")


@app.post("/api/v1/telemetry/outcome", status_code=202)
def record_anonymized_outcome(payload: AnonymizedOutcomeIn):
    # Strictly aggregate counts only - no IP, user ID, phone, or session fingerprint stored
    OUTCOME_COUNTS[payload.scenario_id][payload.outcome] += 1
    logger.info(
        "anonymized_outcome scenario=%s lang=%s outcome=%s stage=%d",
        payload.scenario_id,
        payload.language,
        payload.outcome,
        payload.stage_reached,
    )
    return {"recorded": True, "pii_stored": False}


@app.get("/api/v1/telemetry/summary")
def telemetry_summary():
    return {"aggregate_counts": OUTCOME_COUNTS, "dpdp_compliant": True}


@app.get("/api/v1/documentaries")
def list_documentaries():
    doc_path = DATASET_PATH.parent / "case_documentaries_in.json"
    return json.loads(doc_path.read_text(encoding="utf-8"))


@app.get("/api/v1/news")
def list_daily_news():
    news_path = DATASET_PATH.parent / "daily_awareness_news_in.json"
    return json.loads(news_path.read_text(encoding="utf-8"))
