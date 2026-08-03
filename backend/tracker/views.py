import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'ml')))
from predictor import predict_prices

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import login
from django.utils import timezone
from .models import User, Crop, Market, PriceRecord, PricePrediction, PasswordResetRequest
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    CropSerializer, MarketSerializer,
    PriceRecordSerializer, PricePredictionSerializer,
    PasswordResetRequestSerializer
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
        weeks_ahead = int(request.query_params.get('weeks', 12))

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


# User Management Views
class UserListView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]


class UserDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]


class UserCreateView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class ResetUserPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            new_password = request.data.get('new_password')
            if not new_password or len(new_password) < 8:
                return Response(
                    {'error': 'Password must be at least 8 characters.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.set_password(new_password)
            user.save()
            return Response({'message': f'Password for {user.username} reset successfully.'})
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


# Password Reset Request Views
class RequestPasswordResetView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        if not username:
            return Response(
                {'error': 'Username is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            user = User.objects.get(username=username)
            if not PasswordResetRequest.objects.filter(user=user, status='pending').exists():
                PasswordResetRequest.objects.create(user=user)
            return Response({'message': 'Reset request submitted. Please contact your administrator.'})
        except User.DoesNotExist:
            return Response(
                {'error': 'Username not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class PasswordResetRequestListView(generics.ListAPIView):
    serializer_class = PasswordResetRequestSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return PasswordResetRequest.objects.filter(status='pending').order_by('-requested_at')


class CompletePasswordResetView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        try:
            reset_request = PasswordResetRequest.objects.get(pk=pk)
            new_password = request.data.get('new_password')
            if not new_password or len(new_password) < 8:
                return Response(
                    {'error': 'Password must be at least 8 characters.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            reset_request.user.set_password(new_password)
            reset_request.user.save()
            reset_request.status = 'completed'
            reset_request.completed_at = timezone.now()
            reset_request.notification_seen = False
            reset_request.save()
            return Response({'message': f'Password for {reset_request.user.username} reset successfully.'})
        except PasswordResetRequest.DoesNotExist:
            return Response({'error': 'Request not found.'}, status=status.HTTP_404_NOT_FOUND)


class CheckPasswordResetNotificationView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            reset = PasswordResetRequest.objects.filter(
                user_id=pk,
                status='completed',
                notification_seen=False
            ).latest('completed_at')
            return Response({'has_notification': True, 'reset_id': reset.id})
        except PasswordResetRequest.DoesNotExist:
            return Response({'has_notification': False})


class DismissPasswordResetNotificationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        try:
            reset = PasswordResetRequest.objects.get(pk=pk)
            reset.notification_seen = True
            reset.save()
            return Response({'message': 'Notification dismissed.'})
        except PasswordResetRequest.DoesNotExist:
            return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)