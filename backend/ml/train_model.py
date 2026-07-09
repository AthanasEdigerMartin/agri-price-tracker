import os
import django
import sys
import pickle
import numpy as np

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from tracker.models import Crop, Market, PriceRecord
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score


def train_model():
    crops = Crop.objects.all()
    markets = Market.objects.all()

    models_dir = os.path.join(os.path.dirname(__file__), 'models')
    os.makedirs(models_dir, exist_ok=True)

    for crop in crops:
        for market in markets:
            records = PriceRecord.objects.filter(
                crop=crop, market=market
            ).order_by('date')

            if records.count() < 10:
                print(f"Not enough data for {crop.name} at {market.name}, skipping.")
                continue

            # Prepare features: use week number as feature
            prices = []
            weeks = []
            base_date = records.first().date

            for i, record in enumerate(records):
                delta = (record.date - base_date).days // 7
                weeks.append([delta])
                prices.append(float(record.price))

            X = np.array(weeks)
            y = np.array(prices)

            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )

            model = LinearRegression()
            model.fit(X_train, y_train)

            y_pred = model.predict(X_test)
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)

            print(f"{crop.name} at {market.name}:")
            print(f"  MAE: {mae:.2f} TZS | R² Score: {r2:.4f}")

            # Save model
            model_filename = f"{crop.name.lower()}_{market.name.lower().replace(' ', '_')}.pkl"
            model_path = os.path.join(models_dir, model_filename)
            with open(model_path, 'wb') as f:
                pickle.dump({
                    'model': model,
                    'base_date': base_date,
                    'crop_id': crop.id,
                    'market_id': market.id,
                }, f)
            print(f"  Model saved: {model_filename}")

    print("\nAll models trained and saved successfully!")


if __name__ == '__main__':
    train_model()