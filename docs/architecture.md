# SupportGenie AI - System Architecture

This document details the software architecture, flow controls, API models, and database schemas of SupportGenie AI.

---

## 1. System Components (Architecture Diagram)

Below is the conceptual high-level architecture diagram:

```mermaid
graph TD
    Client[React SPA Frontend / Browser] <-->|HTTP REST & SSE Streams| API[FastAPI Backend Router]
    API <-->|SQLAlchemy ORM| DB[(SQLite / PostgreSQL Database)]
    API <-->|Async API Request / Stream| OpenAI[OpenAI API GPT-4o-mini]
    API -.->|Fallback Mock Router| Simulation[High-Fidelity Support Simulator]
```

---

## 2. Frontend View Flow

```mermaid
graph TD
    Landing[Landing Page / Features] -->|Start Chat| Chat[Chat Dashboard]
    Landing -->|Login Option| Login[Login Card Form]
    Landing -->|Register Option| Signup[Signup Card Form]
    Login -->|Authorize Token| Chat
    Signup -->|Establish Account| Chat
    Chat -->|Theme Toggle| DarkMode[Class theme: Dark/Light]
    Chat -->|Speech recognition| Mic[Web Speech API STT]
    Chat -->|Speech Synthesis| Speak[Web Speech API TTS]
    Chat -->|Data Exporters| Logs[JSON/TXT/HTML logs]
```

---

## 3. Backend SSE Stream Flow

```mermaid
graph TD
    Request[Client Request: session_id + message] --> RateLimit{Rate Limiter Check}
    RateLimit -->|Exceeded| Error429[HTTP 429 Too Many Requests]
    RateLimit -->|Allowed| InputSan{Input Sanitation & Injection Filter}
    InputSan -->|Match Injection/Moderation| Error400[HTTP 400 Bad Request]
    InputSan -->|Clean| DbWrite[Write User Message to DB]
    DbWrite --> FetchHistory[Fetch Last 20 Messages Context]
    FetchHistory --> SetupStream{API Key Configured?}
    SetupStream -->|Yes - sk-key| OpenAIStream[Request OpenAI ChatCompletion stream]
    SetupStream -->|No / Invalid| LocalMockStream[High-Fidelity Policy Simulation stream]
    OpenAIStream --> StreamYield[Yield Tokens via Server-Sent Events SSE]
    LocalMockStream --> StreamYield
    StreamYield --> CommitDb[Consolidate tokens & commit assistant message to DB]
```

---

## 4. Database Schema

The SQLite schema represents two relational tables:

```mermaid
erDiagram
    chat_sessions ||--o{ chat_messages : "contains"
    chat_sessions {
        string id PK "UUID format"
        string title "Auto-truncated user query"
        datetime created_at "UTC timestamp"
    }
    chat_messages {
        integer id PK "Autoincrement"
        string session_id FK "References chat_sessions.id (ON DELETE CASCADE)"
        string role "user / assistant"
        string content "Message text content"
        datetime timestamp "UTC timestamp"
        string rating "like / dislike / none"
    }
```

---

## 5. AWS App Runner Deployment

AWS App Runner provides containerized microservices running over HTTPS with automatic scaling:

```mermaid
graph LR
    User[Web Users] -->|HTTPS| Route53[AWS Route 53 / Custom Domain]
    Route53 -->|SSL termination| AppRunner[AWS App Runner Service]
    AppRunner -->|Runs Container| DockerImage[Docker Image from AWS ECR]
    DockerImage -->|Connects| RDS[(Amazon Aurora Serverless / RDS PostgreSQL)]
    AppRunner -.->|Accesses secrets| SSM[AWS Systems Manager Parameter Store]
```
