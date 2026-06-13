# Diabetes Risk Prediction Framework

## 1. Research Framework Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    DIABETES RISK PREDICTION FRAMEWORK                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │
│  │   DATA       │───▶│   DATA       │───▶│   MODEL      │───▶│  RISK     │ │
│  │ COLLECTION   │    │ PROCESSING   │    │  TRAINING    │    │ PREDICTION│ │
│  └──────────────┘    └──────────────┘    └──────────────┘    └───────────┘ │
│         │                   │                   │                   │       │
│         ▼                   ▼                   ▼                   ▼       │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │
│  │ 6 Data       │    │ Missing Value│    │ Random Forest│    │ Binary    │ │
│  │ Categories   │    │ Imputation   │    │ Classifier   │    │ Output    │ │
│  │ 377 Samples  │    │ Normalization│    │ 300 Trees    │    │ 0/1       │ │
│  │ 21 Features  │    │ Encoding     │    │ Balanced     │    │           │ │
│  └──────────────┘    └──────────────┘    └──────────────┘    └───────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Data Collection Framework

### 2.1 Data Sources (6 Categories)

```
                         ┌─────────────────────┐
                         │   DIABETES RISK     │
                         │   PREDICTION        │
                         └──────────┬──────────┘
                                    │
           ┌────────────────────────┼────────────────────────┐
           │                        │                        │
           ▼                        ▼                        ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│   DEMOGRAPHIC    │    │  ANTHROPOMETRIC  │    │    LIFESTYLE     │
│   (2 features)   │    │   (3 features)   │    │   (5 features)   │
├──────────────────┤    ├──────────────────┤    ├──────────────────┤
│ • Age            │    │ • BMI (kg/m²)    │    │ • Activity Score │
│ • Sex            │    │ • Waist Circum.  │    │ • Vegetables     │
│                  │    │ • Weight         │    │ • Smoking        │
│                  │    │                  │    │ • Fast Food      │
│                  │    │                  │    │ • Meals/Day      │
└──────────────────┘    └──────────────────┘    └──────────────────┘

           ┌────────────────────────┼────────────────────────┐
           │                        │                        │
           ▼                        ▼                        ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│  STRESS & SLEEP  │    │ LABORATORY TESTS │    │ MEDICAL HISTORY  │
│   (5 features)   │    │   (6 features)   │    │   (2 features)   │
├──────────────────┤    ├──────────────────┤    ├──────────────────┤
│ • Sleep Hours    │    │ • FBS            │    │ • Hypertension   │
│ • Sleep Timing   │    │ • HOMA-IR        │    │ • Family History │
│ • Academic Stress│    │ • Triglycerides  │    │   of Diabetes    │
│ • Social Stress  │    │ • HDL Cholesterol│    │                  │
│ • Financial      │    │ • LDL Cholesterol│    │                  │
│   Stress         │    │ • Total CHO      │    │                  │
└──────────────────┘    └──────────────────┘    └──────────────────┘
```

---

## 3. Machine Learning Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        MACHINE LEARNING PIPELINE                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  STAGE 1: DATA PREPROCESSING                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  Raw Data (377 samples × 24 columns)                                   │ │
│  │         │                                                              │ │
│  │         ▼                                                              │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │ │
│  │  │   Handle    │─▶│   Feature   │─▶│   Encode    │─▶│   Scale/    │   │ │
│  │  │   Missing   │  │  Selection  │  │  Categorical│  │  Normalize  │   │ │
│  │  │   Values    │  │  (21 feat.) │  │   Values    │  │   Data      │   │ │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  STAGE 2: MODEL TRAINING                                                     │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                                                                        │ │
│  │  ┌─────────────┐         ┌─────────────────────────────────────┐      │ │
│  │  │  Training   │         │     RANDOM FOREST CLASSIFIER        │      │ │
│  │  │    Set      │────────▶│  ┌─────────────────────────────┐    │      │ │
│  │  │   (75%)     │         │  │ • n_estimators: 300         │    │      │ │
│  │  │ 282 samples │         │  │ • class_weight: balanced    │    │      │ │
│  │  └─────────────┘         │  │ • max_depth: 10             │    │      │ │
│  │                          │  │ • min_samples_split: 5      │    │      │ │
│  │  ┌─────────────┐         │  └─────────────────────────────┘    │      │ │
│  │  │   Test      │         │                                     │      │ │
│  │  │    Set      │────────▶│     ─────────▶  Predictions         │      │ │
│  │  │   (25%)     │         │                                     │      │ │
│  │  │  95 samples │         └─────────────────────────────────────┘      │ │
│  │  └─────────────┘                                                      │ │
│  │                                                                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  STAGE 3: MODEL EVALUATION                                                   │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐              │ │
│  │  │   Accuracy    │  │   ROC-AUC     │  │   Feature     │              │ │
│  │  │    Score      │  │    Score      │  │  Importance   │              │ │
│  │  │     99%       │  │    1.00       │  │   Analysis    │              │ │
│  │  └───────────────┘  └───────────────┘  └───────────────┘              │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Feature Importance Hierarchy

