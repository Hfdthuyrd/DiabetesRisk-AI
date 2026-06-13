-- Sample data for testing

-- Insert sample users
INSERT INTO users (email, password_hash, full_name, role, email_verified) VALUES
('admin@diabetes.com', '$2b$10$YourHashedPasswordHere', 'System Administrator', 'admin', true),
('doctor@diabetes.com', '$2b$10$YourHashedPasswordHere', 'Dr. Ahmed Hassan', 'doctor', true),
('user1@example.com', '$2b$10$YourHashedPasswordHere', 'محمد أحمد', 'user', true),
('user2@example.com', '$2b$10$YourHashedPasswordHere', 'Sarah Johnson', 'user', true),
('user3@example.com', '$2b$10$YourHashedPasswordHere', 'فاطمة علي', 'user', true);

-- Insert sample articles
INSERT INTO articles (title_en, title_ar, content_en, content_ar, author_id, category, published, published_at) VALUES
(
    'Understanding Type 2 Diabetes: Risk Factors and Prevention',
    'فهم مرض السكري من النوع الثاني: عوامل الخطر والوقاية',
    'Type 2 diabetes is a chronic condition that affects how your body metabolizes sugar (glucose). Understanding the risk factors is crucial for prevention...',
    'مرض السكري من النوع الثاني هو حالة مزمنة تؤثر على كيفية استقلاب الجسم للسكر (الجلوكوز). فهم عوامل الخطر أمر بالغ الأهمية للوقاية...',
    (SELECT id FROM users WHERE email = 'doctor@diabetes.com'),
    'Prevention',
    true,
    CURRENT_TIMESTAMP
),
(
    'The Role of Physical Activity in Diabetes Prevention',
    'دور النشاط البدني في الوقاية من مرض السكري',
    'Regular physical activity is one of the most effective ways to prevent Type 2 diabetes. Studies show that 150 minutes of moderate exercise per week can significantly reduce risk...',
    'النشاط البدني المنتظم هو أحد أكثر الطرق فعالية للوقاية من مرض السكري من النوع الثاني. تظهر الدراسات أن 150 دقيقة من التمارين المعتدلة أسبوعياً يمكن أن تقلل المخاطر بشكل كبير...',
    (SELECT id FROM users WHERE email = 'doctor@diabetes.com'),
    'Lifestyle',
    true,
    CURRENT_TIMESTAMP
),
(
    'Nutrition Tips for Diabetes Prevention',
    'نصائح غذائية للوقاية من مرض السكري',
    'A balanced diet rich in whole grains, vegetables, and lean proteins can help maintain healthy blood sugar levels...',
    'النظام الغذائي المتوازن الغني بالحبوب الكاملة والخضروات والبروتينات الخالية من الدهون يمكن أن يساعد في الحفاظ على مستويات السكر في الدم صحية...',
    (SELECT id FROM users WHERE email = 'doctor@diabetes.com'),
    'Nutrition',
    true,
    CURRENT_TIMESTAMP
);

-- Insert sample assessment for user1
INSERT INTO assessments (
    user_id, age, gender, height, weight, bmi, waist_circumference,
    physical_activity, physical_activity_hours, sleep_hours, sleep_quality,
    vegetable_intake, fruit_intake, junk_food_frequency, sugary_drinks,
    stress_level, study_stress, work_stress, financial_stress, social_stress,
    social_activity, smoking, alcohol,
    family_history_diabetes, family_history_heart_disease,
    fasting_glucose, total_cholesterol, ldl_cholesterol, hdl_cholesterol,
    triglycerides, blood_pressure_systolic, blood_pressure_diastolic
) VALUES (
    (SELECT id FROM users WHERE email = 'user1@example.com'),
    45, 'Male', 175, 85, 27.8, 95,
    'Light', 2, 6, 'Fair',
    'Sometimes', 'Sometimes', 'Often', 'Daily',
    'Moderate', true, true, false, false,
    'Sometimes', 'Former', 'Never',
    true, false,
    110, 210, 140, 38,
    180, 135, 85
);

