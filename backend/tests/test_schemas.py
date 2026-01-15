"""
Tests for validation schemas
"""
import pytest
from pydantic import ValidationError
from schemas import UserCreate, ApplicationCreate, AppointmentCreate, PaymentCreate
from datetime import datetime, timedelta

def test_user_create_valid():
    """Test valid user creation schema"""
    user = UserCreate(
        email="test@example.com",
        password="SecurePass123",
        full_name="Test User",
        phone="+1234567890"
    )
    assert user.email == "test@example.com"
    assert user.full_name == "Test User"

def test_user_create_weak_password():
    """Test user creation with weak password"""
    with pytest.raises(ValidationError) as exc_info:
        UserCreate(
            email="test@example.com",
            password="weak",
            full_name="Test User"
        )
    errors = exc_info.value.errors()
    assert any("Password must be at least 8 characters" in str(error) for error in errors)

def test_user_create_invalid_name():
    """Test user creation with invalid name"""
    with pytest.raises(ValidationError):
        UserCreate(
            email="test@example.com",
            password="SecurePass123",
            full_name="Test123"  # Contains numbers
        )

def test_application_create_valid():
    """Test valid application creation"""
    app = ApplicationCreate(
        full_name="John Doe",
        date_of_birth="1990-01-15",
        place_of_birth="New York",
        gender="Male",
        marital_status="Single",
        address="123 Main Street, Apartment 4B",
        city="New York",
        state="New York",
        pincode="100001",
        father_name="Robert Doe",
        mother_name="Jane Doe",
        passport_type="Normal"
    )
    assert app.full_name == "John Doe"
    assert app.gender == "Male"

def test_application_invalid_gender():
    """Test application with invalid gender"""
    with pytest.raises(ValidationError):
        ApplicationCreate(
            full_name="John Doe",
            date_of_birth="1990-01-15",
            place_of_birth="New York",
            gender="Invalid",  # Should be Male/Female/Other
            marital_status="Single",
            address="123 Main Street, Long Address",
            city="New York",
            state="New York",
            pincode="100001",
            father_name="Robert Doe",
            mother_name="Jane Doe",
            passport_type="Normal"
        )

def test_application_invalid_pincode():
    """Test application with invalid pincode"""
    with pytest.raises(ValidationError):
        ApplicationCreate(
            full_name="John Doe",
            date_of_birth="1990-01-15",
            place_of_birth="New York",
            gender="Male",
            marital_status="Single",
            address="123 Main Street, Long Address",
            city="New York",
            state="New York",
            pincode="12345",  # Should be 6 digits
            father_name="Robert Doe",
            mother_name="Jane Doe",
            passport_type="Normal"
        )

def test_appointment_create_valid():
    """Test valid appointment creation"""
    future_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")
    appointment = AppointmentCreate(
        psk_center="PSK Mumbai",
        appointment_date=future_date,
        time_slot="10:00-11:00"
    )
    assert appointment.psk_center == "PSK Mumbai"

def test_appointment_past_date():
    """Test appointment with past date"""
    past_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
    with pytest.raises(ValidationError) as exc_info:
        AppointmentCreate(
            psk_center="PSK Mumbai",
            appointment_date=past_date,
            time_slot="10:00-11:00"
        )
    errors = exc_info.value.errors()
    assert any("past" in str(error).lower() for error in errors)

def test_payment_create_valid():
    """Test valid payment creation"""
    payment = PaymentCreate(
        amount=1500.00,
        payment_method="Credit Card"
    )
    assert payment.amount == 1500.00

def test_payment_invalid_amount():
    """Test payment with invalid amount"""
    with pytest.raises(ValidationError):
        PaymentCreate(
            amount=-100,  # Negative amount
            payment_method="Credit Card"
        )
