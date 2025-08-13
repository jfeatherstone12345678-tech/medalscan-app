
# MedalScan Backend (FastAPI demo)
## Setup
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.app:app --reload --port 8000
```

## Endpoints
- `POST /analyze` (multipart/form-data with `image`) -> `{ medalType, confidence, ocr }`
- `POST /match` (JSON) -> `{ candidates: [...] }`
