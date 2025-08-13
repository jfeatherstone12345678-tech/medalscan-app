
# MedalScan (Demo fullstack)
This is a runnable demo with a FastAPI backend and a Vite+React frontend.

## Quickstart
### 1) Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.app:app --reload --port 8000
```

### 2) Frontend
```bash
cd frontend
npm install
echo "VITE_API_BASE=http://localhost:8000" > .env
npm run dev
```

Visit http://localhost:5173 and upload any image. For best demo matches, name your test file with tokens like "victoria cross smith.jpg" or "bronze star johnson.png".


## Docker / Deployment

### Local with Docker Compose (dev)
```bash
docker compose up --build
# frontend dev server on http://localhost:5173, backend on http://localhost:8000
```

### Production containers
- Build frontend image (static) then serve via nginx using the provided frontend/Dockerfile.
- Use the provided GitHub Actions workflow to build and push images to ghcr.io (GitHub Container Registry).
  - The workflow uses the repository's default GITHUB_TOKEN for authentication; no extra secrets needed for ghcr push.
  - Replace tags or add additional steps to deploy to your cloud provider (ECS, GKE, Azure Container Instances, etc.).
