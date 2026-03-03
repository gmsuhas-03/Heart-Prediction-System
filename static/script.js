// =====================================================
//   Heart Prediction System — Frontend Logic
// =====================================================

/* ---- Slider sync utility ---- */
function initSlider(sliderId, displayId, min, max) {
    const slider = document.getElementById(sliderId);
    const display = document.getElementById(displayId);

    function updateSlider() {
        const pct = ((slider.value - min) / (max - min)) * 100;
        slider.style.setProperty('--pct', `${pct}%`);
        display.textContent = slider.value;
    }

    slider.addEventListener('input', updateSlider);
    updateSlider(); // initialize on load
}

/* ---- Toggle button groups ---- */
function initToggle(groupId, inputId) {
    const group = document.getElementById(groupId);
    const input = document.getElementById(inputId);
    const btns = group.querySelectorAll('.toggle-btn');

    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            input.value = btn.dataset.value;
        });
    });

    // Set first button as default
    if (btns.length) {
        btns[0].click();
    }
}

/* ---- Radio card groups ---- */
function initRadioCards(groupId, inputId) {
    const group = document.getElementById(groupId);
    const input = document.getElementById(inputId);
    const cards = group.querySelectorAll('.radio-card');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            input.value = card.dataset.value;
        });
    });

    // Set first card as default
    if (cards.length) {
        cards[0].click();
    }
}

/* ---- Gauge drawing ---- */
function drawGauge(canvas, probability, riskLevel) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H * 0.7;
    const r = Math.min(W, H) * 0.38;

    ctx.clearRect(0, 0, W, H);

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI, false);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Colored fill arc
    const colorMap = {
        Low: { start: '#2ed573', end: '#7bed9f' },
        Moderate: { start: '#ffa502', end: '#ffcc00' },
        High: { start: '#ff4757', end: '#ff6b81' }
    };
    const colors = colorMap[riskLevel] || colorMap.High;
    const gradient = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
    gradient.addColorStop(0, colors.start);
    gradient.addColorStop(1, colors.end);

    const fillAngle = Math.PI + (Math.PI * (probability / 100));
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, fillAngle, false);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Needle
    const needleAngle = Math.PI + (Math.PI * (probability / 100));
    const nx = cx + (r * 0.78) * Math.cos(needleAngle);
    const ny = cy + (r * 0.78) * Math.sin(needleAngle);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center circle
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Percentage text
    ctx.font = `800 ${Math.floor(r * 0.38)}px Inter, sans-serif`;
    ctx.fillStyle = '#f1f2f6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${probability}%`, cx, cy - r * 0.12);

    // Label
    ctx.font = `500 ${Math.floor(r * 0.16)}px Inter, sans-serif`;
    ctx.fillStyle = 'rgba(164,176,190,0.8)';
    ctx.fillText('Disease Probability', cx, cy + r * 0.04);

    // Legend markers
    const levels = [
        { label: 'Low', pos: 0.05, color: '#2ed573' },
        { label: 'Mid', pos: 0.5, color: '#ffa502' },
        { label: 'High', pos: 0.95, color: '#ff4757' },
    ];
    levels.forEach(({ label, pos, color }) => {
        const a = Math.PI + Math.PI * pos;
        const lx = cx + (r * 1.18) * Math.cos(a);
        const ly = cy + (r * 1.18) * Math.sin(a);
        ctx.font = `600 ${Math.floor(r * 0.13)}px Inter, sans-serif`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx, ly);
    });
}

/* ---- Animate probability bar ---- */
function animateBar(fillEl, targetPct) {
    setTimeout(() => {
        fillEl.style.width = `${targetPct}%`;
    }, 200);
}

