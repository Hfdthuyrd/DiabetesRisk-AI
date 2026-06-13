# Diabetes Risk Assessment - Implementation Guide

## 📋 Project Overview

Full-stack diabetes risk assessment platform built with:

- **Frontend**: React.js + JavaScript
- **Backend**: Supabase (PostgreSQL + Authentication + Storage)
- **AI**: Mock prediction service (can be replaced with actual ML model)
- **Languages**: English & Arabic (RTL support)

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Copy your project URL and anon key
3. Create `.env` file:

```env
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_OPENAI_API_KEY=your_openai_key (optional)
```

### 3. Setup Database

Run the SQL schema from `database/schema.sql` in your Supabase SQL Editor:

```sql
-- Run the entire schema.sql file in Supabase SQL Editor
```

### 4. Enable Authentication

In Supabase Dashboard:

- Go to Authentication → Settings
- Enable Email provider
- (Optional) Enable Google OAuth

### 5. Setup Row Level Security (RLS)

Run these RLS policies in Supabase SQL Editor:

```sql
-- Users table policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- Assessments table policies
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own assessments"
  ON assessments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments"
  ON assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Results table policies
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own results"
  ON results FOR SELECT
  USING (auth.uid() = user_id);

-- Articles are public for reading
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published articles"
  ON articles FOR SELECT
  USING (published = true);

-- Chat history policies
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own chat history"
  ON chat_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat history"
  ON chat_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admin/Doctor policies
CREATE POLICY "Admins can view all"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role IN ('admin', 'doctor')
    )
  );
```

### 6. Start Development Server

```bash
npm start
```

App will open at [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
DiabetesRisk/
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── locales/
│       ├── en.json          # English translations
│       └── ar.json          # Arabic translations
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   └── *.css
│   │   ├── ui/              # Reusable UI components
│   │   ├── forms/           # Form components
│   │   └── charts/          # Chart components
│   ├── pages/
│   │   ├── HomePage.js
│   │   ├── auth/
│   │   │   ├── LoginPage.js
│   │   │   └── RegisterPage.js
│   │   ├── user/
│   │   │   ├── DashboardPage.js
│   │   │   ├── AssessmentPage.js
│   │   │   ├── ResultPage.js
│   │   │   ├── ChatbotPage.js
│   │   │   └── ProfilePage.js
│   │   └── admin/
│   │       ├── AdminDashboard.js
│   │       ├── PatientsPage.js
│   │       ├── PatientDetailsPage.js
│   │       ├── AnalyticsPage.js
│   │       └── ArticlesPage.js
│   ├── store/
│   │   └── authStore.js     # Zustand auth state
│   ├── lib/
│   │   ├── supabase.js      # Supabase client
│   │   └── aiService.js     # AI prediction service
│   ├── locales/
│   │   ├── en.json
│   │   └── ar.json
│   ├── App.js
│   ├── index.js
│   ├── index.css
│   └── i18n.js
├── database/
│   ├── schema.sql           # PostgreSQL schema
│   └── seeds/
│       └── sample_data.sql  # Test data
├── package.json
├── .env.example
└── README.md
```

---

## 🗄️ Database Schema

### Core Tables

1. **users** - User accounts and profiles
2. **assessments** - Risk assessment submissions
3. **results** - AI prediction results
4. **articles** - Health articles (bilingual)
5. **notifications** - User notifications
6. **chat_history** - Chatbot conversations
7. **doctor_notes** - Doctor notes for patients

See `database/schema.sql` for complete schema.

---

## 🔐 Authentication Flow

### Registration

```javascript
import { useAuthStore } from "./store/authStore";

const { register } = useAuthStore();

await register(email, password, fullName);
```

### Login

```javascript
const { login } = useAuthStore();

await login(email, password);
```

### Logout

```javascript
const { logout } = useAuthStore();

await logout();
```

---

## 📊 Risk Assessment Flow

### 1. User submits assessment form

```javascript
import { supabase } from "./lib/supabase";

const submitAssessment = async (formData) => {
  // Insert assessment
  const { data: assessment, error } = await supabase
    .from("assessments")
    .insert([
      {
        user_id: user.id,
        ...formData,
      },
    ])
    .select()
    .single();

  // Calculate risk with AI service
  const prediction = await predictRisk(formData);

  // Save result
  const { data: result } = await supabase
    .from("results")
    .insert([
      {
        assessment_id: assessment.id,
        user_id: user.id,
        ...prediction,
      },
    ])
    .select()
    .single();

  return result;
};
```

### 2. AI Risk Prediction

Create `src/lib/aiService.js`:

```javascript
export const predictRisk = async (assessmentData) => {
  // Mock implementation - replace with actual AI API
  let riskScore = 0;

  // Calculate based on risk factors
  if (assessmentData.age > 45) riskScore += 3;
  if (assessmentData.bmi >= 30) riskScore += 4;
  if (assessmentData.family_history_diabetes) riskScore += 4;
  // ... more logic

  const riskCategory =
    riskScore < 5
      ? "Low Risk"
      : riskScore < 10
      ? "Medium Risk"
      : riskScore < 15
      ? "High Risk"
      : "Very High Risk";

  return {
    risk_score: riskScore,
    risk_category: riskCategory,
    risk_percentage: Math.min(riskScore * 5, 99),
    recommendations: generateRecommendations(assessmentData),
    top_risk_factors: identifyRiskFactors(assessmentData),
  };
};
```

### 3. Display Results

```javascript
const ResultPage = () => {
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchResult();
  }, []);

  const downloadPDF = () => {
    // Use jsPDF to generate PDF report
  };

  return (
    <div>
      <h1>{result.risk_category}</h1>
      <p>Risk Score: {result.risk_score}</p>
      <button onClick={downloadPDF}>Download PDF</button>
    </div>
  );
};
```

---

## 💬 AI Chatbot Integration

### Option 1: OpenAI

```javascript
import axios from "axios";

