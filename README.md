# 🫀 Heart Disease Risk Predictor

An AI-powered web application that predicts heart disease risk based on 13 clinical parameters. Built with **Python Flask** and **scikit-learn**, featuring a premium dark glassmorphism UI.

![Python](https://img.shields.io/badge/Python-3.8+-blue?logo=python)
![Flask](https://img.shields.io/badge/Flask-3.0-black?logo=flask)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.4-orange?logo=scikit-learn)

---

## ✨ Features

- 🧠 **Random Forest ML model** — 88.5% accuracy on UCI Heart Disease dataset
- 📊 **13 clinical parameters** — age, sex, chest pain type, blood pressure, cholesterol, ECG, and more
- 🎨 **Premium dark UI** — glassmorphism cards, animated risk gauge, probability bar
- ✅ **Real-time validation** — clear error messages for missing fields
- 🔁 **Form reset** — clean retake after each assessment

## 📁 Project Structure

```
Heart Prediction/
├── app.py              # Flask backend & API
├── train_model.py      # Model training script
├── requirements.txt    # Python dependencies
├── templates/
│   └── index.html      # Main UI template
└── static/
    ├── style.css       # Premium dark theme
    └── script.js       # Frontend logic & gauge
```

## 🚀 Quick Start

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Train the model
```bash
python train_model.py
```
This downloads the UCI Heart Disease dataset and trains a Random Forest classifier, saving `model.pkl` and `scaler.pkl`.

### 3. Run the app
```bash
python app.py
```
Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser.

## 🩺 Input Parameters

| Parameter | Type | Range |
|---|---|---|
| Age | Slider | 20–90 years |
| Sex | Toggle | Male / Female |
| Chest Pain Type | Radio | 4 types |
| Resting Blood Pressure | Number | mm Hg |
| Serum Cholesterol | Number | mg/dl |
| Fasting Blood Sugar | Toggle | > 120 mg/dl? |
| Resting ECG | Radio | 3 options |
| Max Heart Rate | Slider | 60–220 bpm |
| Exercise-induced Angina | Toggle | Yes / No |
| ST Depression (Oldpeak) | Number | 0.0–6.5 |
| ST Slope | Radio | 3 types |
| Major Vessels | Radio | 0–3 |
| Thalassemia | Radio | 3 types |

## ⚠️ Disclaimer

This tool is for **educational purposes only** and does not replace professional medical advice. Always consult a qualified physician.

## 📄 License

MIT License
