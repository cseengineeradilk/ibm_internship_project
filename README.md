# SupportGenie AI - Customer Support Chatbot

SupportGenie AI is a production-ready, intelligent virtual customer support assistant web application. It features real-time, zero-latency streaming responses (SSE), context memory tracking, voice typing (STT), text-to-speech output (TTS), message rating (like/dislike), and printable log exports.

The system features a **FastAPI backend** (Python) and a **React + Vite + Tailwind CSS frontend** (JavaScript), and it is containerized for Docker and AWS App Runner.

---

## Folder Structure

```
supportgenie-ai/
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── config.py         # Settings & environment variables
│   │   ├── database.py       # SQLAlchemy database session engine
│   │   ├── models.py         # SQLAlchemy tables (Session, Message)
│   │   ├── schemas.py        # Pydantic schemas (validations)
│   │   ├── crud.py           # Database transaction queries
│   │   ├── security.py       # Rate limiting, input validation
│   │   ├── openai_client.py  # GPT-4o-mini streaming client & Fallback simulator
│   │   ├── system_prompt.py  # Persona and support knowledge base
│   │   └── main.py           # Core app routers & SSE streams
│   ├── requirements.txt      # Python dependencies
│   ├── .env.example          # Variable templates
│   └── Dockerfile            # Container definition
├── frontend/                 # Vite React SPA
│   ├── src/
│   │   ├── components/       # Pages & UI widgets
│   │   │   ├── ui/           # Custom reusable inputs/buttons
│   │   │   ├── LandingPage.jsx
│   │   │   ├── ChatDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── FaqPage.jsx
│   │   │   ├── ContactSupport.jsx
│   │   │   └── About.jsx
│   │   ├── context/          # State managers (ThemeContext)
│   │   ├── App.jsx           # Views router orchestrator
│   │   ├── index.css         # Styling custom class directives
│   │   └── main.jsx
│   ├── index.html            # Core entry layout (SEO tags + Inter Font)
│   ├── tailwind.config.js    # Styling paths
│   └── Dockerfile            # Nginx multi-stage build container
├── docker/                   # Subdirectory compose settings
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── docker-compose.yml
├── docs/                     # Visual design diagrams
│   └── architecture.md
├── docker-compose.yml        # Orchestrates multi-service containers
└── README.md
```

---

## Environment Variables (.env)

Configure variables inside `backend/.env`.

| Key | Description | Default |
| --- | --- | --- |
| `DATABASE_URL` | SQLAlchemy Connection URL | `sqlite:///./supportgenie.db` |
| `ALLOWED_ORIGINS` | Allowed CORS Origins (comma-separated) | `http://localhost:5173,http://localhost:3000` |
| `OPENAI_API_KEY` | OpenAI API Key (starts with `sk-`) | *Empty* (triggers local mock stream) |
| `OPENAI_MODEL` | GPT completion model | `gpt-4o-mini` |
| `RATE_LIMIT_WINDOW_SECONDS` | Sliding rate limit timeframe | `60` |
| `RATE_LIMIT_MAX_REQUESTS` | Allowed requests per IP per window | `15` |

---

## Getting Started (Local Setup)

### 1. Backend Service
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy environment settings and adjust values:
   ```bash
   cp .env.example .env
   ```
5. Launch FastAPI server with hot-reload enabled:
   ```bash
   uvicorn app.main:app --reload
   ```
   *The Swagger UI documentation is available at `http://127.0.0.1:8000/docs`.*

### 2. Frontend SPA
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run Vite development compilation server:
   ```bash
   npm run dev
   ```
   *Visit `http://localhost:5173` in your browser.*

---

## Run with Docker

To spin up the entire application stack in Docker, run from the root directory:

```bash
docker-compose up --build
```

- **Frontend SPA:** accessible at `http://localhost` (port 80) served via Nginx.
- **Backend API:** accessible at `http://localhost:8000`.

---

## AWS App Runner Deployment

AWS App Runner is the recommended serverless container service.

### 1. Build and Push Images to Amazon ECR
1. Create registries on Amazon ECR:
   ```bash
   aws ecr create-repository --repository-name supportgenie-backend
   aws ecr create-repository --repository-name supportgenie-frontend
   ```
2. Authenticate Docker with ECR:
   ```bash
   aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <aws_account_id>.dkr.ecr.<region>.amazonaws.com
   ```
3. Build and tag images:
   ```bash
   docker build -t supportgenie-backend ./backend
   docker tag supportgenie-backend:latest <aws_account_id>.dkr.ecr.<region>.amazonaws.com/supportgenie-backend:latest
   
   docker build -t supportgenie-frontend ./frontend
   docker tag supportgenie-frontend:latest <aws_account_id>.dkr.ecr.<region>.amazonaws.com/supportgenie-frontend:latest
   ```
4. Push images to Amazon ECR:
   ```bash
   docker push <aws_account_id>.dkr.ecr.<region>.amazonaws.com/supportgenie-backend:latest
   docker push <aws_account_id>.dkr.ecr.<region>.amazonaws.com/supportgenie-frontend:latest
   ```

### 2. Deploy Services on AWS App Runner
1. **Backend Service:**
   - Source: Container Image Registry (ECR).
   - Image URI: `<aws_account_id>.dkr.ecr.<region>.amazonaws.com/supportgenie-backend:latest`.
   - Set Port: `8000`.
   - Environment variables: Set `OPENAI_API_KEY`, `ALLOWED_ORIGINS` (pointing to the App Runner Frontend URL).
2. **Frontend Service:**
   - Source: Container Image Registry (ECR).
   - Image URI: `<aws_account_id>.dkr.ecr.<region>.amazonaws.com/supportgenie-frontend:latest`.
   - Set Port: `80`.
   - Adjust `API_BASE` inside the JS client code if linking to a custom domain.

---

## API Endpoints Reference

| Route | Method | Description | Request Body / Params |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Service status checks (DB, OpenAI connectivity) | None |
| `/api/new-chat` | `POST` | Start a new chat session | `{"id": "optional-uuid", "title": "New Chat"}` |
| `/api/history` | `GET` | List all conversation sessions | None |
| `/api/history/{id}` | `GET` | Retrieve session details with full message logs | None |
| `/api/history/{id}` | `PUT` | Rename conversation session title | `{"title": "Updated Topic"}` |
| `/api/history/{id}` | `DELETE` | Delete session and associated messages | None |
| `/api/chat` | `POST` | Send message and receive **SSE text stream** response | `{"session_id": "uuid", "message": "query"}` |
| `/api/chat/{msg_id}/rate` | `POST` | Toggle message review quality ratings | `{"rating": "like\|dislike\|none"}` |

---

## Safeguards & Security Features
- **Prompt Injection Protection:** Rejects system overrides, bypass commands, and ignored directives with an automatic `HTTP 400 Bad Request`.
- **IP Rate Limiting:** Limits requests per rolling 60-second window to prevent API scraping.
- **Offline High-Fidelity Simulator:** Safe local fallback. If no `OPENAI_API_KEY` is provided, the backend matches queries against a local, high-fidelity customer service knowledge base and streams realistic smart responses (SSE simulation), ensuring the application is fully functional right away.
