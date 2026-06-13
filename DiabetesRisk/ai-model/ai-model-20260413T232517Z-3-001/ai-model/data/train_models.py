import pandas as pd
import numpy as np
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report

def train_behavioral_model():
    print("⏳ تدريب الموديل السلوكي (Model A)...")
    # تحميل بيانات BRFSS الموزونة 50/50
    df = pd.read_csv('diabetes_binary_5050split_health_indicators_BRFSS2015.csv')
    
    # اختيار الميزات الأساسية المتوفرة عادة في واجهة المستخدم (UI)
    features = [
        'HighBP', 'HighChol', 'BMI', 'Smoker', 'Stroke', 
        'HeartDiseaseorAttack', 'PhysActivity', 'Fruits', 'Veggies', 
        'HvyAlcoholConsump', 'GenHlth', 'Sex', 'Age'
    ]
    
    X = df[features]
    y = df['Diabetes_binary']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestClassifier(n_estimators=150, max_depth=10, random_state=42)
    model.fit(X_train, y_train)
    
    print(f"✅ تم تدريب Model A بنجاح. الدقة: {model.score(X_test, y_test):.2f}")
    return model, features

def train_clinical_model():
    print("⏳ تدريب الموديل المعملي (Model B)...")
    # تحميل بيانات المختبر
    df = pd.read_csv('Dataset of Diabetes .csv')
    
    # تنظيف البيانات (حذف المسافات الزائدة في الفئات)
    df['CLASS'] = df['CLASS'].str.strip()
    df['Gender'] = df['Gender'].str.strip().str.upper()
    
    # تحويل الهدف: N (سليم) -> 0، أما P (مرحلة ما قبل السكر) و Y (مصاب) -> 1
    # هذا يضمن أن الاحتمالية تعبر عن "خطر الإصابة"
    df['target'] = df['CLASS'].map({'N': 0, 'P': 1, 'Y': 1})
    
    # الميزات المعملية المتوفرة في الملف
    features = ['AGE', 'Urea', 'Cr', 'HbA1c', 'Chol', 'TG', 'HDL', 'LDL', 'VLDL', 'BMI']
    
    X = df[features]
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.15, random_state=42)
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    print(f"✅ تم تدريب Model B بنجاح. الدقة: {model.score(X_test, y_test):.2f}")
    return model, features

if __name__ == "__main__":
    # تنفيذ التدريب
    model_a, feat_a = train_behavioral_model()
    model_b, feat_b = train_clinical_model()
    
    # حفظ النظام بالكامل في ملف واحد منظم
    system_data = {
        "behavioral": {"model": model_a, "features": feat_a},
        "clinical": {"model": model_b, "features": feat_b}
    }
    
    with open('diabetes_system_v2.pkl', 'wb') as f:
        pickle.dump(system_data, f)
    
    print("\n🚀 النظام جاهز! تم حفظ الموديلات في 'diabetes_system_v2.pkl'")