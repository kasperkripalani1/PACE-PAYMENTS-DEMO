# PACE - Debt Collection Management Platform

A secure, AI-powered platform for Inkasso (debt collection) companies to manage debts, analyze customer data, and automate personalized outreach.

## Features

- **Debtor Management** - Track and manage debtor profiles with full contact information
- **Debt Tracking** - Monitor outstanding debts, payment history, and case status
- **AI-Powered Analysis** - Analyze debtor profiles for risk scoring and payment likelihood
- **Smart Outreach** - AI-generated personalized messages via email, SMS, and letters
- **Payment Plans** - Create and track flexible payment arrangements
- **Communication History** - Full audit trail of all debtor communications

## Tech Stack

### Backend (Rust)
- **Axum** - Modern async web framework
- **SQLx** - Type-safe SQL with PostgreSQL
- **JWT** - Secure authentication
- **Argon2** - Password hashing
- **OpenAI/Anthropic** - AI integrations

### Frontend (React)
- **Vite** - Fast build tooling
- **TypeScript** - Type safety
- **React Query** - Data fetching
- **Zustand** - State management
- **React Router** - Navigation

## Getting Started

### Prerequisites

- Rust (latest stable)
- Node.js 20+
- PostgreSQL 15+

### Backend Setup

```bash
cd backend

# Copy environment file
cp .env.example .env

# Edit .env with your database and API credentials
# nano .env

# Run database migrations
sqlx database create
sqlx migrate run

# Start the server
cargo run
```

The backend will start on `http://localhost:3000`.

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:5173`.

## Environment Variables

### Backend (.env)

```env
HOST=127.0.0.1
PORT=3000
DATABASE_URL=postgres://user:password@localhost:5432/inkasso
JWT_SECRET=your-super-secret-key
AI_PROVIDER=openai
AI_API_KEY=your-ai-api-key
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/v1/auth/login` | User login |
| POST | `/api/v1/auth/register` | User registration |
| GET | `/api/v1/debtors` | List debtors |
| POST | `/api/v1/debtors` | Create debtor |
| GET | `/api/v1/debtors/:id` | Get debtor |
| PUT | `/api/v1/debtors/:id` | Update debtor |
| DELETE | `/api/v1/debtors/:id` | Delete debtor |
| GET | `/api/v1/debts` | List debts |
| POST | `/api/v1/debts` | Create debt |
| GET | `/api/v1/payment-plans` | List payment plans |
| POST | `/api/v1/payment-plans` | Create payment plan |
| POST | `/api/v1/ai/analyze/:debtor_id` | AI debtor analysis |
| POST | `/api/v1/ai/generate-outreach/:debtor_id` | Generate AI message |
| POST | `/api/v1/ai/send-message/:debtor_id` | Send AI message |
| GET | `/api/v1/communications` | List communications |

## Security Features

- **Encryption at Rest** - PostgreSQL encrypted tablespaces
- **Encryption in Transit** - TLS 1.3
- **Password Security** - Argon2id hashing
- **JWT Authentication** - Short-lived access tokens + refresh tokens
- **Rate Limiting** - Per-user and per-IP limits
- **Audit Logging** - Full data access logging

## License

MIT
