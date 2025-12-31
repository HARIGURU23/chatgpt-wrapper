# ChatGPT Wrapper - Architecture & Planning

## Overview

A microSaaS application that wraps OpenAI's ChatGPT API, providing a clean chat interface with user authentication and conversation history.

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Nginx     │────▶│  Frontend   │     │  PostgreSQL │
│  (Reverse   │     │  (React)    │     │  (Database) │
│   Proxy)    │     └─────────────┘     └─────────────┘
│             │            │                   ▲
│             │            ▼                   │
│             │────▶┌─────────────┐            │
│             │     │  Backend    │────────────┘
└─────────────┘     │  (FastAPI)  │
                    └─────────────┘
                          │
                          ▼
                    ┌─────────────┐
                    │  OpenAI API │
                    └─────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, TailwindCSS, React Query |
| Backend | FastAPI, SQLModel, PostgreSQL |
| Auth | JWT (python-jose), bcrypt |
| AI | OpenAI Python SDK |
| Infra | Docker, Docker Compose, Nginx |

## Database Schema

### Users Table
- id (PK)
- email (unique, indexed)
- hashed_password
- full_name
- is_active
- created_at
- updated_at

### Conversations Table
- id (PK)
- title
- messages (JSON array)
- user_id (FK -> users.id)
- created_at
- updated_at

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Create new account
- `POST /api/v1/auth/login` - Login and get JWT token

### Users
- `GET /api/v1/users/me` - Get current user profile
- `PUT /api/v1/users/me` - Update current user
- `DELETE /api/v1/users/me` - Delete account

### Chat
- `POST /api/v1/chat/` - Send message and get AI response
- `GET /api/v1/chat/conversations` - List user's conversations
- `POST /api/v1/chat/conversations` - Create new conversation
- `GET /api/v1/chat/conversations/{id}` - Get conversation with messages
- `DELETE /api/v1/chat/conversations/{id}` - Delete conversation

## Security Considerations

- JWT tokens stored in localStorage
- Passwords hashed with bcrypt
- CORS configured for specific origins
- All chat endpoints require authentication
- User data isolation (users can only access their own data)
