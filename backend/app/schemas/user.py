"""
User Schemas with Membership Information
=========================================
Pydantic schemas for user data validation and serialization.
Includes membership tier, usage stats, and admin status.
"""

from datetime import datetime
from pydantic import BaseModel, EmailStr, computed_field
from typing import Optional


class UserBase(BaseModel):
    """Base user schema with common fields."""
    email: EmailStr
    full_name: str | None = None


class UserCreate(UserBase):
    """Schema for user registration."""
    password: str


class UserUpdate(BaseModel):
    """Schema for updating user profile."""
    full_name: str | None = None
    email: EmailStr | None = None


class MembershipInfo(BaseModel):
    """
    Membership information returned to the frontend.
    Used to display usage limits and upgrade prompts.
    """
    tier: str  # "free", "pro", "enterprise"
    is_admin: bool  # True if user has admin privileges
    daily_limit: int  # -1 for unlimited
    questions_used_today: int
    questions_remaining: int  # -1 for unlimited
    total_questions_asked: int
    can_ask_question: bool
    expires_at: Optional[datetime] = None


class UserResponse(UserBase):
    """
    Full user response including membership details.
    This is returned by /users/me and after login.
    """
    id: int
    is_active: bool
    created_at: datetime

    # Membership fields (computed from model properties)
    membership_tier: str
    questions_used_today: int
    total_questions_asked: int

    class Config:
        from_attributes = True


class UserWithMembership(UserBase):
    """
    Extended user response with full membership info.
    Used for detailed user profile and membership status.
    """
    id: int
    is_active: bool
    created_at: datetime
    membership: MembershipInfo

    class Config:
        from_attributes = True


class UsageCheckResponse(BaseModel):
    """
    Response for usage limit check endpoint.
    Frontend uses this to determine if user can send a message.
    """
    can_ask: bool
    questions_remaining: int  # -1 for unlimited
    daily_limit: int  # -1 for unlimited
    is_admin: bool
    membership_tier: str
    message: str | None = None  # Optional message to display


class UpgradeTierRequest(BaseModel):
    """Request to upgrade user's membership tier (admin only)."""
    user_id: int
    new_tier: str  # "free", "pro", "enterprise"
