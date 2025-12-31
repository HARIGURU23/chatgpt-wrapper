from sqlmodel import SQLModel, create_engine, Session, select
from .config import settings

# SQLite needs check_same_thread=False for FastAPI
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(settings.DATABASE_URL, echo=settings.DEBUG, connect_args=connect_args)


def init_db():
    SQLModel.metadata.create_all(engine)


def seed_demo_accounts():
    """
    Create demo accounts if they don't exist.
    - demo@lumo.com: Demo account for testing (free tier)
    - admin@lumo.com: Admin account with full privileges
    """
    from ..models.user import User, MembershipTier
    from .security import get_password_hash

    demo_accounts = [
        {
            "email": "demo@lumo.com",
            "password": "demo123",
            "full_name": "Demo User",
            "membership_tier": MembershipTier.FREE.value,
        },
        {
            "email": "admin@lumo.com",
            "password": "admin123",
            "full_name": "Admin User",
            "membership_tier": MembershipTier.ENTERPRISE.value,
        },
    ]

    with Session(engine) as session:
        for account in demo_accounts:
            existing = session.exec(
                select(User).where(User.email == account["email"])
            ).first()

            if not existing:
                user = User(
                    email=account["email"],
                    hashed_password=get_password_hash(account["password"]),
                    full_name=account["full_name"],
                    membership_tier=account["membership_tier"],
                )
                session.add(user)
                print(f"[SEED] Created account: {account['email']}")
            else:
                print(f"[SEED] Account already exists: {account['email']}")

        session.commit()


def get_session():
    with Session(engine) as session:
        yield session
