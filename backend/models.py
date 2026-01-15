from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    APPLICANT = "applicant"
    PSK_OFFICER = "psk_officer"
    POLICE_OFFICER = "police_officer"
    ADMIN = "admin"

class ApplicationStatus(str, Enum):
    DRAFT = "Draft"
    SUBMITTED = "Submitted"
    DOCUMENTS_UPLOADED = "Documents Uploaded"
    APPOINTMENT_BOOKED = "Appointment Booked"
    PAYMENT_COMPLETED = "Payment Completed"
    PSK_VERIFIED = "PSK Verified"
    POLICE_VERIFIED = "Police Verified"
    APPROVED = "Approved"
    REJECTED = "Rejected"
    PASSPORT_GENERATED = "Passport Generated"
    DISPATCHED = "Dispatched"

class User(Document):
    email: str = Field(unique=True, index=True)
    password_hash: str
    full_name: str
    phone: Optional[str] = None
    role: UserRole = UserRole.APPLICANT
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "users"

class Application(Document):
    user_id: str
    application_number: Optional[str] = Field(unique=True, index=True)
    
    # Personal Details
    full_name: str
    date_of_birth: Optional[datetime] = None
    place_of_birth: Optional[str] = None
    gender: Optional[str] = None
    marital_status: Optional[str] = None
    
    # Address Details
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    
    # Other Details
    father_name: Optional[str] = None
    mother_name: Optional[str] = None
    passport_type: Optional[str] = None
    
    # Status
    status: ApplicationStatus = ApplicationStatus.DRAFT
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "applications"

class ApplicationDocument(Document):
    application_id: str
    document_type: str
    file_name: str
    file_path: str
    file_size: Optional[int] = None
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "documents"

class Appointment(Document):
    application_id: str
    psk_center: str
    appointment_date: datetime
    time_slot: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "appointments"

class Payment(Document):
    application_id: str
    amount: float
    payment_method: str = "Mock Payment"
    transaction_id: str = Field(unique=True)
    status: str = "Success"
    payment_date: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "payments"

class Verification(Document):
    application_id: str
    
    # PSK Verification
    psk_verified: str = "Pending"
    psk_officer_id: Optional[str] = None
    psk_remarks: Optional[str] = None
    psk_verified_at: Optional[datetime] = None
    
    # Police Verification
    police_verified: str = "Pending"
    police_officer_id: Optional[str] = None
    police_remarks: Optional[str] = None
    police_verified_at: Optional[datetime] = None
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "verifications"

class Passport(Document):
    application_id: str
    passport_number: str = Field(unique=True, index=True)
    issue_date: datetime = Field(default_factory=datetime.utcnow)
    expiry_date: Optional[datetime] = None
    
    # Dispatch Details
    courier_name: Optional[str] = None
    tracking_id: Optional[str] = None
    dispatch_date: Optional[datetime] = None
    delivery_status: str = "Processing"
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "passports"

class Notification(Document):
    user_id: str
    title: str
    message: str
    is_read: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "notifications"

