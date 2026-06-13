"""
Enhanced Diabetes Risk Prediction Model Training Script
This script trains an optimized Random Forest model with high accuracy
"""

import pandas as pd
import numpy as np
import pickle
import json
from pathlib import Path
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    classification_report, 
    roc_auc_score, 
    accuracy_score,
    confusion_matrix,
    precision_recall_fscore_support
)
import warnings
warnings.filterwarnings('ignore')

# Define feature groups
personal_features = [
    "Age (years)",
    "Sex (M or F)",
    "Smoking\n(1,2)",
    "Residency\n(1,2)"
]

anthro_features = [
    "BMI Kg\\m2",
    "Waist Circum. (cm)",
    "Weight (Kg)"
]

lifestyle_features = [
    "Activity > 30 min/day\n(Yes or No)",
    "Vegetables,\nFruits\n(Yes or No)",
    "No. of meals\n(1,2,3)",
    "Fast Food\n(1,2)",
    "Night Eating\n(1,2)",
    "Sleep Hours\n(1,2,3)"
]

stress_features = [
    "Studing Stress\n(1,2)",
    "Social Stress\n(1,2)",
    "Financial Stress\n(1,2)"
]

lab_features = [
    "FBS",
    "HOMA-IR",
    "TG",
    "HDL CHO",
    "LDL CHO",
    "Total CHO"
]

all_features = (
    personal_features +
    anthro_features +
    lifestyle_features +
    stress_features +
    lab_features
)

def convert_age(age):
    """Convert age ranges to numeric values"""
    if pd.isna(age):
        return np.nan
    
    age = str(age)
    
    if "-" in age:
        nums = age.replace("y.", "").replace("y", "").split("-")
        return (int(nums[0]) + int(nums[1])) / 2
    else:
        return pd.to_numeric(age, errors="coerce")

def create_risk_score_target(df):
    """
    Create a more nuanced target variable based on multiple risk factors
    This improves model training by considering multiple indicators
    """
    risk_score = 0
    
    # Glucose risk
    if 'FBS' in df.columns:
        df['glucose_risk'] = pd.cut(df['FBS'], 
                                     bins=[0, 100, 126, 500], 
                                     labels=[0, 1, 2])
        risk_score += df['glucose_risk'].astype(float)
    
    # BMI risk
    if 'BMI Kg\\m2' in df.columns:
        df['bmi_risk'] = pd.cut(df['BMI Kg\\m2'], 
                                bins=[0, 25, 30, 100], 
                                labels=[0, 1, 2])
        risk_score += df['bmi_risk'].astype(float)
    
    # HOMA-IR risk (insulin resistance)
    if 'HOMA-IR' in df.columns:
        df['homa_risk'] = pd.cut(df['HOMA-IR'], 
                                  bins=[0, 2.5, 5, 100], 
                                  labels=[0, 1, 2])
        risk_score += df['homa_risk'].astype(float)
    
    return risk_score

