from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# Message schemas
class ChatMessageBase(BaseModel):
    role: str = Field(..., description="Role of the message author: user or assistant")
    content: str = Field(..., description="Text content of the message")

class ChatMessageCreate(ChatMessageBase):
    pass

class ChatMessageResponse(ChatMessageBase):
    id: int
    session_id: str
    timestamp: datetime
    rating: str

    class Config:
        from_attributes = True


# Session schemas
class ChatSessionBase(BaseModel):
    title: str = Field(..., description="Title of the chat session")

class ChatSessionCreate(BaseModel):
    id: Optional[str] = Field(None, description="Optional custom ID for the session")
    title: str = Field("New Chat", description="Title of the session")

class ChatSessionRename(BaseModel):
    title: str = Field(..., min_length=1, max_length=100, description="New title of the session")

class ChatSessionResponse(ChatSessionBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class ChatSessionDetailResponse(ChatSessionResponse):
    messages: List[ChatMessageResponse] = []

    class Config:
        from_attributes = True


# Chat Interaction Requests
class ChatRequest(BaseModel):
    session_id: str = Field(..., description="UUID or ID of the chat session")
    message: str = Field(..., min_length=1, description="Message content from the user")


# Rating Requests
class RateMessageRequest(BaseModel):
    rating: str = Field(..., pattern="^(like|dislike|none)$", description="Rating value for the assistant response")


# Health Check
class HealthStatus(BaseModel):
    status: str
    database: str
    openai_api: str
    timestamp: datetime
