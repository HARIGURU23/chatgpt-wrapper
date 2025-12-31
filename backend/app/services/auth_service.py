from datetime import timedelta
from sqlmodel import Session, select

from ..models.user import User
from ..schemas.auth import UserRegister, Token
from ..core.security import verify_password, get_password_hash, create_access_token
from ..core.config import settings


class AuthService:
    def __init__(self, session: Session):
        self.session = session

    def register(self, user_data: UserRegister) -> User:
        existing_user = self.session.exec(
            select(User).where(User.email == user_data.email)
        ).first()

        if existing_user:
            raise ValueError("Email already registered")

        user = User(
            email=user_data.email,
            hashed_password=get_password_hash(user_data.password),
            full_name=user_data.full_name,
        )
        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)
        return user

    def authenticate(self, email: str, password: str) -> User | None:
        user = self.session.exec(
            select(User).where(User.email == email)
        ).first()

        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return user

    def create_token(self, user: User) -> Token:
        access_token = create_access_token(
            data={"sub": str(user.id)},
            expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
        )
        return Token(access_token=access_token)
