
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import io, json

app = FastAPI(title="MedalScan API", version="0.1.0", description="Demo /analyze and /match endpoints")

# Allow local dev ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load demo db
from pathlib import Path
DEMO_DB_PATH = Path(__file__).parent / "data" / "demo_db.json"
with open(DEMO_DB_PATH, "r", encoding="utf-8") as f:
    DEMO_DB = json.load(f)

class AnalyzeResponse(BaseModel):
    medalType: Optional[str]
    confidence: float
    ocr: str

class MatchRequest(BaseModel):
    medalType: Optional[str] = None
    ocr: Optional[str] = ""
    country: Optional[str] = None

class Source(BaseModel):
    name: str
    url: str

class MedalRecord(BaseModel):
    id: str
    country: str
    medal: str
    conflict: str
    recipient: str
    serviceNumber: Optional[str] = None
    unit: Optional[str] = None
    dateAwarded: Optional[str] = None
    citation: Optional[str] = None
    sources: Optional[List[Source]] = None

class Candidate(BaseModel):
    record: MedalRecord
    score: float
    evidence: List[str]

class MatchResponse(BaseModel):
    candidates: List[Candidate]

def demo_classifier(filename: str) -> Optional[str]:
    name = filename.lower()
    if "victoria" in name or name.endswith("vc.jpg") or " vc " in f" {name} ":
        return "Victoria Cross"
    if "bronze" in name and "star" in name:
        return "Bronze Star Medal"
    if "vietnam" in name and ("aus" in name or "australia" in name):
        return "Vietnam Medal"
    return None

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(image: UploadFile = File(...)):
    # In a real app, run ML + OCR. Here we simulate based on filename only.
    filename = image.filename or "upload.jpg"
    medal_type = demo_classifier(filename)
    # Fake OCR: include filename tokens
    ocr_text = f"ENGRAVED: {filename.replace('_',' ').replace('-',' ')}"
    conf = 0.72 if medal_type else 0.33
    return AnalyzeResponse(medalType=medal_type, confidence=conf, ocr=ocr_text)

@app.post("/match", response_model=MatchResponse)
async def match(req: MatchRequest):
    tokens = set((req.ocr or "").lower().split())
    results = []
    for r in DEMO_DB:
        if req.medalType and r["medal"].lower() != req.medalType.lower():
            continue
        if req.country and r["country"].lower() != req.country.lower():
            continue
        # Simple scoring: +0.5 for medal type match, +0.5 for any token overlap with recipient/unit
        score = 0.0
        evidence = []
        if req.medalType and r["medal"].lower() == req.medalType.lower():
            score += 0.5
            evidence.append(f"Medal type matched: {req.medalType}")
        text_blob = f"{r['recipient']} {r.get('unit','')} {r.get('serviceNumber','')}"
        tb_lower = text_blob.lower()
        overlap = [t for t in tokens if t and t in tb_lower]
        if overlap:
            score += 0.5
            evidence.append(f"OCR token overlap: {', '.join(overlap[:5])}")
        if score == 0 and not req.medalType:
            # if nothing else, allow generic candidates with tiny score
            score = 0.1
        if score > 0:
            results.append({
                "record": r,
                "score": round(score, 2),
                "evidence": evidence or ["Heuristic fallback"]
            })
    # sort by score desc
    results.sort(key=lambda x: x["score"], reverse=True)
    return MatchResponse(candidates=[Candidate(**c) for c in results])

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
