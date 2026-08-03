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
    ikuti = Market.objects.get(name='Ikuti')
    sido = Market.objects.get(name='Sido')
    sokomatola = Market.objects.get(name='Sokomatola')
    nzovwe = Market.objects.get(name='Nzovwe')
    magorofani = Market.objects.get(name='Magorofani')
    iganjo = Market.objects.get(name='Iganjo')

    # Maize: 680-880 TZS/kg, Rice: 1850-2000 TZS/kg
    base_prices = {
        (maize.id, central.id): 700,
        (maize.id, soweto.id): 720,
        (maize.id, kariakoo.id): 730,
        (maize.id, ikuti.id): 690,
        (maize.id, sido.id): 710,
        (maize.id, sokomatola.id): 740,
        (maize.id, nzovwe.id): 700,
        (maize.id, magorofani.id): 695,
        (maize.id, iganjo.id): 685,
        (rice.id, central.id): 1900,
        (rice.id, soweto.id): 1880,
        (rice.id, kariakoo.id): 1920,
        (rice.id, ikuti.id): 1870,
        (rice.id, sido.id): 1890,
        (rice.id, sokomatola.id): 1910,
        (rice.id, nzovwe.id): 1885,
        (rice.id, magorofani.id): 1895,
        (rice.id, iganjo.id): 1875,
    }

    # Min/Max ranges per crop
    price_ranges = {
        maize.id: (680, 880),
        rice.id: (1850, 2000),
    }

    crops = [maize, rice]
    markets = [central, soweto, kariakoo, ikuti, sido, sokomatola, nzovwe, magorofani, iganjo]
    start_date = date(2023, 1, 1)
    records_created = 0

    for crop in crops:
        min_price, max_price = price_ranges[crop.id]
        for market in markets:
            base = base_prices[(crop.id, market.id)]
            for week in range(196):
                record_date = start_date + timedelta(weeks=week)
                fluctuation = random.uniform(-0.03, 0.05)
                trend = week * 0.15
                price = base + trend + (base * fluctuation)
                price = max(min_price, min(max_price, round(price, 2)))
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