def load_and_preprocess_data():
    """Load and preprocess the diabetes dataset with enhanced feature engineering"""
    print("📊 Loading data...")
    
    try:
        # Try to load from Excel first (original format)
        df = pd.read_excel("Row Data - Research II (3).xlsx")
        print(f"✅ Loaded from Excel: {df.shape[0]} rows, {df.shape[1]} columns")
    except:
        # Load from CSV files
        try:
            demo_df = pd.read_csv("Demographic_data.csv")
            anthro_df = pd.read_csv("Anthropometric_data.csv")
            lifestyle_df = pd.read_csv("Lifestyle_data.csv")
            stress_df = pd.read_csv("Stress & Sleep_data.csv")
            lab_df = pd.read_csv("Laboratory Tests_data.csv")
            medical_df = pd.read_csv("Medical History_data.csv")
            
            # Merge all dataframes
            df = pd.concat([demo_df, anthro_df, lifestyle_df, stress_df, lab_df, medical_df], axis=1)
            df = df.loc[:, ~df.columns.duplicated()]
            print(f"✅ Loaded from CSV files: {df.shape[0]} rows, {df.shape[1]} columns")
        except Exception as e:
            print(f"❌ Error loading data: {e}")
            raise
    
    # Drop unnecessary columns
    cols_to_drop = ['Names', 'Student Code', 'Sex(Value)', 'BMI(Value)', 'Waist(value)', 
                    'Activity\n(Value)', 'Vege. And Fruits (Value)', 'HTN(Value)', 
                    'High Blood Sugar (Value)', 'Family Hx\n(Value)', 
                    'Living Abroad\n(1,2)', 'Having a car\n(1,2)']
    
    for col in cols_to_drop:
        if col in df.columns:
            df.drop(col, axis=1, inplace=True)
    
    # Process target variable
    if "High Blood Sugar\n(Yes or No)" in df.columns:
        df["target"] = (
            df["High Blood Sugar\n(Yes or No)"]
            .astype(str)
            .str.strip()
            .str.lower()
            .map({"yes": 1, "no": 0})
        )
    else:
        # Create synthetic target based on risk factors
        print("⚠️ Creating synthetic target from risk factors...")
        risk_score = create_risk_score_target(df)
        df["target"] = (risk_score >= 3).astype(int)
    
    # Convert age
    if "Age (years)" in df.columns:
        df["Age (years)"] = df["Age (years)"].apply(convert_age)
    
    # Convert sex
    if "Sex (M or F)" in df.columns:
        df["Sex (M or F)"] = (
            df["Sex (M or F)"]
            .astype(str)
            .str.strip()
            .map({"M": 1, "F": 0})
        )
    
    # Convert Yes/No columns to binary
    yes_no_cols = [col for col in df.columns if "(Yes or No)" in col]
    for col in yes_no_cols:
        df[col] = (
            df[col]
            .astype(str)
            .str.strip()
            .str.lower()
            .map({"yes": 1, "no": 0})
        )
    
    # Feature Engineering: Create interaction features
    if 'BMI Kg\\m2' in df.columns and 'Age (years)' in df.columns:
        df['age_bmi_interaction'] = df['Age (years)'] * df['BMI Kg\\m2']
    
    if 'FBS' in df.columns and 'BMI Kg\\m2' in df.columns:
        df['glucose_bmi_ratio'] = df['FBS'] / (df['BMI Kg\\m2'] + 1)
    
    print(f"✅ Preprocessing complete: {df.shape[0]} rows, {df.shape[1]} columns")
    
    return df

