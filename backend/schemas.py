from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import datetime
import re

# User Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72, description="Password must be 8-72 characters")
    full_name: str = Field(..., min_length=2, max_length=100)
    phone: Optional[str] = Field(None, pattern=r"^\+?[1-9]\d{9,14}$")
    
    @field_validator('full_name')
    @classmethod
    def validate_full_name(cls, v):
        if not v or not v.strip():
            raise ValueError('Full name cannot be empty')
        if not re.match(r'^[a-zA-Z\s.]+$', v):
            raise ValueError('Full name can only contain letters, spaces, and dots')
        return v.strip()
    
    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if len(v) > 72:
            raise ValueError('Password cannot exceed 72 characters (bcrypt limitation)')
        if len(v.encode('utf-8')) > 72:
            raise ValueError('Password is too long when encoded (max 72 bytes)')
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    phone: Optional[str]
    role: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Application Schemas
class ApplicationCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    date_of_birth: str = Field(..., pattern=r'^\d{4}-\d{2}-\d{2}$', description="Format: YYYY-MM-DD")
    place_of_birth: str = Field(..., min_length=2, max_length=100)
    gender: str = Field(..., pattern=r'^(Male|Female|Other)$')
    marital_status: str = Field(..., pattern=r'^(Single|Married|Divorced|Widowed)$')
    address: str = Field(..., min_length=10, max_length=500)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    pincode: str = Field(..., pattern=r'^\d{6}$', description="6-digit pincode")
    father_name: str = Field(..., min_length=2, max_length=100)
    mother_name: str = Field(..., min_length=2, max_length=100)
    passport_type: str = Field(..., pattern=r'^(Normal|Tatkal|Diplomatic|Official)$')
    
    @field_validator('full_name', 'father_name', 'mother_name', 'place_of_birth', 'city', 'state')
    @classmethod
    def validate_name_fields(cls, v):
        if not v or not v.strip():
            raise ValueError('Field cannot be empty')
        if not re.match(r'^[a-zA-Z\s.]+$', v):
            raise ValueError('Field can only contain letters, spaces, and dots')
        return v.strip()
    
    @field_validator('date_of_birth')
    @classmethod
    def validate_dob(cls, v):
        try:
            dob = datetime.strptime(v, '%Y-%m-%d')
            age = (datetime.now() - dob).days / 365.25
            if age < 0:
                raise ValueError('Date of birth cannot be in the future')
            if age > 120:
                raise ValueError('Invalid date of birth')
            if age < 18:
                raise ValueError('Applicant must be at least 18 years old')
        except ValueError as e:
            if 'does not match format' in str(e):
                raise ValueError('Date must be in YYYY-MM-DD format')
            raise
        return v

class ApplicationUpdate(BaseModel):
    full_name: Optional[str] = None
    date_of_birth: Optional[str] = None
    place_of_birth: Optional[str] = None
    gender: Optional[str] = None
    marital_status: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    father_name: Optional[str] = None
    mother_name: Optional[str] = None
    passport_type: Optional[str] = None

class ApplicationResponse(BaseModel):
    id: str
    user_id: str
    application_number: Optional[str]
    full_name: str
    date_of_birth: Optional[datetime] = None
    place_of_birth: Optional[str] = None
    gender: Optional[str] = None
    marital_status: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    father_name: Optional[str] = None
    mother_name: Optional[str] = None
    passport_type: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Document Schemas
class DocumentResponse(BaseModel):
    id: str
    application_id: str
    document_type: str
    file_name: str
    file_path: str
    file_size: Optional[int]
    uploaded_at: datetime
    
    class Config:
        from_attributes = True

# Appointment Schemas
class AppointmentCreate(BaseModel):
    psk_center: str = Field(..., min_length=3, max_length=200)
    appointment_date: str = Field(..., pattern=r'^\d{4}-\d{2}-\d{2}$', description="Format: YYYY-MM-DD")
    time_slot: str = Field(..., pattern=r'^\d{2}:\d{2}-\d{2}:\d{2}$', description="Format: HH:MM-HH:MM")
    
    @field_validator('appointment_date')
    @classmethod
    def validate_appointment_date(cls, v):
        try:
            appt_date = datetime.strptime(v, '%Y-%m-%d')
            if appt_date.date() < datetime.now().date():
                raise ValueError('Appointment date cannot be in the past')
            if (appt_date.date() - datetime.now().date()).days > 90:
                raise ValueError('Appointment date cannot be more than 90 days in the future')
        except ValueError as e:
            if 'does not match format' in str(e):
                raise ValueError('Date must be in YYYY-MM-DD format')
            raise
        return v

class AppointmentResponse(BaseModel):
    id: str
    application_id: str
    psk_center: str
    appointment_date: datetime
    time_slot: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Payment Schemas
class PaymentCreate(BaseModel):
    amount: float = Field(..., gt=0, le=100000, description="Amount must be between 0 and 100000")
    payment_method: Optional[str] = Field("Credit Card", pattern=r'^(Credit Card|Debit Card|UPI|Net Banking|Mock Payment)$')

class PaymentResponse(BaseModel):
    id: str
    application_id: str
    amount: float
    transaction_id: str
    status: str
    payment_date: datetime
    
    class Config:
        from_attributes = True

# Verification Schemas
class VerificationUpdate(BaseModel):
    psk_verified: Optional[str] = None
    psk_remarks: Optional[str] = None
    police_verified: Optional[str] = None
    police_remarks: Optional[str] = None

class VerificationResponse(BaseModel):
    id: str
    application_id: str
    psk_verified: str
    psk_remarks: Optional[str]
    police_verified: str
    police_remarks: Optional[str]
    
    class Config:
        from_attributes = True

# Passport Schemas
class PassportResponse(BaseModel):
    id: str
    application_id: str
    passport_number: str
    issue_date: datetime
    expiry_date: Optional[datetime]
    courier_name: Optional[str]
    tracking_id: Optional[str]
    delivery_status: str
    
    class Config:
        from_attributes = True

# Notification Schemas
class NotificationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    message: str
    is_read: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Status Update Schema
class StatusUpdate(BaseModel):
    status: str
