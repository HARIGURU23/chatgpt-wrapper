"""
User Model with Membership System
==================================
This model includes:
- Basic user authentication fields
- Membership tier tracking (free, pro, enterprise)
- Usage limits and question counting
- Admin detection based on email
"""

from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship
from enum import Enum

if TYPE_CHECKING:
    from .conversation import Conversation


class MembershipTier(str, Enum):
    """
    Membership tiers with their respective limits.
    FREE: 10 questions per day
    PRO: 100 questions per day
    ENTERPRISE: 500 questions per day
    ADMIN: Unlimited (special case for admin emails)
    """
    FREE = "free"
    PRO = "pro"
    ENTERPRISE = "enterprise"


# Admin email addresses - these accounts have unlimited access
ADMIN_EMAILS = [
    "harivinayagam23@gmail.com",
    "admin@lumo.com",
]

# Daily question limits for each membership tier
MEMBERSHIP_LIMITS = {
    MembershipTier.FREE: 10,
    MembershipTier.PRO: 100,
    MembershipTier.ENTERPRISE: 500,
}


class User(SQLModel, table=True):
    """
    User model with membership and usage tracking.

    Attributes:
        id: Primary key
        email: Unique email address (also used for admin detection)
        hashed_password: Bcrypt hashed password
        full_name: Optional display name
        is_active: Whether the account is active
        membership_tier: Current subscription tier (free, pro, enterprise)
        questions_used_today: Number of questions asked today
        last_question_date: Date of last question (for daily reset)
        total_questions_asked: Lifetime question count
        membership_expires_at: When the paid membership expires (null for free tier)
        created_at: Account creation timestamp
        updated_at: Last update timestamp
    """
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    full_name: Optional[str] = None
    is_active: bool = Field(default=True)

    # Membership fields
    membership_tier: str = Field(default=MembershipTier.FREE.value)
    questions_used_today: int = Field(default=0)
    last_question_date: Optional[str] = Field(default=None)  # Format: YYYY-MM-DD
    total_questions_asked: int = Field(default=0)
    membership_expires_at: Optional[datetime] = Field(default=None)

    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    conversations: List["Conversation"] = Relationship(back_populates="user")

    @property
    def is_admin(self) -> bool:
        """
        Check if user is an admin based on their email.
        Admin users have unlimited access to all features.
        """
        return self.email.lower() in [e.lower() for e in ADMIN_EMAILS]

    @property
    def daily_limit(self) -> int:
        """
        Get the user's daily question limit.
        Returns -1 for unlimited (admin users).
        """
        if self.is_admin:
            return -1  # Unlimited
        return MEMBERSHIP_LIMITS.get(
            MembershipTier(self.membership_tier),
            MEMBERSHIP_LIMITS[MembershipTier.FREE]
        )

    @property
    def questions_remaining(self) -> int:
        """
        Calculate remaining questions for today.
        Returns -1 for unlimited (admin users).
        """
        if self.is_admin:
            return -1  # Unlimited
        return max(0, self.daily_limit - self.questions_used_today)

    @property
    def can_ask_question(self) -> bool:
        """
        Check if user can ask another question.
        Always True for admin users.
        """
        if self.is_admin:
            return True
        return self.questions_remaining > 0

    def reset_daily_usage_if_needed(self) -> bool:
        """
        Reset daily usage counter if it's a new day.
        Returns True if reset was performed.
        """
        today = datetime.utcnow().strftime("%Y-%m-%d")
        if self.last_question_date != today:
            self.questions_used_today = 0
            self.last_question_date = today
            return True
        return False

    def increment_usage(self) -> None:
        """
        Increment the usage counters after a question is asked.
        Should be called after successful API response.
        """
        self.reset_daily_usage_if_needed()
        self.questions_used_today += 1
        self.total_questions_asked += 1
        self.updated_at = datetime.utcnow()
