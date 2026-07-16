import json
import logging
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import crud, database, models, openai_client, schemas, security
from app.config import settings

# Configure logging
logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("supportgenie")

# Create Database tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Intelligent Customer Support Chatbot Backend",
    version="1.0.0",
)

allowed_origins = list(dict.fromkeys(settings.ALLOWED_ORIGINS + [settings.FRONTEND_URL]))
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.(vercel\.app|vercel\.dev|onrender\.com)$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": exc.errors()})


@app.exception_handler(Exception)
async def generic_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled exception", exc_info=exc)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


@app.get("/", include_in_schema=False)
def root() -> dict:
    return {"name": settings.PROJECT_NAME, "status": "ok", "docs": "/docs"}


@app.get("/api/health", response_model=schemas.HealthStatus)
def health_check(db: Session = Depends(database.get_db)):
    """
    Service health check endpoint verifying database connectivity and OpenAI client status.
    """
    db_status = "ok"
    try:
        db.execute(text("SELECT 1"))
    except Exception as exc:
        logger.error("Database health check failed: %s", exc)
        db_status = "error"

    openai_status = "simulated"
    if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.startswith("sk-"):
        openai_status = "connected"

    return {
        "status": "healthy" if db_status == "ok" else "degraded",
        "database": db_status,
        "openai_api": openai_status,
        "timestamp": datetime.now(timezone.utc),
    }


@app.post("/api/new-chat", response_model=schemas.ChatSessionResponse)
def create_new_session(req: Optional[schemas.ChatSessionCreate] = None, db: Session = Depends(database.get_db)):
    """
    Creates a new chat session.
    """
    title = req.title if req else "New Chat"
    session_id = req.id if req else None
    try:
        session = crud.create_session(db, session_id=session_id, title=title)
        return session
    except Exception as exc:
        logger.error("Failed to create chat session: %s", exc)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not create chat session.")


@app.get("/api/history", response_model=List[schemas.ChatSessionResponse])
def get_chat_history(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    """
    Retrieves all available chat sessions.
    """
    return crud.get_sessions(db, skip=skip, limit=limit)


@app.get("/api/history/{session_id}", response_model=schemas.ChatSessionDetailResponse)
def get_session_detail(session_id: str, db: Session = Depends(database.get_db)):
    """
    Retrieves a specific chat session with its full message history.
    """
    session = crud.get_session(db, session_id)
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat session not found.")
    return session


@app.put("/api/history/{session_id}", response_model=schemas.ChatSessionResponse)
def rename_session(session_id: str, req: schemas.ChatSessionRename, db: Session = Depends(database.get_db)):
    """
    Renames the title of a specific chat session.
    """
    session = crud.update_session_title(db, session_id, req.title)
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat session not found.")
    return session


@app.delete("/api/history/{session_id}")
def delete_session(session_id: str, db: Session = Depends(database.get_db)):
    """
    Deletes a specific chat session and all its associated messages.
    """
    success = crud.delete_session(db, session_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat session not found.")
    return {"status": "success", "message": f"Session {session_id} successfully deleted."}


@app.post("/api/chat/{message_id}/rate", response_model=schemas.ChatMessageResponse)
def rate_chat_message(message_id: int, req: schemas.RateMessageRequest, db: Session = Depends(database.get_db)):
    """
    Updates the rating (like/dislike/none) of an assistant message.
    """
    message = crud.rate_message(db, message_id, req.rating)
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    return message


@app.post("/api/chat")
async def chat_endpoint(request: Request, req: schemas.ChatRequest, db: Session = Depends(database.get_db)):
    """
    Primary endpoint for real-time customer support chat.
    Streams responses back to the user via Server-Sent Events (SSE).
    """
    client_ip = request.client.host if request.client else "127.0.0.1"
    if security.is_rate_limited(client_ip):
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many requests. Please wait a minute before sending another query.")

    sanitized_message = security.sanitize_and_validate_input(req.message)

    session = crud.get_session(db, req.session_id)
    if not session:
        session = crud.create_session(db, req.session_id, title=req.message[:30] + "...")

    crud.create_message(db, req.session_id, "user", sanitized_message)

    history_messages = crud.get_session_messages(db, req.session_id)
    history_context = [{"role": msg.role, "content": msg.content} for msg in history_messages[-20:]]

    if session.title == "New Chat" or session.title.endswith("..."):
        smart_title = sanitized_message[:40] + ("..." if len(sanitized_message) > 40 else "")
        crud.update_session_title(db, req.session_id, smart_title)

    async def sse_event_generator():
        collected_response = []
        try:
            placeholder_msg = crud.create_message(db, req.session_id, "assistant", "")
            yield f"event: message_metadata\ndata: {json.dumps({'message_id': placeholder_msg.id})}\n\n"

            async for token in openai_client.stream_chat_response(history_context, req.session_id):
                collected_response.append(token)
                yield f"data: {json.dumps({'token': token})}\n\n"

            full_response = "".join(collected_response)
            db.merge(models.ChatMessage(id=placeholder_msg.id, session_id=req.session_id, role="assistant", content=full_response, timestamp=datetime.now(timezone.utc)))
            db.commit()
            yield "event: done\ndata: [DONE]\n\n"

        except Exception as exc:
            logger.error("Stream error occurred: %s", exc)
            error_data = {"error": "An error occurred while streaming the response."}
            yield f"event: error\ndata: {json.dumps(error_data)}\n\n"

    return StreamingResponse(
        sse_event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
