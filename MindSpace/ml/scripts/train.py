import sys
import json
import os
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import LinearSVC
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import accuracy_score, classification_report
from sklearn.pipeline import Pipeline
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

TRAINING_DATA = [
    ("I feel so happy today, everything is going great!", "happy"),
    ("I'm so grateful for my family and friends", "happy"),
    ("What a wonderful day! I got promoted!", "happy"),
    ("I had an amazing time at the party", "happy"),
    ("Feeling joyful and blessed today", "happy"),
    ("I can't stop smiling, today was perfect", "happy"),
    ("I feel content and at peace with everything", "calm"),
    ("The sunset was beautiful, feeling relaxed", "calm"),
    ("Meditation session left me feeling serene", "calm"),
    ("I feel balanced and centered today", "calm"),
    ("Deep breathing helped me feel calm", "calm"),
    ("Nature walk made me feel peaceful", "calm"),
    ("It was an okay day, nothing special happened", "neutral"),
    ("Just a regular day, nothing notable", "neutral"),
    ("Nothing much happened today", "neutral"),
    ("A typical day at work", "neutral"),
    ("Average day, some good some bad", "neutral"),
    ("Went through my routine today", "neutral"),
    ("I'm so sad about what happened", "sad"),
    ("Feeling down and hopeless today", "sad"),
    ("I cried today because I missed home", "sad"),
    ("Everything feels wrong and I can't fix it", "sad"),
    ("Feeling lonely and isolated", "sad"),
    ("Lost someone dear to me today", "sad"),
    ("I'm furious about the unfair treatment", "angry"),
    ("Can't believe they betrayed my trust!", "angry"),
    ("So frustrated with this situation", "angry"),
    ("Angry at myself for making that mistake", "angry"),
    ("The injustice makes my blood boil", "angry"),
    ("I'm outraged by what happened", "angry"),
    ("I'm worried about my exam results", "anxiety"),
    ("My heart races whenever I think about it", "anxiety"),
    ("Feeling anxious about the future", "anxiety"),
    ("Can't stop worrying about everything", "anxiety"),
    ("Nervous about the interview tomorrow", "anxiety"),
    ("Overthinking is keeping me up at night", "anxiety"),
    ("I'm excited about the new project!", "excited"),
    ("Can't wait for the trip to start!", "excited"),
    ("Feeling thrilled about the opportunity", "excited"),
    ("So pumped up for the competition!", "excited"),
    ("Anticipation is building up inside me", "excited"),
    ("This is going to be amazing!", "excited"),
    ("I feel scared of what might happen", "fear"),
    ("Afraid of failing the test", "fear"),
    ("Terror struck my heart when I heard the news", "fear"),
    ("Fear of the unknown is overwhelming", "fear"),
    ("Scared of losing the people I love", "fear"),
    ("I'm so tired I can barely keep my eyes open", "tired"),
    ("Exhausted after a long day at work", "tired"),
    ("Feeling drained and fatigued", "tired"),
    ("So sleepy but I have too much to do", "tired"),
    ("Burnout is hitting hard today", "tired"),
    ("Barely had any rest last night", "tired"),
]

EMOTION_MAP = {v: k for k, v in EMOTIONS.items()}


def train_model():
    texts = [item[0] for item in TRAINING_DATA]
    labels = [EMOTION_MAP[item[1]] for item in TRAINING_DATA]

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    models = {
        'logistic_regression': Pipeline([
            ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
            ('clf', LogisticRegression(max_iter=1000, random_state=42)),
        ]),
        'random_forest': Pipeline([
            ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
            ('clf', RandomForestClassifier(n_estimators=100, random_state=42)),
        ]),
        'linear_svc': Pipeline([
            ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
            ('clf', LinearSVC(max_iter=1000, random_state=42)),
        ]),
        'naive_bayes': Pipeline([
            ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
            ('clf', MultinomialNB()),
        ]),
    }

    best_accuracy = 0
    best_model = None
    best_name = None

    for name, model in models.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        print(f"{name}: {accuracy:.4f}")

        if accuracy > best_accuracy:
            best_accuracy = accuracy
            best_model = model
            best_name = name

    print(f"\nBest model: {best_name} with accuracy {best_accuracy:.4f}")

    models_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
    os.makedirs(models_dir, exist_ok=True)

    joblib.dump(best_model, os.path.join(models_dir, 'emotion_model.pkl'))
    joblib.dump(EMOTIONS, os.path.join(models_dir, 'emotion_labels.pkl'))

    print("Model saved successfully!")


if __name__ == '__main__':
    train_model()
