from datetime import datetime
from enum import Enum
from pydantic import BaseModel


class ModelType(str, Enum):
    GPT_4 = "gpt-4"
    GPT_4_TURBO = "gpt-4-turbo"
    GPT_4O = "gpt-4o"
    GPT_4O_MINI = "gpt-4o-mini"
    GPT_35_TURBO = "gpt-3.5-turbo"


class MessageCreate(BaseModel):
    content: str
    conversation_id: int | None = None


class MessageResponse(BaseModel):
    role: str
    content: str
    timestamp: datetime


class ChatRequest(BaseModel):
    message: str
    conversation_id: int | None = None
    model: ModelType = ModelType.GPT_35_TURBO
    system_prompt: str | None = None
    image: str | None = None  # Base64 encoded image data URL


class ChatResponse(BaseModel):
    message: str
    conversation_id: int


class ConversationCreate(BaseModel):
    title: str = "New Chat"


class ConversationResponse(BaseModel):
    id: int
    title: str
    messages: list[dict]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversationList(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
