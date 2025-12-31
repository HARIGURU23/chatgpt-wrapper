from datetime import datetime
from typing import Generator
from sqlmodel import Session, select
from openai import OpenAI

from ..models.user import User
from ..models.conversation import Conversation
from ..core.config import settings


class ChatService:
    def __init__(self, session: Session):
        self.session = session
        self.client = OpenAI(api_key=settings.OPENAI_API_KEY)

    def create_conversation(self, user: User, title: str = "New Chat") -> Conversation:
        conversation = Conversation(
            title=title,
            user_id=user.id,
            messages=[],
        )
        self.session.add(conversation)
        self.session.commit()
        self.session.refresh(conversation)
        return conversation

    def get_conversation(self, conversation_id: int, user: User) -> Conversation | None:
        conversation = self.session.get(Conversation, conversation_id)
        if conversation and conversation.user_id == user.id:
            return conversation
        return None

    def get_user_conversations(self, user: User) -> list[Conversation]:
        return list(self.session.exec(
            select(Conversation)
            .where(Conversation.user_id == user.id)
            .order_by(Conversation.updated_at.desc())
        ).all())

    def delete_conversation(self, conversation_id: int, user: User) -> bool:
        conversation = self.get_conversation(conversation_id, user)
        if conversation:
            self.session.delete(conversation)
            self.session.commit()
            return True
        return False

    def add_user_message(
        self,
        user: User,
        message: str,
        conversation_id: int | None = None,
        image: str | None = None
    ) -> Conversation:
        """Add user message to conversation and return the conversation."""
        if conversation_id:
            conversation = self.get_conversation(conversation_id, user)
            if not conversation:
                raise ValueError("Conversation not found")
        else:
            conversation = self.create_conversation(user)

        user_message = {
            "role": "user",
            "content": message,
            "timestamp": datetime.utcnow().isoformat(),
        }
        if image:
            user_message["image"] = image
        conversation.messages = conversation.messages + [user_message]
        self.session.add(conversation)
        self.session.commit()
        self.session.refresh(conversation)
        return conversation

    def save_assistant_message(self, conversation: Conversation, content: str) -> None:
        """Save the assistant's response to the conversation."""
        assistant_message = {
            "role": "assistant",
            "content": content,
            "timestamp": datetime.utcnow().isoformat(),
        }
        conversation.messages = conversation.messages + [assistant_message]

        if len(conversation.messages) == 2:
            user_msg = conversation.messages[0]["content"]
            conversation.title = user_msg[:50] + ("..." if len(user_msg) > 50 else "")

        conversation.updated_at = datetime.utcnow()
        self.session.add(conversation)
        self.session.commit()

    def _build_messages_for_api(
        self,
        conversation: Conversation,
        system_prompt: str | None = None
    ) -> list[dict]:
        """Build the messages list for the OpenAI API, optionally with a system prompt."""
        messages = []

        # Add system prompt if provided
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})

        # Add conversation messages
        for msg in conversation.messages:
            # Check if message has an image (for GPT-4 Vision)
            if msg.get("image"):
                # Build multimodal content for vision models
                content = []
                if msg["content"]:
                    content.append({"type": "text", "text": msg["content"]})
                content.append({
                    "type": "image_url",
                    "image_url": {"url": msg["image"]}
                })
                messages.append({"role": msg["role"], "content": content})
            else:
                messages.append({"role": msg["role"], "content": msg["content"]})

        return messages

    def chat_stream(
        self,
        conversation: Conversation,
        model: str | None = None,
        system_prompt: str | None = None
    ) -> Generator[str, None, None]:
        """Stream chat response from OpenAI."""
        messages_for_api = self._build_messages_for_api(conversation, system_prompt)
        selected_model = model or settings.OPENAI_MODEL

        stream = self.client.chat.completions.create(
            model=selected_model,
            messages=messages_for_api,
            stream=True,
        )

        for chunk in stream:
            if chunk.choices[0].delta.content is not None:
                yield chunk.choices[0].delta.content

    def chat(
        self,
        user: User,
        message: str,
        conversation_id: int | None = None,
        model: str | None = None,
        system_prompt: str | None = None,
        image: str | None = None
    ) -> tuple[str, int]:
        """Non-streaming chat (kept for backwards compatibility)."""
        if conversation_id:
            conversation = self.get_conversation(conversation_id, user)
            if not conversation:
                raise ValueError("Conversation not found")
        else:
            conversation = self.create_conversation(user)

        user_message = {
            "role": "user",
            "content": message,
            "timestamp": datetime.utcnow().isoformat(),
        }
        if image:
            user_message["image"] = image
        conversation.messages = conversation.messages + [user_message]

        messages_for_api = self._build_messages_for_api(conversation, system_prompt)
        selected_model = model or settings.OPENAI_MODEL

        response = self.client.chat.completions.create(
            model=selected_model,
            messages=messages_for_api,
        )

        assistant_content = response.choices[0].message.content

        assistant_message = {
            "role": "assistant",
            "content": assistant_content,
            "timestamp": datetime.utcnow().isoformat(),
        }
        conversation.messages = conversation.messages + [assistant_message]

        if len(conversation.messages) == 2:
            conversation.title = message[:50] + ("..." if len(message) > 50 else "")

        conversation.updated_at = datetime.utcnow()
        self.session.add(conversation)
        self.session.commit()
        self.session.refresh(conversation)

        return assistant_content, conversation.id
