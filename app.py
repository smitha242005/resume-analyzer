from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import pickle
import re
import os
from nltk.corpus import stopwords
import nltk

nltk.download('stopwords', quiet=True)

app = Flask(__name__)
CORS(app)

# ── Load Model Files ──────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'resume_model.pkl')
TFIDF_PATH = os.path.join(BASE_DIR, 'tfidf.pkl')
LE_PATH    = os.path.join(BASE_DIR, 'label_encoder.pkl')

model = pickle.load(open(MODEL_PATH, 'rb'))
tfidf = pickle.load(open(TFIDF_PATH, 'rb'))
le    = pickle.load(open(LE_PATH,    'rb'))

print("✅ Model loaded successfully!")
print("✅ Categories:", list(le.classes_))

# ── Text Cleaning ─────────────────────────────────────────
def clean(text):
    text = re.sub(r'http\S+|@\S+|[^\w\s]|\d+', ' ', str(text)).lower()
    stop = set(stopwords.words('english'))
    return ' '.join([w for w in text.split() if w not in stop and len(w) > 2])

# ── Routes ────────────────────────────────────────────────
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data        = request.get_json()
        resume_text = data.get('resume_text', '')

        if len(resume_text.strip()) < 50:
            return jsonify({'error': 'Resume text too short'}), 400

        # Clean & vectorize
        cleaned = clean(resume_text)
        vec     = tfidf.transform([cleaned])

        # Predict
        pred       = model.predict(vec)
        proba      = model.predict_proba(vec)[0]
        category   = le.inverse_transform(pred)[0]
        confidence = round(float(max(proba)) * 100, 1)

        # All dept scores
        all_scores = {}
        for i, cls in enumerate(le.classes_):
            all_scores[cls] = round(float(proba[i]) * 100, 1)

        # Sort by score
        sorted_scores = dict(sorted(all_scores.items(), key=lambda x: x[1], reverse=True))

        return jsonify({
            'success'    : True,
            'category'   : category,
            'confidence' : confidence,
            'all_scores' : sorted_scores,
            'model_info' : {
                'algorithm' : 'Random Forest + TF-IDF',
                'accuracy'  : '75.25%',
                'dataset'   : '2484 resumes, 24 categories'
            }
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/batch_predict', methods=['POST'])
def batch_predict():
    try:
        data       = request.get_json()
        candidates = data.get('candidates', [])

        if not candidates:
            return jsonify({'error': 'No candidates provided'}), 400

        results = []
        for c in candidates:
            name        = c.get('name', 'Unknown')
            resume_text = c.get('text', '')
            cleaned     = clean(resume_text)
            vec         = tfidf.transform([cleaned])
            pred        = model.predict(vec)
            proba       = model.predict_proba(vec)[0]
            category    = le.inverse_transform(pred)[0]
            confidence  = round(float(max(proba)) * 100, 1)
            results.append({
                'name'      : name,
                'category'  : category,
                'confidence': confidence
            })

        # Sort by confidence
        results.sort(key=lambda x: x['confidence'], reverse=True)

        return jsonify({'success': True, 'results': results})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)