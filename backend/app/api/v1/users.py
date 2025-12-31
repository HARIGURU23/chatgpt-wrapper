"""
User API Endpoints with Membership Features
============================================
Includes:
- User profile management
- Membership status and usage tracking
- Admin-only tier management endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from ...core.database import get_session
from ...core.security import get_current_user
from ...models.user import User, MembershipTier, MEMBERSHIP_LIMITS
from ...schemas.user import (
    UserResponse,
    UserUpdate,
    MembershipInfo,
    UserWithMembership,
    UsageCheckResponse,
    UpgradeTierRequest,
)
from ...services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users"])


def get_membership_info(user: User) -> MembershipInfo:
    """
    Build membership info object from user model.
    This is used to provide detailed membership data to the frontend.
    """
    # Reset daily usage if needed before returning info
    user.reset_daily_usage_if_needed()

    return MembershipInfo(
        tier=user.membership_tier,
        is_admin=user.is_admin,
        daily_limit=user.daily_limit,
        questions_used_today=user.questions_used_today,
        questions_remaining=user.questions_remaining,
        total_questions_asked=user.total_questions_asked,
        can_ask_question=user.can_ask_question,
        expires_at=user.membership_expires_at,
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Get current user's profile.
    Also resets daily usage counter if it's a new day.
    """
    # Reset daily usage if needed
    if current_user.reset_daily_usage_if_needed():
        session.add(current_user)
        session.commit()
        session.refresh(current_user)

    return current_user


@router.get("/me/membership", response_model=MembershipInfo)
async def get_membership_status(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Get detailed membership information for the current user.
    Includes usage limits, remaining questions, and admin status.
    """
    # Reset daily usage if needed
    if current_user.reset_daily_usage_if_needed():
        session.add(current_user)
        session.commit()
        session.refresh(current_user)

    return get_membership_info(current_user)


@router.get("/me/can-ask", response_model=UsageCheckResponse)
async def check_can_ask_question(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Quick check if user can ask a question.
    Frontend should call this before allowing message send.
    Returns detailed info about limits and remaining questions.
    """
    # Reset daily usage if needed
    if current_user.reset_daily_usage_if_needed():
        session.add(current_user)
        session.commit()
        session.refresh(current_user)

    # Build response with appropriate message
    can_ask = current_user.can_ask_question
    message = None

    if not can_ask:
        message = f"You've reached your daily limit of {current_user.daily_limit} questions. Upgrade to Pro for more."
    elif current_user.questions_remaining <= 3 and not current_user.is_admin:
        message = f"Only {current_user.questions_remaining} questions remaining today."

    return UsageCheckResponse(
        can_ask=can_ask,
        questions_remaining=current_user.questions_remaining,
        daily_limit=current_user.daily_limit,
        is_admin=current_user.is_admin,
        membership_tier=current_user.membership_tier,
        message=message,
    )


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Update current user's profile information."""
    user_service = UserService(session)
    return user_service.update_user(current_user, user_data)


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_current_user(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Delete current user's account."""
    user_service = UserService(session)
    user_service.delete_user(current_user)


# ============================================================================
# Admin-only endpoints
# ============================================================================

@router.post("/admin/upgrade-tier", response_model=UserResponse)
async def admin_upgrade_user_tier(
    request: UpgradeTierRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Admin-only: Upgrade a user's membership tier.
    Only admin users can access this endpoint.
    """
    # Check if current user is admin
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin users can modify membership tiers",
        )

    # Validate tier
    valid_tiers = [t.value for t in MembershipTier]
    if request.new_tier not in valid_tiers:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid tier. Must be one of: {valid_tiers}",
        )

    # Find target user
    target_user = session.get(User, request.user_id)
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # Update tier
    target_user.membership_tier = request.new_tier
    session.add(target_user)
    session.commit()
    session.refresh(target_user)

    return target_user


@router.get("/admin/all-users", response_model=list[UserResponse])
async def admin_get_all_users(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """
    Admin-only: Get list of all users.
    Only admin users can access this endpoint.
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin users can view all users",
        )

    from sqlmodel import select
    users = session.exec(select(User)).all()
    return users
