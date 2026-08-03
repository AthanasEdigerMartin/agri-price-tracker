from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', views.LoginView.as_view(), name='login'),
    path('auth/profile/', views.ProfileView.as_view(), name='profile'),

    # Crops
    path('crops/', views.CropListView.as_view(), name='crop-list'),
    path('crops/<int:pk>/', views.CropDetailView.as_view(), name='crop-detail'),

    # Markets
    path('markets/', views.MarketListView.as_view(), name='market-list'),
    path('markets/<int:pk>/', views.MarketDetailView.as_view(), name='market-detail'),

    # Price Records
    path('prices/', views.PriceRecordListView.as_view(), name='price-list'),
    path('prices/<int:pk>/', views.PriceRecordDetailView.as_view(), name='price-detail'),

    # Predictions
    path('predictions/', views.PricePredictionListView.as_view(), name='prediction-list'),
    path('predictions/<int:pk>/', views.PricePredictionDetailView.as_view(), name='prediction-detail'),

    # ML Prediction
    path('predict/', views.RunPredictionView.as_view(), name='run-prediction'),

    # User Management
    path('users/', views.UserListView.as_view(), name='user-list'),
    path('users/create/', views.UserCreateView.as_view(), name='user-create'),
    path('users/<int:pk>/', views.UserDetailView.as_view(), name='user-detail'),
    path('users/<int:pk>/reset-password/', views.ResetUserPasswordView.as_view(), name='reset-password'),
    path('users/<int:pk>/check-notification/', views.CheckPasswordResetNotificationView.as_view(), name='check-notification'),

    # Password Reset Requests
    path('request-password-reset/', views.RequestPasswordResetView.as_view(), name='request-reset'),
    path('password-reset-requests/', views.PasswordResetRequestListView.as_view(), name='reset-requests'),
    path('password-reset-requests/<int:pk>/complete/', views.CompletePasswordResetView.as_view(), name='complete-reset'),
    path('password-reset-requests/<int:pk>/dismiss/', views.DismissPasswordResetNotificationView.as_view(), name='dismiss-notification'),
]