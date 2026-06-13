# Project Structure

```
DiabetesRisk/
├── frontend/                    # Next.js frontend application
│   ├── public/                 # Static assets
│   │   ├── images/
│   │   └── locales/           # i18n translation files
│   │       ├── ar.json
│   │       └── en.json
│   ├── src/
│   │   ├── app/               # Next.js 14 App Router
│   │   │   ├── (auth)/       # Auth routes group
│   │   │   │   ├── login/
│   │   │   │   └── register/
│   │   │   ├── (user)/       # User routes group
│   │   │   │   ├── dashboard/
│   │   │   │   ├── assessment/
│   │   │   │   ├── result/
│   │   │   │   └── chatbot/
│   │   │   ├── (admin)/      # Admin routes group
│   │   │   │   ├── admin/
│   │   │   │   ├── patients/
│   │   │   │   └── analytics/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx      # Home page
│   │   ├── components/        # React components
│   │   │   ├── ui/           # UI components
│   │   │   ├── forms/        # Form components
│   │   │   ├── charts/       # Chart components
│   │   │   ├── layout/       # Layout components
│   │   │   └── shared/       # Shared components
│   │   ├── lib/              # Utilities and helpers
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   └── i18n.ts
│   │   ├── hooks/            # Custom React hooks
│   │   ├── contexts/         # React contexts
│   │   ├── styles/           # Global styles
│   │   └── types/            # TypeScript types
│   ├── package.json
│   ├── next.config.js
│   ├── tsconfig.json
│   └── tailwind.config.js
│
├── backend/                    # Node.js/Express backend
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   │   ├── database.js
│   │   │   ├── firebase.js
│   │   │   └── env.js
│   │   ├── controllers/      # Route controllers
│   │   │   ├── authController.js
│   │   │   ├── assessmentController.js
│   │   │   ├── userController.js
│   │   │   ├── adminController.js
│   │   │   └── chatbotController.js
│   │   ├── models/           # Database models
│   │   │   ├── User.js
│   │   │   ├── Assessment.js
│   │   │   ├── Result.js
│   │   │   └── Article.js
│   │   ├── routes/           # API routes
│   │   │   ├── auth.js
│   │   │   ├── assessment.js
│   │   │   ├── user.js
│   │   │   ├── admin.js
│   │   │   └── chatbot.js
│   │   ├── middleware/       # Express middleware
│   │   │   ├── auth.js
│   │   │   ├── roleCheck.js
│   │   │   └── errorHandler.js
│   │   ├── services/         # Business logic
│   │   │   ├── aiService.js
│   │   │   ├── pdfService.js
│   │   │   ├── chatbotService.js
│   │   │   └── emailService.js
│   │   ├── utils/            # Utility functions
│   │   │   ├── validators.js
│   │   │   └── helpers.js
│   │   └── server.js         # Entry point
│   ├── uploads/              # File uploads
│   ├── package.json
│   └── .env.example
│
├── ai-model/                   # Python ML model service
│   ├── model/
│   │   ├── diabetes_model.pkl
│   │   └── scaler.pkl
│   ├── app.py                # Flask API
│   ├── train.py              # Model training script
│   ├── requirements.txt
│   └── Dockerfile
│
├── database/                   # Database schemas
│   ├── schema.sql            # PostgreSQL schema
│   ├── migrations/
│   └── seeds/                # Sample data
│
├── docs/                      # Documentation
│   ├── API.md               # API documentation
│   ├── ARCHITECTURE.md      # System architecture
│   ├── DEPLOYMENT.md        # Deployment guide
│   └── DATABASE_ERD.md      # Database ERD
│
├── package.json              # Root package.json
├── .gitignore
└── README.md
```

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **Charts**: Chart.js + react-chartjs-2
- **i18n**: next-i18next
- **Forms**: React Hook Form + Zod
- **State Management**: React Context + Zustand
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL / MongoDB
- **Authentication**: Firebase Auth / JWT
- **File Storage**: Firebase Storage
- **PDF Generation**: PDFKit / Puppeteer
- **Email**: Nodemailer

### AI/ML
- **Model**: Python + Scikit-learn
- **API**: Flask
- **Chatbot**: OpenAI API / Claude API
- **RAG**: LangChain (optional)

### DevOps
- **Hosting**: Vercel (Frontend) + Render (Backend)
- **Database**: Supabase / MongoDB Atlas
- **CI/CD**: GitHub Actions
