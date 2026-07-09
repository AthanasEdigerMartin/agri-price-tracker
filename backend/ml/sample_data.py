import os
import django
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from tracker.models import Crop, Market, PriceRecord
from datetime import date, timedelta
import random

def generate_sample_data():
    maize = Crop.objects.get(name='Maize')
    rice = Crop.objects.get(name='Rice')
    central = Market.objects.get(name='Mbeya Central Market')
    soweto = Market.objects.get(name='Soweto Market')
    kariakoo = Market.objects.get(name='Kariakoo Mbeya')

    crops = [maize, rice]
    markets = [central, soweto, kariakoo]

    # Base prices per crop per market (TZS per kg)
    base_prices = {
        (maize.id, central.id): 600,
        (maize.id, soweto.id): 700,
        (maize.id, kariakoo.id): 720,
        (rice.id, central.id): 2200,
        (rice.id, soweto.id): 2150,
        (rice.id, kariakoo.id): 2250,
    }

    start_date = date(2023, 1, 1)
    records_created = 0

    for crop in crops:
        for market in markets:
            base = base_prices[(crop.id, market.id)]
            for week in range(80):  # ~80 weeks of data
                record_date = start_date + timedelta(weeks=week)
                # Simulate realistic price fluctuation
                fluctuation = random.uniform(-0.08, 0.12)
                trend = week * 0.5  # slight upward trend over time
                price = round(base + trend + (base * fluctuation), 2)
                # Avoid duplicates
                if not PriceRecord.objects.filter(
                    crop=crop, market=market, date=record_date
                ).exists():
                    PriceRecord.objects.create(
                        crop=crop,
                        market=market,
                        price=price,
                        date=record_date,
                    )
                    records_created += 1

    print(f"Successfully created {records_created} price records.")

if __name__ == '__main__':
    generate_sample_data()