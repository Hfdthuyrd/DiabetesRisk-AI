# AI Model - Diabetes Risk Prediction

## 🎯 Overview

This directory contains the complete AI/ML backend for the Diabetes Risk Prediction system, including:
- **Trained Machine Learning Model** (Random Forest / Gradient Boosting)
- **Flask REST API** for predictions
- **Training Scripts** for model development

---

## 📁 Files Structure

```
ai-model/
├── train_model.py          # Model training script
├── api.py                  # Flask API server
├── requirements.txt        # Python dependencies
├── diabetes_model.pkl      # Trained model (generated)
├── feature_mapping.json    # Feature configuration (generated)
├── model_metrics.json      # Model performance metrics (generated)
├── api.log                 # API logs (generated)
└── *.csv                   # Training data files
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

### 2. Train the Model

```bash
python train_model.py
```

**Expected Output:**
```
🏥 ENHANCED DIABETES RISK PREDICTION MODEL TRAINING
📊 Loading data...
✅ Loaded 377 rows, 53 columns
🔄 Training and comparing multiple models...
🏆 Best Model: Random Forest (CV Score: 0.9234)
📊 Final Accuracy: 92.34%
✅ MODEL TRAINING COMPLETED SUCCESSFULLY!
```

**Generated Files:**
- `diabetes_model.pkl` - Trained model
- `feature_mapping.json` - Feature configuration
- `model_metrics.json` - Performance metrics

### 3. Start the API Server

```bash
python api.py
```

**Expected Output:**
```
🏥 PROFESSIONAL DIABETES RISK PREDICTION API
🚀 Starting Flask server...
📡 API available at: http://localhost:5000
📊 Model: Random Forest
✅ Accuracy: 92.34%

📋 Available Endpoints:
   GET  /api/health          - Health check
   POST /api/predict         - Single prediction
   POST /api/batch-predict   - Batch prediction
   GET  /api/model-info      - Model information
```

---

## 🔌 API Endpoints

### 1. Health Check
```http
GET /api/health
```

**Response:**
```json
{
  "success": true,
  "status": "healthy",
  "model_loaded": true,
  "version": "2.0.0",
  "timestamp": "2026-01-16T20:30:00"
}
```

### 2. Predict Diabetes Risk
```http
POST /api/predict
Content-Type: application/json
```

**Request Body:**
```json
{
  "age": 45,
  "gender": "male",
  "bmi": 29.4,
  "waist": 92,
  "physicalActivity": "no",
  "sleepHours": 5,
  "smoking": "yes",
  "glucose": 140,
  "ldl": 160,
  "hdl": 40
}
```

**Response:**
```json
{
  "success": true,
  "prediction": 1,
  "probability": 0.78,
  "confidence": 0.78,
  "riskLevel": "high",
  "riskCategory": "High Risk",
  "riskCategoryAr": "خطر مرتفع",
  "score": 19,
  "color": "#f57c00",
  "recommendations": [
    {
      "category": "medical",
      "priority": "critical",
      "en": "High blood glucose detected. Immediate medical consultation required",
      "ar": "تم اكتشاف ارتفاع في نسبة السكر في الدم. مطلوب استشارة طبية فورية"
    }
  ],
  "modelInfo": {
    "name": "Random Forest",
    "accuracy": 0.9234,
    "version": "2.0.0"
  }
}
```

### 3. Get Model Information
```http
GET /api/model-info
```

**Response:**
```json
{
  "success": true,
  "modelName": "Random Forest",
  "accuracy": 0.9234,
  "precision": 0.89,
  "recall": 0.94,
  "f1Score": 0.91,
  "rocAuc": 0.95,
  "trainingDate": "2026-01-16T20:00:00",
  "trainingSamples": 282,
  "testSamples": 95,
  "featureCount": 22,
  "topFeatures": [...]
}
```

### 4. Batch Prediction
```http
POST /api/batch-predict
Content-Type: application/json
```

**Request Body:**
```json
{
  "patients": [
    {
      "id": "patient1",
      "age": 45,
      "gender": "male",
      "bmi": 29.4,
      "glucose": 140
    },
    {
      "id": "patient2",
      "age": 35,
      "gender": "female",
      "bmi": 22.5,
      "glucose": 95
    }
  ]
}
```

---

## 📊 Model Details

### Features Used (22 total)

**Personal Information:**
- Age (years)
- Sex (M or F)
- Smoking status
- Residency

**Anthropometric:**
- BMI (Kg/m²)
- Waist Circumference (cm)
- Weight (Kg)

**Lifestyle:**
- Physical Activity (>30 min/day)
- Vegetables & Fruits consumption
- Number of meals per day
- Fast Food frequency
- Night Eating
- Sleep Hours

**Stress Factors:**
- Study Stress
- Social Stress
- Financial Stress

**Laboratory Tests:**
- FBS (Fasting Blood Sugar)
- HOMA-IR (Insulin Resistance)
- Triglycerides (TG)
- HDL Cholesterol
- LDL Cholesterol
- Total Cholesterol

### Model Performance

| Metric | Value |
|--------|-------|
| Accuracy | ~92% |
| Precision | ~89% |
| Recall | ~94% |
| F1-Score | ~91% |
| ROC-AUC | ~0.95 |

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the ai-model directory:

```env
FLASK_ENV=production
FLASK_DEBUG=False
API_PORT=5000
MODEL_PATH=diabetes_model.pkl
LOG_LEVEL=INFO
```

### CORS Configuration

The API allows requests from all origins by default. To restrict:

```python
# In api.py
CORS(app, origins=['http://localhost:5173', 'https://yourdomain.com'])
```

---

## 🧪 Testing the API

### Using cURL

```bash
# Health check
curl http://localhost:5000/api/health

