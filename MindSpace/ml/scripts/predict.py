import sys
import json
import os
import joblib

EMOTIONS = {
    0: 'sad',
    1: 'happy',
    2: 'angry',
    3: 'fear',
    4: 'anxiety',
    5: 'neutral',
    6: 'excited',
    7: 'calm',
    8: 'tired',
}

KEYWORD_EMOTION_MAP = {
    'happy': ['happy', 'glad', 'joy', 'wonderful', 'great', 'amazing', 'fantastic', 'smile', 'love', 'grateful', 'blessed', 'excited'],
    'sad': ['sad', 'depressed', 'lonely', 'cry', 'miss', 'lost', 'hopeless', 'down', 'heartbreak', 'pain'],
    'angry': ['angry', 'furious', 'rage', 'frustrated', 'annoyed', 'mad', 'outraged', 'betrayed', 'injustice'],
    'anxiety': ['anxious', 'worried', 'nervous', 'panic', 'scared', 'fear', 'overthinking', 'racing', 'dread'],
    'calm': ['calm', 'peaceful', 'relaxed', 'serene', 'balanced', 'centered', 'meditat', 'breathe'],
    'tired': ['tired', 'exhausted', 'fatigued', 'drained', 'sleepy', 'burnout', 'rest'],
    'excited': ['excited', 'thrilled', 'pumped', 'cant wait', 'anticipation', 'amazing', 'eager'],
    'neutral': ['okay', 'fine', 'regular', 'normal', 'nothing', 'typical', 'average', 'usual'],
    'fear': ['afraid', 'scared', 'terrified', 'frightened', 'fear', 'horror', 'dread'],
}


def keyword_predict(text):
    text_lower = text.lower()
    scores = {}
    for emotion, keywords in KEYWORD_EMOTION_MAP.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        scores[emotion] = score

    total = sum(scores.values())
    if total == 0:
        return 'neutral', 0.3

    best_emotion = max(scores, key=scores.get)
    confidence = scores[best_emotion] / total

    return best_emotion, round(min(confidence, 0.95), 4)


def predict(text):
    models_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
    model_path = os.path.join(models_dir, 'emotion_model.pkl')
    labels_path = os.path.join(models_dir, 'emotion_labels.pkl')

    if os.path.exists(model_path) and os.path.exists(labels_path):
        try:
            model = joblib.load(model_path)
            label_map = joblib.load(labels_path)

            prediction = model.predict([text])[0]
            confidence_scores = model.predict_proba([text])[0] if hasattr(model, 'predict_proba') else None

            emotion = label_map.get(prediction, 'neutral')
            confidence = round(float(max(confidence_scores)), 4) if confidence_scores is not None else 0.7

            return {
                'predictedEmotion': emotion,
                'confidence': confidence,
                'method': 'ml_model',
            }
        except Exception:
            pass

    emotion, confidence = keyword_predict(text)
    return {
        'predictedEmotion': emotion,
        'confidence': confidence,
        'method': 'keyword_fallback',
    }


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'No text provided'}))
        sys.exit(1)

    text = sys.argv[1]
    result = predict(text)
    print(json.dumps(result))
