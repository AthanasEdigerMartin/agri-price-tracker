import os
import pickle
import numpy as np
from datetime import date


def get_model_path(crop_name, market_name):
    models_dir = os.path.join(os.path.dirname(__file__), 'models')
    filename = f"{crop_name.lower()}_{market_name.lower().replace(' ', '_')}.pkl"
    return os.path.join(models_dir, filename)


def predict_prices(crop_name, market_name, weeks_ahead=8):
    model_path = get_model_path(crop_name, market_name)

    if not os.path.exists(model_path):
        return None, f"No model found for {crop_name} at {market_name}"

    with open(model_path, 'rb') as f:
        data = pickle.load(f)

    model = data['model']
    base_date = data['base_date']

    today = date.today()
    current_week = (today - base_date).days // 7

    predictions = []
    for i in range(1, weeks_ahead + 1):
        future_week = current_week + i
        predicted_price = model.predict([[future_week]])[0]
        future_date = today + __import__('datetime').timedelta(weeks=i)
        predictions.append({
            'week': i,
            'date': future_date.strftime('%Y-%m-%d'),
            'predicted_price': round(float(predicted_price), 2),
        })

    return predictions, None