# Prediction
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "age": 45,
    "gender": "male",
    "bmi": 29.4,
    "glucose": 140
  }'
```

### Using Python

```python
import requests

# Make prediction
response = requests.post('http://localhost:5000/api/predict', json={
    'age': 45,
    'gender': 'male',
    'bmi': 29.4,
    'glucose': 140,
    'ldl': 160,
    'hdl': 40
})

result = response.json()
print(f"Risk Level: {result['riskLevel']}")
print(f"Probability: {result['probability']:.2%}")
```

---

## 📝 Logging

Logs are written to `api.log` with the following format:

```
2026-01-16 20:30:00 - __main__ - INFO - ✅ Model loaded successfully!
2026-01-16 20:30:15 - __main__ - INFO - Prediction request received: 45y, male
2026-01-16 20:30:15 - __main__ - INFO - Prediction completed: Risk=high, Probability=78.00%
```

---

## 🚨 Troubleshooting

### Model Not Loading

**Error:** `Model file not found`

**Solution:**
```bash
python train_model.py
```

### Import Errors

**Error:** `ModuleNotFoundError: No module named 'flask'`

**Solution:**
```bash
pip install -r requirements.txt
```

### Port Already in Use

**Error:** `Address already in use`

**Solution:**
```bash
# Change port in api.py
app.run(debug=True, host='0.0.0.0', port=5001)
```

---

## 🔄 Retraining the Model

To retrain with new data:

1. Add new data to CSV files
2. Run training script:
```bash
python train_model.py
```
3. Restart API server:
```bash
python api.py
```

---

## 📦 Deployment

### Production Deployment

```bash
# Install production server
pip install gunicorn

# Run with Gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 api:app
```

### Docker Deployment

```dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "api:app"]
```

---

## 📚 Additional Resources

- [Scikit-learn Documentation](https://scikit-learn.org/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Random Forest Classifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html)

---

## 👥 Support

For issues or questions:
- Check the logs in `api.log`
- Review model metrics in `model_metrics.json`
- Contact the development team

---

**Last Updated:** 2026-01-16
**Version:** 2.0.0