/* ---- Show results ---- */
function showResults(data) {
    const resultsDiv = document.getElementById('results');
    const { prediction, probability, risk_level } = data;

    // Risk config
    const cfgMap = {
        Low: {
            headline: '💚 Your Heart Looks Healthy!',
            message: 'Great news! Based on the parameters you provided, your risk of heart disease appears to be low. Keep maintaining your healthy lifestyle and schedule regular check-ups.',
            badgeClass: 'badge-low',
            cardClass: 'risk-low',
            tipEmoji: '✅',
        },
        Moderate: {
            headline: '🟡 Moderate Risk Detected',
            message: 'Your assessment shows a moderate risk level. This is a good time to consult with a healthcare professional and review your lifestyle habits, diet, and exercise routine.',
            badgeClass: 'badge-moderate',
            cardClass: 'risk-moderate',
            tipEmoji: '⚠️',
        },
        High: {
            headline: '🔴 High Risk — Act Now',
            message: 'Your results suggest a higher risk of heart disease. Please consult a cardiologist as soon as possible. Early intervention can make a significant difference.',
            badgeClass: 'badge-high',
            cardClass: 'risk-high',
            tipEmoji: '🚨',
        }
    };

    const cfg = cfgMap[risk_level] || cfgMap.High;

    // Populate dynamic fields
    document.getElementById('riskBadge').textContent = risk_level + ' Risk';
    document.getElementById('riskBadge').className = `risk-level-badge ${cfg.badgeClass}`;
    document.getElementById('resultHeadline').textContent = cfg.headline;
    document.getElementById('resultMessage').textContent = cfg.message;

    // Result card colour
    const card = document.getElementById('resultCard');
    card.className = `result-card ${cfg.cardClass}`;

    // Draw gauge
    const canvas = document.getElementById('gaugeCanvas');
    drawGauge(canvas, probability, risk_level);

    // Probability bar
    const barFill = document.getElementById('probBarFill');
    barFill.className = `prob-bar-fill ${risk_level.toLowerCase()}`;
    document.getElementById('probPct').textContent = `${probability}%`;
    animateBar(barFill, probability);

    // Show panel with animation
    resultsDiv.style.display = 'block';
    requestAnimationFrame(() => {
        resultsDiv.classList.add('visible');
    });

    // Scroll to results
    setTimeout(() => {
        resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

/* ---- Form submission ---- */
async function handleSubmit(e) {
    e.preventDefault();

    const errorMsg = document.getElementById('errorMsg');
    errorMsg.style.display = 'none';

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.classList.add('loading');

    // Collect form values
    const getValue = id => parseFloat(document.getElementById(id).value);

    const payload = {
        age: getValue('age'),
        sex: getValue('sex'),
        cp: getValue('cp'),
        trestbps: getValue('trestbps'),
        chol: getValue('chol'),
        fbs: getValue('fbs'),
        restecg: getValue('restecg'),
        thalach: getValue('thalach'),
        exang: getValue('exang'),
        oldpeak: getValue('oldpeak'),
        slope: getValue('slope'),
        ca: getValue('ca'),
        thal: getValue('thal'),
    };

    // Comprehensive validation — check all numeric fields
    const fieldLabels = {
        age: 'Age',
        sex: 'Sex',
        cp: 'Chest Pain Type',
        trestbps: 'Resting Blood Pressure',
        chol: 'Serum Cholesterol',
        fbs: 'Fasting Blood Sugar',
        restecg: 'Resting ECG',
        thalach: 'Max Heart Rate',
        exang: 'Exercise Angina',
        oldpeak: 'ST Depression',
        slope: 'ST Slope',
        ca: 'Major Vessels',
        thal: 'Thalassemia',
    };

    const invalidFields = [];
    for (const [key, label] of Object.entries(fieldLabels)) {
        const val = payload[key];
        if (isNaN(val) || val === null) {
            invalidFields.push(label);
        }
    }
    // Extra range checks
    if (!isNaN(payload.trestbps) && payload.trestbps <= 0) invalidFields.push('Blood Pressure (must be > 0)');
    if (!isNaN(payload.chol) && payload.chol <= 0) invalidFields.push('Cholesterol (must be > 0)');

    if (invalidFields.length) {
        errorMsg.textContent = `⚠️ Please fill in the following fields: ${invalidFields.join(', ')}`;
        errorMsg.style.display = 'block';
        errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        submitBtn.classList.remove('loading');
        return;
    }

    try {
        const res = await fetch('/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (data.error) {
            throw new Error(data.error);
        }

        showResults(data);

    } catch (err) {
        errorMsg.textContent = `Error: ${err.message}`;
        errorMsg.style.display = 'block';
    } finally {
        submitBtn.classList.remove('loading');
    }
}

/* ---- Reset form to default values ---- */
function resetForm() {
    // Reset number inputs
    document.getElementById('trestbps').value = 130;
    document.getElementById('chol').value = 240;
    document.getElementById('oldpeak').value = 1.0;

    // Reset sliders
    const ageSlider = document.getElementById('ageSlider');
    const thalachSlider = document.getElementById('thalachSlider');
    ageSlider.value = 54;
    thalachSlider.value = 150;
    ageSlider.dispatchEvent(new Event('input'));
    thalachSlider.dispatchEvent(new Event('input'));
    document.getElementById('age').value = 54;
    document.getElementById('thalach').value = 150;

    // Reset toggle groups — click first button in each
    ['sexToggle', 'fbsToggle', 'exangToggle'].forEach(groupId => {
        const group = document.getElementById(groupId);
        const firstBtn = group.querySelector('.toggle-btn');
        if (firstBtn) firstBtn.click();
    });

    // Reset radio card groups — click first card in each
    ['cpGroup', 'restecgGroup', 'slopeGroup', 'caGroup', 'thalGroup'].forEach(groupId => {
        const group = document.getElementById(groupId);
        const firstCard = group.querySelector('.radio-card');
        if (firstCard) firstCard.click();
    });

    // Hide error message
    const errorMsg = document.getElementById('errorMsg');
    errorMsg.style.display = 'none';
}

/* ---- Retake assessment ---- */
function retakeAssessment() {
    const resultsDiv = document.getElementById('results');
    resultsDiv.classList.remove('visible');
    setTimeout(() => {
        resultsDiv.style.display = 'none';
    }, 600);

    // Reset all form fields to defaults
    resetForm();

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---- Init on DOMContentLoaded ---- */
document.addEventListener('DOMContentLoaded', () => {
    // Sliders
    initSlider('ageSlider', 'ageValue', 20, 90);
    initSlider('thalachSlider', 'thalachValue', 60, 220);

    // Toggles (binary fields)
    initToggle('sexToggle', 'sex');
    initToggle('fbsToggle', 'fbs');
    initToggle('exangToggle', 'exang');

    // Radio card groups
    initRadioCards('cpGroup', 'cp');
    initRadioCards('restecgGroup', 'restecg');
    initRadioCards('slopeGroup', 'slope');
    initRadioCards('caGroup', 'ca');
    initRadioCards('thalGroup', 'thal');

    // Form submission
    document.getElementById('heartForm').addEventListener('submit', handleSubmit);

    // Retake button
    document.getElementById('retakeBtn').addEventListener('click', retakeAssessment);
});
