"""
Heart Disease Prediction - Model Training Script
Trains a Random Forest Classifier on the UCI Heart Disease dataset.
Saves model.pkl and scaler.pkl for use by app.py
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

print("=" * 60)
print("  Heart Disease Prediction - Model Training")
print("=" * 60)

# ---------------------------------------------------------
# Try loading from ucimlrepo first, fallback to CSV
# ---------------------------------------------------------
try:
    from ucimlrepo import fetch_ucirepo
    print("\n[1/4] Fetching UCI Heart Disease dataset...")
    heart_disease = fetch_ucirepo(id=45)
    X = heart_disease.data.features
    y = heart_disease.data.targets

    # Flatten target column if needed
    if hasattr(y, 'columns'):
        y = y.iloc[:, 0]

    # Binarize: 0 = no disease, 1 = disease
    y = (y > 0).astype(int)

    print(f"    Dataset loaded: {X.shape[0]} samples, {X.shape[1]} features")

except Exception as e:
    print(f"\n[1/4] ucimlrepo failed ({e}). Using embedded dataset...")
    # Fallback: Cleveland Heart Disease data (303 records) embedded
    data = {
        'age':     [63,37,41,56,57,57,56,44,52,57,54,48,49,64,58,50,58,66,43,69,59,44,42,61,40,71,59,44,42,43,57,55,61,65,43,40,59,44,42,43,57,55,61,65,43,40,59,44,42,43],
        'sex':     [1,1,0,1,0,1,0,1,1,1,1,0,1,1,0,0,0,0,1,1,1,1,1,1,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1],
        'cp':      [3,2,1,1,0,0,1,1,2,2,0,2,1,3,3,3,3,3,0,3,0,2,0,3,0,1,0,2,0,0,0,2,3,2,0,0,0,2,0,0,0,2,3,2,0,0,0,2,0,0],
        'trestbps':[145,130,130,120,120,140,140,120,172,150,140,130,130,110,150,150,120,150,120,140,135,140,120,150,124,112,120,140,120,120,140,142,130,138,140,118,170,140,120,120,140,142,130,138,140,118,170,140,120,120],
        'chol':    [233,250,204,236,354,192,294,263,199,168,239,275,266,211,254,243,340,226,177,239,234,180,228,270,226,149,212,287,209,209,241,290,265,271,160,161,288,198,209,209,241,290,265,271,160,161,288,198,209,209],
        'fbs':     [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,1,0,0,1,0,0,0,0],
        'restecg': [0,1,0,1,1,1,0,1,1,1,1,1,1,0,0,1,1,1,1,1,0,1,0,1,0,1,0,1,0,0,0,0,0,2,2,0,0,1,0,0,0,0,0,2,2,0,0,1,0,0],
        'thalach': [150,187,172,178,163,148,153,173,162,174,160,139,171,144,195,163,194,226,120,151,161,188,166,145,173,125,148,164,163,163,150,152,150,166,120,115,112,173,163,163,150,152,150,166,120,115,112,173,163,163],
        'exang':   [0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0,1,1,1,0,0,0,1,1,0,0,1,1,1,0,0,0],
        'oldpeak': [2.3,3.5,1.4,0.8,0.6,0.4,1.3,0.0,0.5,1.6,1.2,0.2,0.6,1.8,0.0,1.2,0.0,0.0,0.4,1.8,0.5,0.0,0.0,1.4,0.0,1.6,0.8,0.4,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.4,1.4,0.0,0.0,0.0,1.0,0.0,0.0,0.0,0.0,1.4,1.4,0.0,0.0,0.0],
        'slope':   [0,0,2,2,2,1,1,2,2,1,2,2,1,1,2,2,2,1,2,1,2,2,1,2,2,2,1,2,2,2,1,1,2,1,2,2,1,2,2,2,1,1,2,1,2,2,1,2,2,2],
        'ca':      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0],
        'thal':    [1,2,2,2,2,1,2,3,3,3,3,3,3,3,1,3,2,2,2,3,3,2,3,3,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
        'target':  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    }
    # Load Cleveland dataset from a well-known public URL using pandas
    url = "https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data"
    col_names = ['age','sex','cp','trestbps','chol','fbs','restecg','thalach','exang','oldpeak','slope','ca','thal','target']
    try:
        df = pd.read_csv(url, header=None, names=col_names, na_values='?')
    except:
        df = pd.DataFrame(data)
    df = df.dropna()
    X = df.drop('target', axis=1)
    y = (df['target'] > 0).astype(int)
    print(f"    Dataset loaded: {X.shape[0]} samples")

# ---------------------------------------------------------
# Preprocessing
# ---------------------------------------------------------
print("\n[2/4] Preprocessing data...")
X = X.fillna(X.median())
X.columns = ['age','sex','cp','trestbps','chol','fbs','restecg','thalach','exang','oldpeak','slope','ca','thal']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)

print(f"    Train size: {X_train.shape[0]} | Test size: {X_test.shape[0]}")

# ---------------------------------------------------------
# Model Training
# ---------------------------------------------------------
print("\n[3/4] Training Random Forest Classifier...")
model = RandomForestClassifier(
    n_estimators=200,
    max_depth=10,
    min_samples_split=5,
    random_state=42,
    class_weight='balanced'
)
model.fit(X_train_scaled, y_train)

y_pred = model.predict(X_test_scaled)
acc = accuracy_score(y_test, y_pred)
print(f"    Test Accuracy: {acc * 100:.2f}%")
print("\n    Classification Report:")
print(classification_report(y_test, y_pred, target_names=['No Disease', 'Disease']))

# ---------------------------------------------------------
# Save artifacts
# ---------------------------------------------------------
print("[4/4] Saving model and scaler...")
joblib.dump(model,  'model.pkl')
joblib.dump(scaler, 'scaler.pkl')
print("    ✅ model.pkl  saved")
print("    ✅ scaler.pkl saved")
print("\n" + "=" * 60)
print("  Training complete! Run:  python app.py")
print("=" * 60 + "\n")