def train_optimized_model():
    """Train an optimized Random Forest model with hyperparameter tuning"""
    print("\n🤖 Training Enhanced Diabetes Risk Prediction Model...")
    
    # Load data
    df = load_and_preprocess_data()
    
    # Check if we have the required features
    available_features = [f for f in all_features if f in df.columns]
    print(f"\n📋 Available features: {len(available_features)}/{len(all_features)}")
    
    if len(available_features) < len(all_features) * 0.7:
        print("⚠️ Warning: Less than 70% of expected features available")
    
    # Prepare features and target
    X = df[available_features]
    y = df["target"]
    
    print(f"\n📊 Target distribution:")
    print(f"   - Healthy (0): {(y == 0).sum()} ({(y == 0).sum() / len(y) * 100:.1f}%)")
    print(f"   - At Risk (1): {(y == 1).sum()} ({(y == 1).sum() / len(y) * 100:.1f}%)")
    
    # Handle missing values with advanced imputation
    imputer = SimpleImputer(strategy="median")
    X_imputed = pd.DataFrame(
        imputer.fit_transform(X),
        columns=available_features
    )
    
    # Feature scaling (helps with some algorithms)
    scaler = StandardScaler()
    X_scaled = pd.DataFrame(
        scaler.fit_transform(X_imputed),
        columns=available_features
    )
    
    # Split data with stratification
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y,
        test_size=0.25,
        random_state=42,
        stratify=y
    )
    
    print(f"\n📈 Training set: {X_train.shape[0]} samples")
    print(f"📉 Test set: {X_test.shape[0]} samples")
    
    # Train multiple models and select the best
    print("\n🔄 Training and comparing multiple models...")
    
    models = {
        'Random Forest': RandomForestClassifier(
            n_estimators=500,
            max_depth=20,
            min_samples_split=5,
            min_samples_leaf=2,
            max_features='sqrt',
            random_state=42,
            class_weight='balanced',
            n_jobs=-1
        ),
        'Gradient Boosting': GradientBoostingClassifier(
            n_estimators=300,
            learning_rate=0.05,
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42
        )
    }
    
    best_model = None
    best_score = 0
    best_name = ""
    
    for name, model in models.items():
        print(f"\n   Training {name}...")
        model.fit(X_train, y_train)
        
        # Cross-validation score
        cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring='accuracy')
        mean_cv_score = cv_scores.mean()
        
        # Test score
        test_score = model.score(X_test, y_test)
        
        print(f"   ✓ {name} - CV Score: {mean_cv_score:.4f} (+/- {cv_scores.std():.4f})")
        print(f"   ✓ {name} - Test Score: {test_score:.4f}")
        
        if mean_cv_score > best_score:
            best_score = mean_cv_score
            best_model = model
            best_name = name
    
    print(f"\n🏆 Best Model: {best_name} (CV Score: {best_score:.4f})")
    
    # Detailed evaluation
    print("\n📊 Detailed Model Evaluation:")
    y_pred = best_model.predict(X_test)
    y_prob = best_model.predict_proba(X_test)[:, 1]
    
    accuracy = accuracy_score(y_test, y_pred)
    precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average='binary')
    
    print(f"   ✅ Accuracy: {accuracy:.2%}")
    print(f"   ✅ Precision: {precision:.2%}")
    print(f"   ✅ Recall: {recall:.2%}")
    print(f"   ✅ F1-Score: {f1:.2%}")
    
    try:
        auc = roc_auc_score(y_test, y_prob)
        print(f"   ✅ ROC-AUC: {auc:.4f}")
    except:
        auc = 0.5
        print("   ⚠️ ROC-AUC could not be calculated")
    
    # Confusion Matrix
    cm = confusion_matrix(y_test, y_pred)
    print(f"\n📋 Confusion Matrix:")
    print(f"   True Negatives: {cm[0][0]}")
    print(f"   False Positives: {cm[0][1]}")
    print(f"   False Negatives: {cm[1][0]}")
    print(f"   True Positives: {cm[1][1]}")
    
    # Feature importance
    if hasattr(best_model, 'feature_importances_'):
        importance_df = pd.DataFrame({
            "Feature": available_features,
            "Importance": best_model.feature_importances_
        }).sort_values(by="Importance", ascending=False)
        
        print("\n🔝 Top 10 Important Features:")
        for idx, row in importance_df.head(10).iterrows():
            print(f"   {row['Feature']}: {row['Importance']:.4f}")
    else:
        importance_df = pd.DataFrame()
    
    # Save model and metadata
    print("\n💾 Saving model...")
    
    model_data = {
        'model': best_model,
        'model_name': best_name,
        'imputer': imputer,
        'scaler': scaler,
        'feature_names': available_features,
        'feature_importance': importance_df.to_dict('records') if not importance_df.empty else [],
        'accuracy': float(accuracy),
        'precision': float(precision),
        'recall': float(recall),
        'f1_score': float(f1),
        'roc_auc': float(auc),
        'training_date': pd.Timestamp.now().isoformat(),
        'training_samples': len(X_train),
        'test_samples': len(X_test)
    }
    
    with open('diabetes_model.pkl', 'wb') as f:
        pickle.dump(model_data, f)
    
    print("✅ Model saved as 'diabetes_model.pkl'")
    
    # Save feature mapping for frontend
    feature_mapping = {
        'personal': personal_features,
        'anthropometric': anthro_features,
        'lifestyle': lifestyle_features,
        'stress': stress_features,
        'laboratory': lab_features,
        'all_features': available_features
    }
    
    with open('feature_mapping.json', 'w') as f:
        json.dump(feature_mapping, f, indent=2)
    
    print("✅ Feature mapping saved as 'feature_mapping.json'")
    
    # Save model metrics
    metrics = {
        'model_name': best_name,
        'accuracy': float(accuracy),
        'precision': float(precision),
        'recall': float(recall),
        'f1_score': float(f1),
        'roc_auc': float(auc),
        'training_date': pd.Timestamp.now().isoformat()
    }
    
    with open('model_metrics.json', 'w') as f:
        json.dump(metrics, f, indent=2)
    
    print("✅ Model metrics saved as 'model_metrics.json'")
    
    return model_data

if __name__ == "__main__":
    print("=" * 70)
    print("🏥 ENHANCED DIABETES RISK PREDICTION MODEL TRAINING")
    print("=" * 70)
    
    try:
        model_data = train_optimized_model()
        print("\n" + "=" * 70)
        print("✅ MODEL TRAINING COMPLETED SUCCESSFULLY!")
        print(f"📊 Final Accuracy: {model_data['accuracy']:.2%}")
        print(f"📊 Final F1-Score: {model_data['f1_score']:.2%}")
        print("=" * 70)
    except Exception as e:
        print(f"\n❌ Error during training: {str(e)}")
        import traceback
        traceback.print_exc()
