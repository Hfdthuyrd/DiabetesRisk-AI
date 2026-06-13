-- Diabetes Risk Assessment Platform Database Schema
-- PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User roles enum
CREATE TYPE user_role AS ENUM ('user', 'doctor', 'admin');

-- Risk categories enum
CREATE TYPE risk_category AS ENUM ('Low Risk', 'Medium Risk', 'High Risk', 'Very High Risk');

-- Gender enum
CREATE TYPE gender_type AS ENUM ('Male', 'Female');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role user_role DEFAULT 'user',
    google_id VARCHAR(255),
    profile_image_url TEXT,
    language_preference VARCHAR(2) DEFAULT 'en',
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Assessments table
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Demographic data
    age INTEGER NOT NULL CHECK (age > 0 AND age < 120),
    gender gender_type NOT NULL,

    -- Physical measurements
    height DECIMAL(5,2) CHECK (height > 0),
    weight DECIMAL(5,2) CHECK (weight > 0),
    bmi DECIMAL(5,2) CHECK (bmi > 0),
    waist_circumference DECIMAL(5,2) CHECK (waist_circumference > 0),

    -- Lifestyle factors
    physical_activity VARCHAR(50),
    physical_activity_hours INTEGER,
    sleep_hours INTEGER CHECK (sleep_hours >= 0 AND sleep_hours <= 24),
    sleep_quality VARCHAR(50),

    -- Dietary habits
    vegetable_intake VARCHAR(50),
    fruit_intake VARCHAR(50),
    junk_food_frequency VARCHAR(50),
    sugary_drinks VARCHAR(50),

    -- Stress factors
    stress_level VARCHAR(50),
    study_stress BOOLEAN,
    work_stress BOOLEAN,
    financial_stress BOOLEAN,
    social_stress BOOLEAN,

    -- Social and habits
    social_activity VARCHAR(50),
    smoking VARCHAR(50),
    alcohol VARCHAR(50),

    -- Medical history
    family_history_diabetes BOOLEAN,
    family_history_heart_disease BOOLEAN,
    previous_gestational_diabetes BOOLEAN,
    pcos BOOLEAN,

    -- Lab results
    fasting_glucose DECIMAL(6,2),
    glucose_2h_post DECIMAL(6,2),
    hba1c DECIMAL(5,2),
    total_cholesterol DECIMAL(6,2),
    ldl_cholesterol DECIMAL(6,2),
    hdl_cholesterol DECIMAL(6,2),
    triglycerides DECIMAL(6,2),
    blood_pressure_systolic INTEGER,
    blood_pressure_diastolic INTEGER,
    homa_ir DECIMAL(6,2),

    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Results table
CREATE TABLE results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Risk assessment
    risk_score DECIMAL(5,2) NOT NULL,
    risk_category risk_category NOT NULL,
    risk_percentage DECIMAL(5,2),

    -- Recommendations (stored as JSONB)
    recommendations JSONB,

    -- Contributing factors
    top_risk_factors JSONB,

    -- Report metadata
    report_generated BOOLEAN DEFAULT false,
    report_url TEXT,
    pdf_path TEXT,

    -- Follow-up
    next_checkup_date DATE,
    doctor_assigned UUID REFERENCES users(id),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Articles table
CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en VARCHAR(500) NOT NULL,
    title_ar VARCHAR(500) NOT NULL,
    content_en TEXT NOT NULL,
    content_ar TEXT NOT NULL,
    excerpt_en TEXT,
    excerpt_ar TEXT,
    image_url TEXT,
    author_id UUID REFERENCES users(id),
    category VARCHAR(100),
    tags TEXT[],
    published BOOLEAN DEFAULT false,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title_en VARCHAR(255),
    title_ar VARCHAR(255),
    message_en TEXT,
    message_ar TEXT,
    type VARCHAR(50),
    read BOOLEAN DEFAULT false,
    action_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chat history table
CREATE TABLE chat_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    context JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctor notes table
CREATE TABLE doctor_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES users(id) ON DELETE CASCADE,
    result_id UUID REFERENCES results(id),
    notes TEXT NOT NULL,
    follow_up_required BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_assessments_created_at ON assessments(created_at DESC);
CREATE INDEX idx_results_user_id ON results(user_id);
CREATE INDEX idx_results_risk_category ON results(risk_category);
CREATE INDEX idx_results_created_at ON results(created_at DESC);
CREATE INDEX idx_articles_published ON articles(published);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX idx_doctor_notes_patient_id ON doctor_notes(patient_id);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON articles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_doctor_notes_updated_at BEFORE UPDATE ON doctor_notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Views for analytics

-- User statistics view
CREATE VIEW user_statistics AS
SELECT
    DATE_TRUNC('month', created_at) as month,
    role,
    COUNT(*) as user_count
FROM users
WHERE is_active = true
GROUP BY DATE_TRUNC('month', created_at), role
ORDER BY month DESC;

-- Risk distribution view
CREATE VIEW risk_distribution AS
SELECT
    risk_category,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as percentage
FROM results
GROUP BY risk_category;

-- Recent assessments view
CREATE VIEW recent_assessments AS
SELECT
    a.id,
    a.user_id,
    u.full_name,
    u.email,
    a.created_at,
    r.risk_category,
    r.risk_score
FROM assessments a
JOIN users u ON a.user_id = u.id
LEFT JOIN results r ON r.assessment_id = a.id
ORDER BY a.created_at DESC;
