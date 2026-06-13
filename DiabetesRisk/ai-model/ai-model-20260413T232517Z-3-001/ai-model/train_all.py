import pandas as pd
import numpy as np
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold

print("⏳ 1. جاري تحميل ومعالجة البيانات...")

# =========================
# 1. LOAD & CLEAN LOCAL DATA (Behavioral)
# =========================
local_files = [
    'Demographic_data.csv', 'Anthropometric_data.csv', 'Laboratory Tests_data.csv', 
    'Lifestyle_data.csv', 'Medical History_data.csv', 'Stress & Sleep_data.csv'
]

loaded_dfs = [pd.read_csv(f) for f in local_files]
target_col = 'High Blood Sugar\n(Yes or No)'

# تنظيف وحذف العمود الفارغ
for df in loaded_dfs:
    if target_col in df.columns:
        df.drop(columns=[target_col], inplace=True)

Xb = pd.concat(loaded_dfs, axis=1)

# 🛑 التعديل الجوهري لحل مشكلة الفئة الواحدة:
# استخدام المتوسط (Median) لتقسيم البيانات إلى نصفين (عالي الخطر ومنخفض الخطر)
fbs_median = Xb['FBS'].median()
print(f"📌 متوسط السكر الصائم (FBS) في بياناتك هو: {fbs_median}. سيتم اعتبار أي رقم أعلى منه كـ 'خطر مرتفع'.")
yb = (Xb['FBS'] > fbs_median).astype(int)

# تحويل البيانات لأرقام ومعالجة الفراغات بالمتوسط
Xb = Xb.apply(pd.to_numeric, errors='coerce').fillna(Xb.mean())

# إعادة ضبط الـ Index لضمان عدم حدوث أخطاء أثناء الـ Meta Dataset
Xb = Xb.reset_index(drop=True)
yb = yb.reset_index(drop=True)

print(f"✅ تم تجهيز البيانات المحلية: {len(Xb)} مريض.")

# =========================
# 2. LOAD & CLEAN INTERNET DATA (Clinical)
# =========================
df_clinical = pd.read_csv('Dataset of Diabetes .csv')
df_clinical.columns = df_clinical.columns.str.strip()

clinical_features = ['AGE', 'Gender', 'Urea', 'Cr', 'HbA1c', 'Chol', 'TG', 'HDL', 'LDL', 'VLDL', 'BMI']
Xc = df_clinical[clinical_features].copy()

# تنظيف النصوص وتحويلها لأرقام
Xc['Gender'] = Xc['Gender'].str.upper().str.strip().map({'M': 1, 'F': 0})
yc = df_clinical['CLASS'].str.upper().str.strip().map({'N': 0, 'Y': 1, 'P': 1})

# معالجة الفراغات بالوسيط (Median) للبيانات الطبية
Xc = Xc.fillna(Xc.median())
yc = yc.fillna(0)

Xc = Xc.reset_index(drop=True)
yc = yc.reset_index(drop=True)

print(f"✅ تم تجهيز بيانات الإنترنت: {len(Xc)} سجل طبي.")

# =========================
# 3. TRAIN + CALIBRATE (المعدل بالـ StratifiedKFold)
# =========================
print("⏳ 2. جاري تدريب ومعايرة الموديلات الأساسية (Calibration)...")

def train_model(X, y, dataset_name="Model"):
    counts = y.value_counts()
    print(f"📊 توزيع الحالات في {dataset_name}: \n{counts.to_dict()}")
    
    if len(counts) < 2:
        raise ValueError(f"🚨 الكود لا يمكنه العمل! {dataset_name} يحتوي على فئة واحدة فقط.")

    base = RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42)
    
    # حساب عدد التقسيمات الآمنة (أقل رقم بين 5 وعدد أقل فئة موجودة)
    min_class_count = counts.min()
    n_splits = min(5, min_class_count)
    
    if n_splits < 2:
        print(f"⚠️ تحذير: عدد المرضى قليل جداً في {dataset_name}. سيتم تدريب الموديل بدون معايرة (Calibration) لتجنب الخطأ.")
        base.fit(X, y)
        return base
        
    # استخدام التوزيع العادل لمنع خطأ الـ 76 مريض
    cv = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=42)
    
    # استخدام sigmoid لأنه لا ينهار مع البيانات الصغيرة مثل isotonic
    model = CalibratedClassifierCV(base, method='sigmoid', cv=cv)
    model.fit(X, y)
    
    return model

model_b = train_model(Xb, yb, "Local Data (Behavioral)")
model_c = train_model(Xc, yc, "Internet Data (Clinical)")

# =========================
# 4. BUILD META DATASET
# =========================
print("⏳ 3. جاري توليد بيانات الموديل الهجين (Synthetic Meta-Data)...")

def build_meta(probs_b, y_b, probs_c, size=8000):
    X_meta, y_meta = [], []

    for _ in range(size):
        # سحب عينة عشوائية من السلوك
        i = np.random.randint(len(probs_b))
        pb = probs_b[i]
        y = y_b.iloc[i]

        # سحب عينة عشوائية من التحاليل
        j = np.random.randint(len(probs_c))
        pc = probs_c[j]

        # إضافة الحالة (مريض يمتلك تحاليل)
        X_meta.append([pb, pc])
        y_meta.append(y)

        # إضافة الحالة (مريض لا يمتلك تحاليل - Missing Clinical Case)
        X_meta.append([pb, -1])
        y_meta.append(y)

    return np.array(X_meta), np.array(y_meta)

probs_b = model_b.predict_proba(Xb)[:, 1]
probs_c = model_c.predict_proba(Xc)[:, 1]

X_meta, y_meta = build_meta(probs_b, yb, probs_c)

# =========================
# 5. TRAIN META MODEL
# =========================
print("⏳ 4. جاري تدريب الـ Meta Model (The Manager)...")
meta_model = LogisticRegression()
meta_model.fit(X_meta, y_meta)

# =========================
# 6. SAVE EVERYTHING
# =========================
print("⏳ 5. جاري حفظ النظام كحزمة واحدة...")
with open("system.pkl", "wb") as f:
    pickle.dump({
        "model_b": model_b,
        "model_c": model_c,
        "meta": meta_model,
        "features_b": Xb.columns.tolist(),
        "features_c": Xc.columns.tolist()
    }, f)

print("🚀 مبروك! System trained and saved successfully in 'system.pkl'")