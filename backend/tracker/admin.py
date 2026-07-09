from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Crop, Market, PriceRecord, PricePrediction


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'role', 'phone', 'location', 'is_staff')
    list_filter = ('role', 'is_staff', 'is_active')
    fieldsets = UserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('role', 'phone', 'location')}),
    )


@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ('name', 'unit', 'description')
    search_fields = ('name',)


@admin.register(Market)
class MarketAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'region')
    search_fields = ('name', 'location')


@admin.register(PriceRecord)
class PriceRecordAdmin(admin.ModelAdmin):
    list_display = ('crop', 'market', 'price', 'date', 'recorded_by')
    list_filter = ('crop', 'market', 'date')
    search_fields = ('crop__name', 'market__name')


@admin.register(PricePrediction)
class PricePredictionAdmin(admin.ModelAdmin):
    list_display = ('crop', 'market', 'predicted_price', 'prediction_date')
    list_filter = ('crop', 'market')
    search_fields = ('crop__name', 'market__name')