-- Insert corresponding result
INSERT INTO results (
    assessment_id, user_id, risk_score, risk_category, risk_percentage,
    recommendations, top_risk_factors
) VALUES (
    (SELECT id FROM assessments WHERE user_id = (SELECT id FROM users WHERE email = 'user1@example.com') LIMIT 1),
    (SELECT id FROM users WHERE email = 'user1@example.com'),
    15.5, 'High Risk', 65.0,
    '[
        {"en": "Increase physical activity to at least 150 minutes per week", "ar": "زيادة النشاط البدني إلى 150 دقيقة على الأقل أسبوعياً"},
        {"en": "Reduce waist circumference through diet and exercise", "ar": "تقليل محيط الخصر من خلال النظام الغذائي والتمارين"},
        {"en": "Monitor blood glucose levels regularly", "ar": "مراقبة مستويات الجلوكوز في الدم بانتظام"},
        {"en": "Consult with a nutritionist for personalized meal planning", "ar": "استشارة أخصائي تغذية للحصول على خطة وجبات مخصصة"}
    ]',
    '[
        {"factor": "High BMI", "impact": "high"},
        {"factor": "Family History", "impact": "high"},
        {"factor": "Low Physical Activity", "impact": "medium"},
        {"factor": "Poor Sleep Quality", "impact": "medium"},
        {"factor": "Elevated Waist Circumference", "impact": "high"}
    ]'
);

-- Insert sample assessment for user2 (Low Risk)
INSERT INTO assessments (
    user_id, age, gender, height, weight, bmi, waist_circumference,
    physical_activity, physical_activity_hours, sleep_hours, sleep_quality,
    vegetable_intake, fruit_intake, junk_food_frequency, sugary_drinks,
    stress_level, smoking, alcohol,
    family_history_diabetes,
    fasting_glucose, total_cholesterol, ldl_cholesterol, hdl_cholesterol,
    triglycerides, blood_pressure_systolic, blood_pressure_diastolic
) VALUES (
    (SELECT id FROM users WHERE email = 'user2@example.com'),
    32, 'Female', 165, 60, 22.0, 70,
    'Active', 5, 8, 'Good',
    'Daily', 'Daily', 'Rarely', 'Never',
    'Low', 'Never', 'Occasionally',
    false,
    90, 180, 100, 55,
    120, 115, 75
);

INSERT INTO results (
    assessment_id, user_id, risk_score, risk_category, risk_percentage,
    recommendations, top_risk_factors
) VALUES (
    (SELECT id FROM assessments WHERE user_id = (SELECT id FROM users WHERE email = 'user2@example.com') LIMIT 1),
    (SELECT id FROM users WHERE email = 'user2@example.com'),
    3.5, 'Low Risk', 15.0,
    '[
        {"en": "Maintain current healthy lifestyle habits", "ar": "حافظ على عادات نمط الحياة الصحية الحالية"},
        {"en": "Continue regular physical activity", "ar": "استمر في النشاط البدني المنتظم"},
        {"en": "Annual health checkups recommended", "ar": "يوصى بإجراء فحوصات صحية سنوية"}
    ]',
    '[
        {"factor": "Healthy BMI", "impact": "low"},
        {"factor": "Good Physical Activity", "impact": "low"},
        {"factor": "No Family History", "impact": "low"}
    ]'
);

-- Insert sample notifications
INSERT INTO notifications (user_id, title_en, title_ar, message_en, message_ar, type) VALUES
(
    (SELECT id FROM users WHERE email = 'user1@example.com'),
    'Assessment Complete',
    'اكتمل التقييم',
    'Your diabetes risk assessment has been completed. View your results now.',
    'تم إكمال تقييم خطر الإصابة بالسكري. اعرض نتائجك الآن.',
    'assessment'
),
(
    (SELECT id FROM users WHERE email = 'user1@example.com'),
    'Health Reminder',
    'تذكير صحي',
    'Remember to take a 30-minute walk today for better health.',
    'تذكر أن تمشي لمدة 30 دقيقة اليوم من أجل صحة أفضل.',
    'reminder'
);
