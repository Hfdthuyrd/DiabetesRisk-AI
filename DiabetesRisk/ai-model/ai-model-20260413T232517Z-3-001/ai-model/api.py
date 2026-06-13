"""
FINAL STABLE API (Correct ML Logic + Clean Output + AI Explainer)
UPDATED FOR SYSTEM V2 (Clinical Routing Architecture)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
from datetime import datetime
import logging
import os

# ================= CONFIG =================
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("diabetes_api")

app = Flask(__name__)
CORS(app)

# ================= LOAD MODEL V2 =================
try:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    # تم تغيير اسم الملف ليطابق النظام الجديد
    MODEL_PATH = os.path.join(BASE_DIR, "diabetes_system_v2.pkl")

    with open(MODEL_PATH, "rb") as f:
        system = pickle.load(f)

    # استخراج النماذج والميزات من الهيكل الجديد V2
    model_behavioral = system["behavioral"]["model"]
    features_behavioral = system["behavioral"]["features"]

    model_clinical = system["clinical"]["model"]
    features_clinical = system["clinical"]["features"]

    logger.info("✅ System V2 loaded successfully")

except Exception as e:
    logger.error(f"❌ Failed loading model: {e}")
    system = None

# ================= HELPERS =================

def safe_float(val, default=None):
    try:
        if val is None or val == "":
            return default
        return float(val)
    except:
        return default

def safe_int(val, default=None):
    try:
        if val is None or val == "":
            return default
        return int(val)
    except:
        return default

def yes_no(val):
    return 1 if str(val).lower() in ["yes", "1", "true"] else 0

# ================= TRANSLATION (V2 COMPATIBLE) =================

def translate_frontend_data(data):
    """
    تحويل بيانات الـ Frontend لتناسب مسميات ومنطق الموديلات في System V2
    دون حذف أي من الحقول الإضافية
    """
    gender = 1 if str(data.get('gender')).lower() in ['male', 'm'] else 0
    age = safe_float(data.get('age'), 40)
    bmi = safe_float(data.get('bmi'), 25)
    weight = safe_float(data.get('weight'), bmi * 1.7 * 1.7)
    
    # 🛑 معادلات التحويل الطبية (تعديل حيوي لحل مشكلة الـ 81%) 🛑
    tg_raw = safe_float(data.get('triglycerides'), 150)
    tg_converted = tg_raw / 88.57  # mg/dL -> mmol/L

    chol_raw = safe_float(data.get('totalCholesterol', 180))
    chol_converted = chol_raw / 38.67  # mg/dL -> mmol/L

    hdl_raw = safe_float(data.get('hdl'), 50)
    hdl_converted = hdl_raw / 38.67

    ldl_raw = safe_float(data.get('ldl'), 100)
    ldl_converted = ldl_raw / 38.67

    urea_raw = safe_float(data.get('urea'), 0)
    urea_converted = urea_raw / 6.0

    cr_raw = safe_float(data.get('creatinine'), 0)
    cr_converted = cr_raw * 88.4
    # ========================================================

    # 🛑 التصحيح الهندسي للعمر (Age Category 1-13)
    age_cat = min(13, max(1, int((age - 18) / 5) + 1))

    # 🛑 التصحيح الهندسي للضغط (110 = 0 سليم)
    high_bp = 1 if safe_float(data.get('systolicBP', 0)) >= 140 else 0
    high_chol = 1 if safe_float(data.get('totalCholesterol', 0)) >= 240 else 0

    sleep_raw = safe_float(data.get('sleepHours'), 7)
    if sleep_raw < 6:
        sleep_hours = 1
    elif sleep_raw <= 8:
        sleep_hours = 2
    else:
        sleep_hours = 3

    # القاموس الموحد الذي يحتوي على كل الحقول (القديمة والجديدة)
    return {
        # --- Behavioral Features (Cleaned for Model A) ---
        'HighBP': high_bp,
        'HighChol': high_chol,
        'BMI': bmi,
        'Smoker': yes_no(data.get('smoking')),
        'Stroke': 0,
        'HeartDiseaseorAttack': yes_no(data.get('familyHistory')),
        'PhysActivity': yes_no(data.get('physicalActivity')),
        'Fruits': yes_no(data.get('vegetables')),
        'Veggies': yes_no(data.get('vegetables')),
        'HvyAlcoholConsump': 0,
        'GenHlth': 3,
        'Sex': gender,
        'Age': age_cat,

        # --- Clinical Features (Cleaned for Model B with Converted Units) ---
        'AGE': age,
        'Urea': urea_converted,
        'Cr': cr_converted,
        'HbA1c': safe_float(data.get('hba1c')),
        'Chol': chol_converted,
        'TG': tg_converted,
        'HDL': hdl_converted,
        'LDL': ldl_converted,
        'VLDL': tg_converted / 5.0,

        # --- Extra Fields for Explainer (Keeping everything) ---
        'sleepHoursRaw': sleep_raw,
        'studyStress': safe_int(data.get('studyStress'), 1),
        'financialStress': safe_int(data.get('financialStress'), 1),
        'FBS': safe_float(data.get('glucose'), 95)
    }

# ================= VECTOR BUILDER =================

def build_vector(mapped_data, required_features):
    values = []
    for f in required_features:
        val = mapped_data.get(f)
        if val is None:
            # الحماية من تعطل الموديل في حالة فقدان ميزة
            val = 0.0
        values.append(float(val))
    return np.array(values).reshape(1, -1)

# ================= CLINICAL CHECK =================

def detect_clinical(data):
    # الفحص بناءً على وجود قيمة للسكر التراكمي
    return safe_float(data.get('hba1c'), 0) > 0

# ================= RISK =================

def get_risk(final):
    if final >= 0.75:
        return "veryHigh", "خطر مرتفع جداً", "#d32f2f"
    elif final >= 0.5:
        return "high", "خطر مرتفع", "#f57c00"
    elif final >= 0.25:
        return "medium", "خطر متوسط", "#fbc02d"
    else:
        return "low", "خطر منخفض", "#22B573"

# ================= AI EXPLAINER ENGINE =================

def generate_ai_explanation(mapped_data, final_score):
    percentage = round(final_score * 100, 1)
    bad_factors = []
    good_factors = []
    
    # 1. Clinical
    hba1c = mapped_data.get('HbA1c', 0)
    if hba1c >= 6.5:
        bad_factors.append(f"السكر التراكمي في مرحلة الخطر ({hba1c}%)")
    elif 5.7 <= hba1c < 6.5:
        bad_factors.append(f"السكر التراكمي في مرحلة ما قبل السكري ({hba1c}%)")
    elif 0 < hba1c < 5.7:
        good_factors.append("السكر التراكمي الممتاز")

    # 2. Behavioral & Lifestyle
    bmi = mapped_data.get('BMI', 0)
    if bmi >= 30:
        bad_factors.append(f"السمنة (BMI: {bmi})")
    elif 0 < bmi < 25:
        good_factors.append("الوزن المثالي")

    if mapped_data.get('PhysActivity') == 1:
        good_factors.append("النشاط الرياضي المنتظم")
    
    # استخدام الحقول الإضافية في التفسير
    if mapped_data.get('studyStress') == 2:
        bad_factors.append("مستويات التوتر الدراسي المرتفعة")

    report = f"🤖 تحليل الذكاء الاصطناعي: نسبة الخطر {percentage}%. "
    
    if percentage >= 50:
        report += "الأسباب الرئيسية: " + "، و".join(bad_factors) if bad_factors else ""
    else:
        report += "المؤشرات الإيجابية: " + "، و".join(good_factors) if good_factors else ""

    return report

# ================= API ROUTE =================

@app.route("/api/health")
def health():
    return jsonify({"system_loaded": system is not None})

@app.route("/api/predict", methods=["POST"])
def predict():
    if system is None:
        return jsonify({"success": False, "error": "System V2 not loaded"}), 503

    # 1. استلام البيانات الخام من React
    data = request.get_json()

    print("\n" + "="*50)
    print("🔴 1. البيانات الخام المستلمة من الواجهة (React):")
    print(data)
    print("="*50 + "\n")

    try:
        # تحويل البيانات
        mapped = translate_frontend_data(data)

        print("\n" + "="*50)
        print("🟢 2. البيانات التي سيراها الموديل الآن (بعد التحويل الطبي):")
        for key, value in mapped.items():
            print(f"   {key}: {value}")
        print("="*50 + "\n")

        # 1. الموديل السلوكي (دائماً يعمل كخط دفاع أول)
        Xb = build_vector(mapped, features_behavioral)
        pb = model_behavioral.predict_proba(Xb)[0][1]

        # 2. الموديل المعملي (يعمل فقط في حالة وجود تحاليل)
        has_clinical = detect_clinical(data)

        if has_clinical:
            Xc = build_vector(mapped, features_clinical)
            pc = model_clinical.predict_proba(Xc)[0][1]
            
            # 🛑 التصحيح المعماري: التحليل الطبي هو المهيمن (وزن 80%)
            final = (pb * 0.20) + (pc * 0.80)
            mode = "HYBRID (Clinical Focus)"
        else:
            pc = None
            final = pb
            mode = "BEHAVIORAL TRIAGE"

        print(f"📊 الاحتمالية السلوكية: {pb:.4f}")
        if has_clinical:
            print(f"📊 الاحتمالية الطبية: {pc:.4f}")
        print(f"🎯 النسبة النهائية: {final:.4f}")
        print("="*50 + "\n")

        # التصنيف واللون والتفسير
        level, label_ar, color = get_risk(final)
        ai_explanation = generate_ai_explanation(mapped, final)

        logger.info(f"Mode: {mode} | Prob: {final:.3f}")

        return jsonify({
            "success": True,
            "probability": float(final),
            "prediction": int(final >= 0.5),
            "riskLevel": level,
            "riskCategoryAr": label_ar,
            "color": color,
            "ai_explanation": ai_explanation,
            "system_info": {
                "behavioral_score": round(pb * 100, 2),
                "clinical_score": None if pc is None else round(pc * 100, 2),
                "mode": mode
            },
            "timestamp": datetime.now().isoformat()
        })

    except Exception as e:
        logger.error(f"❌ Prediction error: {e}")
        return jsonify({"success": False, "error": str(e)}), 400

if __name__ == "__main__":
    app.run(port=5000, debug=True)