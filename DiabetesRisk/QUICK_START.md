# Quick Start Guide - Diabetes Risk Assessment

## 🎯 Prerequisites

- Node.js 16+ installed
- Supabase account (free tier is fine)
- Basic knowledge of React

## ⚡ 5-Minute Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Supabase

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed instructions.

Quick version:

1. Create project at supabase.com
2. Copy URL and anon key
3. Create `.env`:

```env
REACT_APP_SUPABASE_URL=your_url_here
REACT_APP_SUPABASE_ANON_KEY=your_key_here
```

4. Run `database/schema.sql` in Supabase SQL Editor

### 3. Start Development Server

```bash
npm run dev
```

App opens at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── App.js                  # Main app with routes
├── i18n.js                 # i18n configuration
├── index.js                # Entry point
├── index.css               # Global styles
├── components/
│   └── layout/
│       ├── Navbar.js       # Navigation bar
│       └── Footer.js       # Footer (create this)
├── pages/
│   ├── HomePage.js         # Landing page
│   ├── auth/
│   │   ├── LoginPage.js    # Login
│   │   └── RegisterPage.js # Registration
│   ├── user/
│   │   ├── DashboardPage.js    # User dashboard
│   │   ├── AssessmentPage.js   # Risk assessment form
│   │   ├── ResultPage.js       # Results display
│   │   ├── ChatbotPage.js      # AI chatbot
│   │   └── ProfilePage.js      # User profile
│   └── admin/
│       ├── AdminDashboard.js   # Admin overview
│       ├── PatientsPage.js     # Patient list
│       └── AnalyticsPage.js    # Analytics
├── store/
│   └── authStore.js        # Auth state (Zustand)
├── lib/
│   ├── supabase.js         # Supabase client
│   └── aiService.js        # AI prediction logic
└── locales/
    ├── en.json             # English translations
    └── ar.json             # Arabic translations
```

## 🔨 What's Included

### ✅ Already Implemented

1. **Project Setup**

   - Vite + React 18
   - Supabase integration
   - i18n (EN/AR with RTL)
   - Zustand state management
   - React Router v6

2. **Database Schema**

   - Complete PostgreSQL schema
   - Row Level Security policies
   - Sample data seeds

3. **Core Files**

   - App.js with routing
   - Navbar with language toggle
   - Auth store with Supabase
   - Supabase client configuration
   - i18n setup with translations

4. **Styling**
   - Professional medical theme
   - Responsive design
   - RTL support for Arabic
   - Custom CSS variables

### 🔧 What You Need to Create

Create these page components in `src/pages/`:

#### 1. HomePage.js

```javascript
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const HomePage = () => {
  const { t } = useTranslation();

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <section style={{ textAlign: "center", marginBottom: "60px" }}>
        <h1
          style={{
            fontSize: "48px",
            color: "var(--primary-color)",
            marginBottom: "20px",
          }}
        >
          {t("home.hero.title")}
        </h1>
        <p
          style={{
            fontSize: "20px",
            color: "var(--text-secondary)",
            marginBottom: "30px",
          }}
        >
          {t("home.hero.subtitle")}
        </p>
        <Link
          to="/assessment"
          className="btn btn-primary"
          style={{ fontSize: "18px", padding: "16px 32px" }}
        >
          {t("home.hero.cta")}
        </Link>
      </section>

      <section className="grid grid-2" style={{ marginTop: "60px" }}>
        <div className="card">
          <h3>{t("home.features.aiPrediction")}</h3>
          <p>{t("home.features.aiPredictionDesc")}</p>
        </div>
        <div className="card">
          <h3>{t("home.features.chatbot")}</h3>
          <p>{t("home.features.chatbotDesc")}</p>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
```

#### 2. auth/LoginPage.js

```javascript
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../../store/authStore";

const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "400px", marginTop: "60px" }}>
      <div className="card">
        <h2 style={{ textAlign: "center", marginBottom: "30px" }}>
          {t("common.login")}
        </h2>

        {error && (
          <div
            style={{
              padding: "12px",
              background: "#fee",
              color: "#c00",
              borderRadius: "8px",
              marginBottom: "20px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>{t("common.email")}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>{t("common.password")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={loading}
          >
            {loading ? t("common.loading") : t("common.login")}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "20px" }}>
          {t("auth.noAccount")}{" "}
          <Link to="/register">{t("common.register")}</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
```

#### 3. auth/RegisterPage.js

Similar to LoginPage but with name field and calls `register()`.

#### 4. user/DashboardPage.js

```javascript
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "../../lib/supabase";
import { useAuthStore } from "../../store/authStore";

const DashboardPage = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    const { data, error } = await supabase
      .from("assessments")
      .select(
        `
        id,
        created_at,
        results (
          risk_category,
          risk_score
        )
      `
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);

    if (!error) setAssessments(data || []);
    setLoading(false);
  };

  if (loading)
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );

  return (
    <div className="container" style={{ paddingTop: "40px" }}>
      <h1>{t("dashboard.title")}</h1>

      <div className="grid grid-3" style={{ marginTop: "30px" }}>
        <div className="card">
          <h3>{t("dashboard.totalAssessments")}</h3>
          <p
            style={{
              fontSize: "36px",
              fontWeight: "bold",
              color: "var(--primary-color)",
            }}
          >
            {assessments.length}
          </p>
        </div>
      </div>

      <div style={{ marginTop: "40px" }}>
        <h2>{t("assessment.history")}</h2>
        {assessments.map((a) => (
          <div key={a.id} className="card" style={{ marginTop: "16px" }}>
            <p>Date: {new Date(a.created_at).toLocaleDateString()}</p>
            {a.results?.[0] && (
              <p>
                Risk: {a.results[0].risk_category} ({a.results[0].risk_score})
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
```

#### 5. user/AssessmentPage.js

Create risk assessment form with all fields from schema.

#### 6. user/ChatbotPage.js

Simple chat interface with message history.

#### 7. Footer.js

```javascript
const Footer = () => (
  <footer
    style={{
      background: "#f8f9fa",
      padding: "20px",
      textAlign: "center",
      marginTop: "60px",
    }}
  >
    <p>© 2025 Diabetes Risk Assessment - </p>
  </footer>
);

export default Footer;
```

## 🎨 Customization

### Change Colors

Edit `src/index.css`:

```css
:root {
  --primary-color: #0066cc;
  --secondary-color: #22b573;
}
```

### Add New Page

1. Create component in `src/pages/`
2. Add route in `src/App.js`
3. Add navigation link in `Navbar.js`

## 🚀 Deployment

### Vercel

```bash
npm i -g vercel
vercel
```

### Netlify

Drag `dist` folder after running `npm run build`

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [React Router](https://reactrouter.com)
- [i18next](https://www.i18next.com)
- [Chart.js](https://www.chartjs.org)

## 🆘 Common Issues

**Q: "Invalid API key" error**
A: Check `.env` file has correct Supabase URL and key

**Q: Arabic text not showing**
A: Make sure fonts are loading in `public/index.html`

**Q: Can't login**
A: Check RLS policies are created in Supabase

**Q: Database error**
A: Run complete `schema.sql` in Supabase SQL Editor

---

**Ready to code!** 🎉

Start with creating the missing page components listed above.
