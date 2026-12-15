from datetime import date
from typing import Dict, List, Literal
from pydantic import BaseModel, Field, HttpUrl


class Provenance(BaseModel):
    source_authority: str
    source_url: HttpUrl
    secondary_url: HttpUrl | None = None
    verified_date: date
    data_type: Literal["official_advisory_pattern", "verified_historical_case", "official_statistic"]


class LegalMapping(BaseModel):
    it_act_2000: List[str]
    bns_2023: List[str]


class ScenarioRecord(BaseModel):
    id: str = Field(..., pattern=r"^[a-z0-9-]+$")
    category: str
    channel: str
    difficulty: Literal["beginner", "intermediate", "advanced"]
    target_audience: List[str]
    languages: List[str]
    title: Dict[str, str]
    summary: Dict[str, str]
    psychology_triggers: List[str]
    red_flags: Dict[str, List[str]]
    legal_mapping: LegalMapping
    official_action_steps: Dict[str, List[str]]
    provenance: Provenance


class AnonymizedOutcomeIn(BaseModel):
    """DPDP Act 2023 compliant: strictly zero PII fields accepted."""
    scenario_id: str = Field(..., pattern=r"^[a-z0-9-]+$")
    language: Literal["en", "ta", "hi"]
    outcome: Literal["spotted_safely", "needed_hint", "fell_for_lure"]
    stage_reached: int = Field(..., ge=1, le=10)
