"""
Chat API Endpoints with Usage Limits
=====================================
Includes:
- Streaming and non-streaming chat endpoints
- Usage limit enforcement for non-admin users
- Conversation management
"""

import json
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlmodel import Session

from ...core.database import get_session
from ...core.security import get_current_user
from ...models.user import User
from ...schemas.chat import (
    ChatRequest,
    ChatResponse,
    ConversationCreate,
    ConversationResponse,
    ConversationList,
)
from ...services.chat_service import ChatService

router = APIRouter(prefix="/chat", tags=["Chat"])


def check_usage_limit(user: User, session: Session) -> None:
    """
    Check if user has reached their daily usage limit.
    Raises HTTPException 429 if limit exceeded.
    Admin users always pass this check.
    """
    # Reset daily counter if it's a new day
    if user.reset_daily_usage_if_needed():
        session.add(user)
        session.commit()
        session.refresh(user)

    # Check if user can ask a question
    if not user.can_ask_question:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={
                "error": "usage_limit_exceeded",
                "message": f"You've reached your daily limit of {user.daily_limit} questions.",
                "daily_limit": user.daily_limit,
                "questions_used": user.questions_used_today,
                "membership_tier": user.membership_tier,
                "upgrade_message": "Upgrade to Pro for 100 questions/day or Enterprise for 500 questions/day.",
            },
        )


def increment_user_usage(user: User, session: Session) -> None:
    """
    Increment user's usage counters after a successful question.
    Called after AI response is successfully generated.
    """
    user.increment_usage()
    session.add(user)
    session.commit()


@router.post("/", response_model=ChatResponse)
async def send_message(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Non-streaming chat endpoint.
    Checks usage limits before processing and increments usage after.
    """
    # Check usage limit (raises 429 if exceeded)
    check_usage_limit(current_user, session)

    chat_service = ChatService(session)
    try:
        response, conversation_id = chat_service.chat(
            user=current_user,
            message=request.message,
            conversation_id=request.conversation_id,
            model=request.model.value,
            system_prompt=request.system_prompt,
        )

        # Increment usage after successful response
        increment_user_usage(current_user, session)

        return ChatResponse(message=response, conversation_id=conversation_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get response from AI",
        )


@router.post("/stream")
async def stream_message(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Streaming chat endpoint using Server-Sent Events.
    Checks usage limits before processing.
    Usage is incremented after successful streaming completion.
    """
    # Check usage limit (raises 429 if exceeded)
    check_usage_limit(current_user, session)

    chat_service = ChatService(session)
    selected_model = request.model.value
    system_prompt = request.system_prompt

    try:
        conversation = chat_service.add_user_message(
            user=current_user,
            message=request.message,
            conversation_id=request.conversation_id,
            image=request.image,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    # Store user reference for usage increment
    user_id = current_user.id

    def generate():
        full_response = ""
        success = False
        try:
            # Send conversation ID and model info first
            yield f"data: {json.dumps({'type': 'start', 'conversation_id': conversation.id, 'model': selected_model})}\n\n"

            # Stream the response chunks
            for chunk in chat_service.chat_stream(
                conversation,
                model=selected_model,
                system_prompt=system_prompt
            ):
                full_response += chunk
                yield f"data: {json.dumps({'type': 'chunk', 'content': chunk})}\n\n"

            # Save the complete response
            chat_service.save_assistant_message(conversation, full_response)
            success = True

            # Send completion signal
            yield f"data: {json.dumps({'type': 'done'})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

        # Increment usage after successful response (within the same session context)
        if success:
            try:
                # Get fresh user and increment usage
                user = session.get(User, user_id)
                if user:
                    user.increment_usage()
                    session.add(user)
                    session.commit()
            except Exception:
                pass  # Don't fail the response if usage increment fails

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/conversations", response_model=list[ConversationList])
async def list_conversations(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Get all conversations for the current user."""
    chat_service = ChatService(session)
    return chat_service.get_user_conversations(current_user)


@router.post("/conversations", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
async def create_conversation(
    data: ConversationCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Create a new conversation."""
    chat_service = ChatService(session)
    return chat_service.create_conversation(current_user, data.title)


@router.get("/conversations/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Get a specific conversation by ID."""
    chat_service = ChatService(session)
    conversation = chat_service.get_conversation(conversation_id, current_user)
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return conversation


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Delete a conversation."""
    chat_service = ChatService(session)
    if not chat_service.delete_conversation(conversation_id, current_user):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
