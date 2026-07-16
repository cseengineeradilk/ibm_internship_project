from sqlalchemy.orm import Session
from app import models, schemas
import uuid
import datetime

def get_sessions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ChatSession).order_by(models.ChatSession.created_at.desc()).offset(skip).limit(limit).all()

def get_session(db: Session, session_id: str):
    return db.query(models.ChatSession).filter(models.ChatSession.id == session_id).first()

def create_session(db: Session, session_id: str = None, title: str = "New Chat"):
    db_id = session_id or str(uuid.uuid4())
    db_session = models.ChatSession(id=db_id, title=title, created_at=datetime.datetime.utcnow())
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

def update_session_title(db: Session, session_id: str, title: str):
    db_session = get_session(db, session_id)
    if db_session:
        db_session.title = title
        db.commit()
        db.refresh(db_session)
    return db_session

def delete_session(db: Session, session_id: str):
    db_session = get_session(db, session_id)
    if db_session:
        db.delete(db_session)
        db.commit()
        return True
    return False

def create_message(db: Session, session_id: str, role: str, content: str):
    db_message = models.ChatMessage(
        session_id=session_id,
        role=role,
        content=content,
        timestamp=datetime.datetime.utcnow(),
        rating="none"
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message

def get_message(db: Session, message_id: int):
    return db.query(models.ChatMessage).filter(models.ChatMessage.id == message_id).first()

def rate_message(db: Session, message_id: int, rating: str):
    db_message = get_message(db, message_id)
    if db_message:
        db_message.rating = rating
        db.commit()
        db.refresh(db_message)
    return db_message

def get_session_messages(db: Session, session_id: str):
    return db.query(models.ChatMessage).filter(models.ChatMessage.session_id == session_id).order_by(models.ChatMessage.timestamp.asc()).all()
