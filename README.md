# ChatGPT Wrapper

A microSaaS application that provides a clean chat interface for OpenAI's ChatGPT API with user authentication and conversation history.

## Features

- User registration and authentication (JWT)
- Real-time chat with ChatGPT
- Conversation history and management
- Clean, responsive UI
- Docker-based deployment

## Quick Start

### Prerequisites

- Docker and Docker Compose
- OpenAI API key

### Development Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd chatgpt-wrapper
```

2. Create environment file:
```bash
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
```

3. Start the development environment:
```bash
docker-compose -f docker-compose.dev.yml up
```

4. In a separate terminal, start the frontend:
```bash
cd frontend
npm install
npm run dev
```

5. Access the application:
   - Frontend: http://localhost:3000 (or http://localhost:5173)
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Production Deployment

1. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with production values
```

2. Build and run:
```bash
docker-compose up -d --build
```

3. Access at http://localhost

## Project Structure

```
chatgpt-wrapper/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # Route handlers
│   │   ├── services/        # Business logic
│   │   ├── models/          # Database models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── core/            # Config, security, database
│   │   └── main.py          # FastAPI app
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/             # API client
│   │   ├── components/      # React components
│   │   ├── pages/           # Route pages
│   │   ├── context/         # React context
│   │   ├── hooks/           # Custom hooks
│   │   └── types/           # TypeScript types
│   ├── package.json
│   └── Dockerfile
├── nginx/                   # Nginx config
├── docker-compose.yml       # Production
├── docker-compose.dev.yml   # Development
└── README.md
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | Required |
| `SECRET_KEY` | JWT signing key | Change in production |
| `OPENAI_MODEL` | OpenAI model to use | gpt-3.5-turbo |

## API Documentation

Once running, visit `/docs` for the interactive Swagger documentation.

## License

MIT