```
                    FEATURE IMPORTANCE BY SECTOR
                    ════════════════════════════

    Laboratory Tests ████████████████████████████████████████████  56.2%
                     │
                     ├── FBS (Fasting Blood Sugar)     ████████████  27.7%
                     ├── HOMA-IR                       ████████      16.2%
                     ├── HDL Cholesterol               ███           4.2%
                     ├── Triglycerides                 ███           3.0%
                     ├── Total Cholesterol             ██            2.7%
                     └── LDL Cholesterol               ██            2.4%

    Anthropometric   ████████████████████████████                   30.6%
                     │
                     ├── Waist Circumference           █████████     12.2%
                     ├── Weight                        █████████     11.1%
                     └── BMI                           █████         7.2%

    Lifestyle        ██████                                          7.8%
                     │
                     ├── No. of Meals                  ███           3.3%
                     ├── Activity Score                ███           3.1%
                     └── Other factors                 █             1.4%

    Stress & Sleep   ████                                            4.9%
                     │
                     ├── Sleep Hours                   ██            1.8%
                     ├── Sleep Timing                  █             1.2%
                     └── Stress factors                █             1.9%

    Demographic      █                                               0.6%
                     │
                     └── Sex, Age                      █             0.6%
```

---

## 5. Risk Classification Criteria

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     DIABETES RISK CLASSIFICATION                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                    PRIMARY INDICATOR: FBS                            │   │
│   │                                                                      │   │
│   │     FBS < 100 mg/dL          │      FBS ≥ 100 mg/dL                 │   │
│   │            │                 │             │                        │   │
│   │            ▼                 │             ▼                        │   │
│   │    ┌──────────────┐          │     ┌──────────────┐                 │   │
│   │    │  LOW RISK    │          │     │  HIGH RISK   │                 │   │
│   │    │    (0)       │          │     │    (1)       │                 │   │
│   │    │              │          │     │              │                 │   │
│   │    │  374 samples │          │     │   3 samples  │                 │   │
│   │    │   (99.2%)    │          │     │   (0.8%)     │                 │   │
│   │    └──────────────┘          │     └──────────────┘                 │   │
│   │                                                                      │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│   SECONDARY INDICATORS:                                                      │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  • HOMA-IR > 2.5  →  Insulin Resistance                             │   │
│   │  • BMI ≥ 30       →  Obesity (High Risk Factor)                     │   │
│   │  • Waist > 94cm   →  Central Obesity                                │   │
│   │  • Family History →  Genetic Predisposition                         │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SYSTEM ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                          FRONTEND (Flutter)                            │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │ │
│  │  │  Assessment │  │   Result    │  │  AI Chat    │  │   History   │   │ │
│  │  │    Form     │  │   Display   │  │    Bot      │  │   Screen    │   │ │
│  │  └──────┬──────┘  └──────▲──────┘  └──────┬──────┘  └─────────────┘   │ │
│  │         │                │                │                            │ │
│  └─────────┼────────────────┼────────────────┼────────────────────────────┘ │
│            │                │                │                              │
│            ▼                │                ▼                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         API LAYER (REST)                                ││
│  │  ┌─────────────────────────────────────────────────────────────────┐   ││
│  │  │  POST /predict                    GET /chat                     │   ││
│  │  │  ───────────────                  ─────────                     │   ││
│  │  │  Input: 21 features               Input: User message           │   ││
│  │  │  Output: Risk Score               Output: AI Response           │   ││
│  │  └─────────────────────────────────────────────────────────────────┘   ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│            │                                │                              │
│            ▼                                ▼                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      BACKEND (FastAPI/Docker)                          ││
│  │  ┌─────────────────────┐              ┌─────────────────────┐          ││
│  │  │   ML Model          │              │   Gemini AI         │          ││
│  │  │   (Random Forest)   │              │   (Chat Agent)      │          ││
│  │  │                     │              │                     │          ││
│  │  │   • model.pkl       │              │   • Health Q&A      │          ││
│  │  │   • scaler.pkl      │              │   • Recommendations │          ││
│  │  └─────────────────────┘              └─────────────────────┘          ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Data Analysis** | Python, Pandas, NumPy | Data processing & analysis |
| **Machine Learning** | Scikit-learn | Model training & prediction |
| **Visualization** | Matplotlib, Seaborn | Statistical visualizations |
| **Backend API** | FastAPI | REST API endpoints |
| **Containerization** | Docker | Deployment |
| **Frontend** | Flutter/Dart | Mobile application |
| **AI Assistant** | Google Gemini | Health chatbot |

---

## 8. Model Validation Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       MODEL VALIDATION STRATEGY                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. TRAIN-TEST SPLIT                                                         │
│     ├── Training Set: 75% (282 samples)                                      │
│     └── Test Set: 25% (95 samples)                                           │
│                                                                              │
│  2. CLASS BALANCING                                                          │
│     └── class_weight='balanced' to handle imbalanced data                    │
│                                                                              │
│  3. EVALUATION METRICS                                                       │
│     ├── Accuracy: 99%                                                        │
│     ├── ROC-AUC: 1.00                                                        │
│     ├── Precision: 0.99 (Class 0)                                            │
│     └── Recall: 1.00 (Class 0)                                               │
│                                                                              │
│  4. FEATURE IMPORTANCE ANALYSIS                                              │
│     └── Random Forest feature_importances_                                   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

**Document Version:** 1.0
**Last Updated:** January 2026
**Project:** Diabetes Risk Prediction System
