# System Architecture

## Overview

The Diabetes Risk Assessment Platform is a full-stack web application built with a modern microservices-inspired architecture.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Next.js Frontend (React + Tailwind CSS)                  │   │
│  │  - Multi-language (AR/EN) with RTL/LTR support           │   │
│  │  - Responsive UI Components                               │   │
│  │  - Client-side routing and state management              │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTPS
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY / CDN                           │
│                    (Vercel / Cloudflare)                         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND API LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Express.js REST API                                      │   │
│  │  ├── Authentication & Authorization Middleware           │   │
│  │  ├── Request Validation & Rate Limiting                  │   │
│  │  ├── Business Logic Controllers                          │   │
│  │  └── Response Formatting & Error Handling                │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
              ↓                    ↓                    ↓
    ┌─────────────┐      ┌─────────────┐      ┌─────────────┐
    │  Database   │      │  AI Model   │      │  External   │
    │  Service    │      │  Service    │      │  Services   │
    └─────────────┘      └─────────────┘      └─────────────┘
          ↓                      ↓                    ↓
┌──────────────────┐   ┌──────────────────┐   ┌─────────────┐
│   PostgreSQL     │   │  Python Flask    │   │  Firebase   │
│   / MongoDB      │   │  ML Predictor    │   │  Auth       │
│                  │   │  - Risk Model    │   │             │
│  - Users         │   │  - Chatbot NLP   │   │  OpenAI API │
│  - Assessments   │   └──────────────────┘   │  (Chatbot)  │
│  - Results       │                           │             │
│  - Articles      │                           │  Email      │
└──────────────────┘                           │  Service    │
                                               └─────────────┘
```

## Components

### 1. Frontend (Next.js)

**Responsibilities:**
- Server-side rendering (SSR) and static generation (SSG)
- Client-side routing with App Router
- Multi-language support (i18n) with RTL/LTR
- State management (Context API + Zustand)
- Form handling and validation
- Data visualization (Chart.js)
- PDF download triggering

**Key Features:**
- Responsive design with Tailwind CSS
- Role-based UI rendering
- Real-time form validation
- Protected routes with auth guards
- SEO optimization

### 2. Backend API (Node.js + Express)

**Responsibilities:**
- RESTful API endpoints
- Authentication & authorization (JWT + Firebase Auth)
- Database operations (CRUD)
- Business logic execution
- File upload handling
- PDF report generation
- Email notifications

**API Structure:**
```
/api/v1
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   └── POST /refresh-token
├── /users
│   ├── GET /me
│   ├── PUT /profile
│   └── GET /dashboard
├── /assessment
│   ├── POST /submit
│   ├── GET /history
│   └── GET /:id
├── /predict
│   └── POST /
├── /reports
│   ├── GET /:id/pdf
│   └── GET /history
├── /chatbot
│   └── POST /message
└── /admin
    ├── GET /users
    ├── GET /analytics
    ├── POST /articles
    └── POST /data-upload
```

### 3. AI Model Service (Python Flask)

**Responsibilities:**
- Machine learning inference
- Risk score calculation
- Feature preprocessing
- Model versioning
- Performance monitoring

**Endpoints:**
```
POST /predict
POST /chatbot/query
GET /model/info
POST /model/retrain (admin only)
```

### 4. Database Layer

**PostgreSQL Schema:**

```sql
-- Users table
users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE,
  password_hash VARCHAR,
  full_name VARCHAR,
  role ENUM('user', 'doctor', 'admin'),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

-- Assessments table
assessments (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  age INTEGER,
  gender VARCHAR,
  bmi DECIMAL,
  waist DECIMAL,
  physical_activity VARCHAR,
  sleep_hours INTEGER,
  stress_level VARCHAR,
  smoking VARCHAR,
  family_history BOOLEAN,
  glucose DECIMAL,
  ldl DECIMAL,
  hdl DECIMAL,
  triglycerides DECIMAL,
  blood_pressure_sys INTEGER,
  blood_pressure_dia INTEGER,
  homa_ir DECIMAL,
  created_at TIMESTAMP
)

-- Results table
results (
  id UUID PRIMARY KEY,
  assessment_id UUID REFERENCES assessments(id),
  user_id UUID REFERENCES users(id),
  risk_score DECIMAL,
  risk_category VARCHAR,
  recommendations TEXT[],
  created_at TIMESTAMP
)

-- Articles table
articles (
  id UUID PRIMARY KEY,
  title_en VARCHAR,
  title_ar VARCHAR,
  content_en TEXT,
  content_ar TEXT,
  author_id UUID REFERENCES users(id),
  published_at TIMESTAMP
)
```

### 5. Authentication Flow

```
1. User submits credentials
2. Backend validates against database
3. JWT token generated and returned
4. Frontend stores token in localStorage/cookies
5. Token sent with each API request in Authorization header
6. Middleware validates token and extracts user info
7. Role-based access control applied
```

### 6. Risk Assessment Flow

```
1. User fills assessment form
2. Frontend validates input
3. POST /api/assessment/submit
4. Backend saves to database
5. Backend calls Python ML service
6. ML model returns risk score & category
7. Backend saves result
8. Backend generates recommendations
9. Result returned to frontend
10. Frontend displays result + offers PDF download
```

### 7. Chatbot Integration

```
1. User sends message via chat interface
2. POST /api/chatbot/message
3. Backend retrieves user context (past assessments)
4. Backend calls OpenAI/Claude API with context
5. AI generates response
6. Response returned and displayed
```

## Security Measures

1. **Authentication**: JWT tokens with expiration
2. **Authorization**: Role-based access control (RBAC)
3. **Input Validation**: Zod schemas on frontend + backend
4. **SQL Injection Prevention**: Parameterized queries
5. **XSS Prevention**: Input sanitization
6. **CORS**: Configured for allowed origins
7. **Rate Limiting**: API request throttling
8. **HTTPS**: Enforced in production
9. **Environment Variables**: Sensitive data in .env

## Deployment Architecture

### Frontend (Vercel)
- Auto-deploy from Git
- Edge network CDN
- Environment variables configured

### Backend (Render / Railway)
- Docker containerization
- Auto-scaling
- Health checks

### Database (Supabase / MongoDB Atlas)
- Managed PostgreSQL/MongoDB
- Automatic backups
- Connection pooling

### AI Model (Render / Railway)
- Separate Python service
- Model versioning
- Auto-scaling based on load
