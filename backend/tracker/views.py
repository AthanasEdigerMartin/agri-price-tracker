import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml'))
from predictor import predict_prices
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import login
from .models import User, Crop, Market, PriceRecord, PricePrediction
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    CropSerializer, MarketSerializer,
    PriceRecordSerializer, PricePredictionSerializer
)


# Auth Views
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            login(request, user)
            return Response({
                'user': UserSerializer(user).data,
                'message': 'Login successful'
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


# Crop Views
class CropListView(generics.ListCreateAPIView):
    queryset = Crop.objects.all()
    serializer_class = CropSerializer
    permission_classes = [AllowAny]


class CropDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Crop.objects.all()
    serializer_class = CropSerializer
    permission_classes = [AllowAny]


# Market Views
class MarketListView(generics.ListCreateAPIView):
    queryset = Market.objects.all()
    serializer_class = MarketSerializer
    permission_classes = [AllowAny]


class MarketDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Market.objects.all()
    serializer_class = MarketSerializer
    permission_classes = [AllowAny]


# Price Record Views
class PriceRecordListView(generics.ListCreateAPIView):
    serializer_class = PriceRecordSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = PriceRecord.objects.all().order_by('-date')
        crop_id = self.request.query_params.get('crop')
        market_id = self.request.query_params.get('market')
        if crop_id:
            queryset = queryset.filter(crop_id=crop_id)
        if market_id:
            queryset = queryset.filter(market_id=market_id)
        return queryset


class PriceRecordDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = PriceRecord.objects.all()
    serializer_class = PriceRecordSerializer
    permission_classes = [AllowAny]


# Price Prediction Views
class PricePredictionListView(generics.ListCreateAPIView):
    serializer_class = PricePredictionSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = PricePrediction.objects.all().order_by('prediction_date')
        crop_id = self.request.query_params.get('crop')
        market_id = self.request.query_params.get('market')
        if crop_id:
            queryset = queryset.filter(crop_id=crop_id)
        if market_id:
            queryset = queryset.filter(market_id=market_id)
        return queryset


class PricePredictionDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = PricePrediction.objects.all()
    serializer_class = PricePredictionSerializer
    permission_classes = [AllowAny]


# ML Prediction View
class RunPredictionView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        crop_name = request.query_params.get('crop')
        market_name = request.query_params.get('market')
        weeks_ahead = int(request.query_params.get('weeks', 8))

        if not crop_name or not market_name:
            return Response(
                {'error': 'Please provide crop and market parameters.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        predictions, error = predict_prices(crop_name, market_name, weeks_ahead)

        if error:
            return Response({'error': error}, status=status.HTTP_404_NOT_FOUND)

        return Response({
            'crop': crop_name,
            'market': market_name,
            'predictions': predictions
        })
