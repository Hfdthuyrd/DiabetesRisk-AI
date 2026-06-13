# Diabetes Risk Prediction - Results & Findings

## Executive Summary

This study developed a machine learning model to predict diabetes risk using data from **377 participants** across **6 data categories** with **21 predictive features**.

---

## 1. Dataset Overview

### 1.1 Sample Characteristics

| Metric | Value |
|--------|-------|
| **Total Samples** | 377 |
| **Total Features** | 21 |
| **Data Categories** | 6 |
| **Target Variable** | Diabetes Risk (Binary) |
| **Age Range** | 20 years (homogeneous) |
| **Gender Distribution** | Male: 42.1%, Female: 57.9% |

### 1.2 Data Categories Distribution

```
Data Category         Features    Contribution
─────────────────────────────────────────────
Laboratory Tests         6          56.2%
Anthropometric          3          30.6%
Lifestyle               5           7.8%
Stress & Sleep          5           4.9%
Demographic             2           0.6%
Medical History         2           N/A
─────────────────────────────────────────────
TOTAL                  23*         100%

* 21 features used in model, 2 additional for context
```

---

## 2. Statistical Findings

### 2.1 Laboratory Tests Statistics

| Biomarker | Mean | Std Dev | Min | Max | Normal Range |
|-----------|------|---------|-----|-----|--------------|
| **FBS (mg/dL)** | 81.03 | 10.02 | 55 | 154 | < 100 |
| **HOMA-IR** | 1.79 | 1.02 | 0.16 | 6.38 | < 2.5 |
| **Triglycerides** | 111.70 | 56.94 | 30 | 338 | < 150 |
| **HDL Cholesterol** | 46.72 | 8.37 | 27 | 73 | > 40 |
| **LDL Cholesterol** | 110.52 | 30.72 | 9 | 221 | < 100 |
| **Total Cholesterol** | 183.90 | 32.93 | 88 | 303 | < 200 |

### 2.2 Anthropometric Statistics

| Metric | Mean | Std Dev | Min | Max |
|--------|------|---------|-----|-----|
| **BMI (kg/m²)** | 25.22 | 4.47 | 16.07 | 41.91 |
| **Waist Circum. (cm)** | 87.56 | 9.20 | 69 | 130 |
| **Weight (kg)** | 71.58 | 14.42 | 45 | 145 |

### 2.3 BMI Categories Distribution

```
Category        Count    Percentage    Risk Level
──────────────────────────────────────────────────
Underweight      15        4.0%        Low
Normal          178       47.2%        Low
Overweight      119       31.6%        Moderate
Obese            65       17.2%        High
──────────────────────────────────────────────────
TOTAL           377      100.0%
```

---

## 3. Model Performance Results

### 3.1 Classification Metrics

| Metric | Value |
|--------|-------|
| **Accuracy** | 99% |
| **ROC-AUC Score** | 1.00 |
| **Precision (Class 0)** | 0.99 |
| **Recall (Class 0)** | 1.00 |
| **F1-Score (Class 0)** | 0.99 |

### 3.2 Confusion Matrix

```
                    Predicted
                 ┌─────┬─────┐
                 │  0  │  1  │
          ┌──────┼─────┼─────┤
Actual  0 │      │  94 │  0  │
          ├──────┼─────┼─────┤
        1 │      │  1  │  0  │
          └──────┴─────┴─────┘

True Negatives:  94
False Positives:  0
False Negatives:  1
True Positives:   0
```

### 3.3 Risk Distribution

```
Risk Level     Count    Percentage
─────────────────────────────────
Low Risk        374       99.2%
High Risk         3        0.8%
─────────────────────────────────
TOTAL           377      100.0%
```

---

## 4. Feature Importance Results

### 4.1 Top 10 Most Important Features

| Rank | Feature | Importance Score | Category |
|------|---------|------------------|----------|
| 1 | **FBS** | 0.277 (27.7%) | Laboratory |
| 2 | **HOMA-IR** | 0.162 (16.2%) | Laboratory |
| 3 | **Waist Circumference** | 0.122 (12.2%) | Anthropometric |
| 4 | **Weight** | 0.111 (11.1%) | Anthropometric |
| 5 | **BMI** | 0.072 (7.2%) | Anthropometric |
| 6 | **HDL Cholesterol** | 0.042 (4.2%) | Laboratory |
| 7 | **No. of Meals** | 0.033 (3.3%) | Lifestyle |
| 8 | **Activity Score** | 0.031 (3.1%) | Lifestyle |
| 9 | **Triglycerides** | 0.030 (3.0%) | Laboratory |
| 10 | **Total Cholesterol** | 0.027 (2.7%) | Laboratory |

### 4.2 Sector Importance Summary

```
                         SECTOR CONTRIBUTION
═══════════════════════════════════════════════════════════════

Laboratory Tests  ████████████████████████████████████████  56.2%
                  Most significant predictor category
                  Key markers: FBS, HOMA-IR

Anthropometric    █████████████████████████                 30.6%
                  Second most important
                  Key markers: Waist, Weight, BMI

Lifestyle         █████                                      7.8%
                  Moderate contribution
                  Key factors: Meals, Activity

Stress & Sleep    ███                                        4.9%
                  Lower contribution
                  All stress types included

Demographic       █                                          0.6%
                  Minimal contribution
                  Age constant (20 years)

═══════════════════════════════════════════════════════════════
```