const sendChatMessage = async (message, context) => {
  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a diabetes prevention assistant...",
        },
        {
          role: "user",
          content: message,
        },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.REACT_APP_OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data.choices[0].message.content;
};
```

### Option 2: Mock Chatbot

```javascript
const getMockResponse = (message) => {
  const lower = message.toLowerCase();

  if (lower.includes("diet")) {
    return "A healthy diet includes vegetables, whole grains...";
  }
  // ... more patterns

  return "I can help with diabetes prevention questions...";
};
```

---

## 📈 Dashboard & Charts

Use Chart.js for data visualization:

```javascript
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, registerables } from "chart.js";

ChartJS.register(...registerables);

const DashboardPage = () => {
  const data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Risk Score Trend",
        data: [12, 10, 8, 9, 7, 6],
        borderColor: "#0066CC",
        backgroundColor: "rgba(0, 102, 204, 0.1)",
      },
    ],
  };

  return <Line data={data} />;
};
```

---

## 🌍 Multi-Language Support

### Change Language

```javascript
import { useTranslation } from "react-i18next";

const { t, i18n } = useTranslation();

const toggleLanguage = () => {
  const newLang = i18n.language === "en" ? "ar" : "en";
  i18n.changeLanguage(newLang);
  localStorage.setItem("language", newLang);
};
```

### Use Translations

```javascript
<h1>{t('home.hero.title')}</h1>
<p>{t('home.hero.subtitle')}</p>
```

### RTL Support

Automatically set in App.js:

```javascript
useEffect(() => {
  document.body.dir = i18n.language === "ar" ? "rtl" : "ltr";
}, [i18n.language]);
```

---

## 📱 Responsive Design

All components use responsive CSS:

```css
@media (max-width: 768px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}
```

---

## 🔒 Security Best Practices

1. **Row Level Security (RLS)** enabled on all tables
2. **Auth required** for all user routes
3. **Role-based access** for admin routes
4. **Input validation** on forms
5. **SQL injection protection** via Supabase
6. **XSS protection** via React
7. **Environment variables** for sensitive data

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Netlify

```bash
# Build
npm run build

# Deploy build folder to Netlify
```

### Firebase Hosting

```bash
# Install Firebase CLI
npm i -g firebase-tools

# Initialize
firebase init

# Deploy
firebase deploy
```

---

## 📝 Sample Data

Run `database/seeds/sample_data.sql` in Supabase to create:

- Sample admin and user accounts
- Test assessments and results
- Sample articles

**Default Accounts:**

- Admin: `admin@diabetes.com` / password
- User: `user1@example.com` / password

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration
- [ ] User login
- [ ] Submit assessment
- [ ] View results
- [ ] Download PDF report
- [ ] Chat with AI assistant
- [ ] View dashboard
- [ ] Language switching
- [ ] Mobile responsiveness
- [ ] Admin dashboard access
- [ ] Patient management

---

## 🔧 Customization

### Change Colors

Edit `src/index.css`:

```css
:root {
  --primary-color: #0066cc; /* Change this */
  --secondary-color: #22b573; /* Change this */
}
```

### Add New Pages

1. Create component in `src/pages/`
2. Add route in `src/App.js`
3. Add navigation link in `Navbar.js`

### Integrate Real AI Model

Replace mock service in `src/lib/aiService.js` with actual API calls to your ML model.

---

## 📞 Support

For issues or questions:

- Check documentation
- Review Supabase logs
- Check browser console for errors

---

## 📄 License

MIT License -

---

## ✅ Next Steps

1. ✅ Setup Supabase project
2. ✅ Run database schema
3. ✅ Configure environment variables
4. ✅ Install dependencies
5. ✅ Start development server
6. 🔄 Create remaining page components
7. 🔄 Integrate AI model (if available)
8. 🔄 Deploy to production

---

**Happy Coding! 🚀**