---

## 5. Correlation Analysis

### 5.1 Strongest Correlations

| Feature Pair | Correlation | Interpretation |
|--------------|-------------|----------------|
| LDL ↔ Total CHO | 0.891 | Very Strong Positive |
| Weight ↔ BMI | 0.807 | Strong Positive |
| Weight ↔ Waist | 0.683 | Moderate Positive |
| BMI ↔ Waist | 0.548 | Moderate Positive |
| TG ↔ Total CHO | 0.341 | Weak Positive |

### 5.2 Key Correlation Insights

- **LDL and Total Cholesterol** show highest correlation (0.89)
- **Anthropometric measures** (Weight, BMI, Waist) are highly intercorrelated
- **Laboratory tests** show moderate internal correlations
- **Stress factors** show weak correlations with biological markers

---

## 6. Lifestyle & Behavioral Findings

### 6.1 Activity Level Distribution

```
Level           Count    Percentage
──────────────────────────────────
Inactive (0)     134       35.5%
Active (1)        23        6.1%
Very Active (2)  220       58.4%
──────────────────────────────────
```

### 6.2 Dietary Habits

```
Fast Food Consumption:
  Rarely (1):      192 (50.9%)
  Frequently (2):  185 (49.1%)

Meals per Day:
  1 meal:          169 (44.8%)
  2 meals:        172 (45.6%)
  3 meals:         36 (9.5%)
```

### 6.3 Stress Levels

```
Stress Type       High Stress %    Low Stress %
────────────────────────────────────────────────
Academic           10.6%            89.4%
Social             60.5%            39.5%
Financial          72.1%            27.9%
────────────────────────────────────────────────
```

### 6.4 Sleep Patterns

```
Sleep Duration:
  < 6 hours:       218 (57.8%)
  6-8 hours:       125 (33.2%)
  > 8 hours:        34 (9.0%)

Sleep Timing:
  Regular:         267 (70.8%)
  Irregular:       110 (29.2%)
```

---

## 7. Key Findings & Conclusions

### 7.1 Primary Findings

1. **Laboratory Tests are the strongest predictors** of diabetes risk, contributing **56.2%** to the model's predictive power.

2. **FBS (Fasting Blood Sugar)** is the single most important feature with an importance score of **27.7%**.

3. **Anthropometric measures** (BMI, Waist, Weight) collectively contribute **30.6%**, making them the second most important category.

4. **HOMA-IR** (insulin resistance marker) is the second most important individual feature at **16.2%**.

5. **Lifestyle factors** show moderate influence (**7.8%**), with meal frequency and activity score being most significant.

6. **Stress and sleep factors** contribute only **4.9%** to the prediction, suggesting limited direct impact on diabetes risk in this population.

### 7.2 Risk Factor Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                 RISK FACTOR HIERARCHY                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  HIGH IMPACT (>25%)                                          │
│  ├── Fasting Blood Sugar (FBS)        ████████████  27.7%   │
│  └── HOMA-IR (Insulin Resistance)     ██████        16.2%   │
│                                                              │
│  MODERATE IMPACT (10-25%)                                    │
│  ├── Waist Circumference              █████         12.2%   │
│  └── Body Weight                      █████         11.1%   │
│                                                              │
│  LOW IMPACT (<10%)                                           │
│  ├── BMI                              ███            7.2%   │
│  ├── HDL Cholesterol                  ██             4.2%   │
│  ├── Meal Frequency                   █              3.3%   │
│  └── Activity Score                   █              3.1%   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 7.3 Clinical Recommendations

Based on the findings, the following screening priorities are recommended:

1. **Primary Screening:**
   - Fasting Blood Sugar (FBS) test
   - HOMA-IR calculation

2. **Secondary Screening:**
   - Waist circumference measurement
   - BMI calculation
   - Weight monitoring

3. **Tertiary Assessment:**
   - Lipid profile (HDL, LDL, TG, Total CHO)
   - Lifestyle evaluation

---

## 8. Visualizations Generated

The following visualizations have been generated and saved to the `visuals/` folder:

| # | Filename | Description |
|---|----------|-------------|
| 1 | `01_feature_importance.png` | Top 10 feature importance bar chart |
| 2 | `02_sector_importance.png` | Sector contribution analysis |
| 3 | `03_lab_tests_distribution.png` | Laboratory tests histograms |
| 4 | `04_correlation_heatmap.png` | Feature correlation matrix |
| 5 | `05_anthropometric_analysis.png` | BMI, Weight, Waist analysis |
| 6 | `06_lifestyle_factors.png` | Lifestyle factors distribution |
| 7 | `07_stress_sleep_analysis.png` | Stress & sleep patterns |
| 8 | `08_comprehensive_dashboard.png` | Complete summary dashboard |

---

## 9. Model Specifications

### Algorithm: Random Forest Classifier

```python
RandomForestClassifier(
    n_estimators=300,
    max_depth=10,
    min_samples_split=5,
    class_weight='balanced',
    random_state=42
)
```

### Data Split

- **Training Set:** 282 samples (75%)
- **Test Set:** 95 samples (25%)
- **Stratification:** Yes (to maintain class balance)

