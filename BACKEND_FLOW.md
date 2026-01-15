# 🎯 Passport Automation System - Complete Backend Flow for Frontend Development

> **Last Updated**: 2026-01-14  
> **Backend Status**: ✅ Fully Functional  
> **Base URL**: http://127.0.0.1:8000  
> **API Docs**: http://127.0.0.1:8000/docs

---

# Passport Automation System - Complete Backend Flow

## 📁 Project Structure

```
backend/
├── main.py                          # FastAPI app entry point
├── database.py                      # MongoDB connection
├── models.py                        # Beanie ODM models (8 models)
├── schemas.py                       # Pydantic validation schemas
├── auth.py                          # JWT authentication & password hashing
├── uploads/                         # Document storage directory
└── routes/
    ├── auth_routes.py              # Registration & Login
    ├── application_routes.py       # Application CRUD
    ├── document_routes.py          # Document upload
    ├── appointment_routes.py       # Appointment booking
    ├── payment_routes.py           # Payment processing
    ├── verification_admin_routes.py # PSK/Police/Admin verification
    └── tracking_routes.py          # Tracking & Notifications
```

## 🗄️ Database Models (MongoDB Collections)

### 1. **User** (`users` collection)
```python
- email (unique, indexed)
- password_hash (bcrypt)
- full_name
- phone
- role: UserRole (applicant, psk_officer, police_officer, admin)
- created_at
```

### 2. **Application** (`applications` collection)
```python
- user_id
- application_number (unique, auto-generated: PA + timestamp)
- full_name, date_of_birth, place_of_birth
- gender, marital_status
- address, city, state, pincode
- father_name, mother_name
- passport_type
- status: ApplicationStatus (13 statuses)
- created_at, updated_at
```

### 3. **ApplicationDocument** (`documents` collection)
```python
- application_id
- document_type (photo, id_proof, address_proof, birth_certificate)
- file_path
- uploaded_at
```

### 4. **Appointment** (`appointments` collection)
```python
- application_id
- appointment_date
- time_slot
- psk_location
- status (Scheduled, Completed, Cancelled)
- created_at
```

### 5. **Payment** (`payments` collection)
```python
- application_id
- amount
- payment_method (Credit Card, Debit Card, Net Banking, UPI)
- transaction_id (unique, auto-generated)
- payment_status (Pending, Completed, Failed)
- payment_date
```

### 6. **Verification** (`verifications` collection)
```python
- application_id
# PSK Verification
- psk_verified (Pending/Approved/Rejected)
- psk_officer_id
- psk_remarks
- psk_verified_at
# Police Verification
- police_verified (Pending/Approved/Rejected)
- police_officer_id
- police_remarks
- police_verified_at
- created_at, updated_at
```

### 7. **Passport** (`passports` collection)
```python
- application_id
- passport_number (unique, 8-char alphanumeric)
- issue_date
- expiry_date (issue_date + 10 years)
- delivery_status (Processing, Dispatched, Delivered)
- courier_name (optional)
- tracking_id (optional)
- dispatch_date (optional)
```

### 8. **Notification** (`notifications` collection)
```python
- user_id
- title
- message
- is_read (default: False)
- created_at
```

## 🔐 Authentication & Authorization

### JWT Token System
```python
# Token Creation
- Subject (sub): user email
- Expiry (exp): 30 days from issue
- Algorithm: HS256
- Secret Key: from environment variable

# Password Hashing
- Algorithm: bcrypt (cost factor: 12)
- Library: passlib with bcrypt 4.0.1
```

### Role-Based Access Control (RBAC)
```
APPLICANT → Can access own applications, documents, appointments, payments
PSK_OFFICER → Can view/verify applications with status "Payment Completed"
POLICE_OFFICER → Can view/verify applications with status "PSK Verified"
ADMIN → Can approve applications with status "Police Verified"
```

## 🔄 Complete Application Workflow (13 Phases)

### **Phase 1-2: User Registration & Authentication**
```
POST /api/auth/register
├─ Input: email, password, full_name, phone
├─ Process: Hash password → Save to DB
└─ Output: User created message

POST /api/auth/login
├─ Input: email, password
├─ Process: Verify credentials → Generate JWT
└─ Output: access_token
```

### **Phase 3-6: Application Submission**
```
POST /api/applications (Create Draft)
├─ Input: Basic personal details
├─ Status: DRAFT
└─ Output: Application ID + application_number

PUT /api/applications/{id} (Update)
├─ Input: Complete personal details
├─ Process: Update application fields
└─ Output: Updated application

POST /api/applications/{id}/submit (Submit)
├─ Process: Validate all fields → Change status
├─ Status: DRAFT → SUBMITTED
└─ Notification: "Application submitted successfully"

GET /api/applications (List user's applications)
GET /api/applications/{id} (Get single application)
```

### **Phase 7-10: Document Upload**
```
POST /api/documents/upload
├─ Input: application_id, document_type, file
├─ Process: Save file to uploads/ → Store path in DB
├─ Status: SUBMITTED → DOCUMENTS_UPLOADED
└─ Output: Document upload confirmation

GET /api/documents/{application_id}
└─ Output: List of all uploaded documents
```

### **Phase 11-13: Appointment Booking**
```
POST /api/appointments
├─ Input: application_id, appointment_date, time_slot, psk_location
├─ Process: Create appointment record
├─ Status: DOCUMENTS_UPLOADED → APPOINTMENT_BOOKED
├─ Notification: "Appointment booked for [date]"
└─ Output: Appointment details

GET /api/appointments/{application_id}
└─ Output: Appointment details
```

### **Phase 14-17: Payment Processing**
```
POST /api/payments
├─ Input: application_id, amount, payment_method
├─ Process: Generate transaction_id → Save payment
├─ Status: APPOINTMENT_BOOKED → PAYMENT_COMPLETED
├─ Notification: "Payment of ₹[amount] received"
└─ Output: Payment confirmation with transaction_id

GET /api/payments/{application_id}
└─ Output: Payment details
```

### **Phase 18-19: PSK Verification**
```
GET /api/psk/applications (PSK Officer only)
├─ Filter: Applications with status "Payment Completed"
└─ Output: List of applications to verify

POST /api/psk/verify/{application_id}
├─ Input: psk_verified (Approved/Rejected), psk_remarks
├─ Process: Create/update verification → Update timestamps
├─ Status: PAYMENT_COMPLETED → PSK_VERIFIED
├─ Notification: "PSK verification completed"
└─ Output: Verification details
```

### **Phase 20-21: Police Verification**
```
GET /api/police/applications (Police Officer only)
├─ Filter: Applications with status "PSK Verified"
└─ Output: List of applications to verify

POST /api/police/verify/{application_id}
├─ Input: police_verified (Approved/Rejected), police_remarks
├─ Process: Update verification → Update timestamps
├─ Status: PSK_VERIFIED → POLICE_VERIFIED
├─ Notification: "Police verification completed"
└─ Output: Verification details
```

### **Phase 22: Admin Approval & Passport Generation**
```
GET /api/admin/applications (Admin only)
├─ Filter: Applications with status "Police Verified"
└─ Output: List of applications to approve

POST /api/admin/approve/{application_id}
├─ Process:
│  ├─ Generate passport_number (8-char alphanumeric)
│  ├─ Set issue_date = today
│  ├─ Set expiry_date = issue_date + 10 years
│  ├─ Create Passport record (delivery_status: Processing)
│  ├─ Update Application status → PASSPORT_GENERATED
│  └─ Send notification: "Passport generated"
└─ Output: Passport details (number, dates, status)
```

### **Phase 23-25: Passport Dispatch (Admin)**
```
POST /api/admin/dispatch/{passport_id}
├─ Input: courier_name, tracking_id
├─ Process:
│  ├─ Update passport (dispatch_date, courier, tracking)
│  ├─ Update Application status → DISPATCHED
│  └─ Send notification with tracking details
└─ Output: Dispatch confirmation

GET /api/admin/passports
└─ Output: List of all passports
```

### **Phase 26-28: Tracking & Notifications**
```
GET /api/track/{application_number}
├─ Input: Application number
└─ Output: Current status, timestamps

GET /api/notifications
└─ Output: All user notifications (sorted by date)

PUT /api/notifications/{id}/read
└─ Mark notification as read

DELETE /api/notifications/{id}
└─ Delete notification
```

## 📊 Application Status Flow

```
DRAFT 
  ↓ (Submit application)
SUBMITTED
  ↓ (Upload documents)
DOCUMENTS_UPLOADED
  ↓ (Book appointment)
APPOINTMENT_BOOKED
  ↓ (Make payment)
PAYMENT_COMPLETED
  ↓ (PSK officer verifies)
PSK_VERIFIED
  ↓ (Police officer verifies)
POLICE_VERIFIED
  ↓ (Admin approves)
APPROVED
  ↓ (System generates passport)
PASSPORT_GENERATED
  ↓ (Admin dispatches)
DISPATCHED
  ↓ (Delivery confirmed)
DELIVERED
```

## 🔌 Complete API Reference

### **Authentication Routes** (`/api/auth`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/auth/register` | ❌ | - | Register new user |
| POST | `/auth/login` | ❌ | - | Login & get JWT token |

### **Application Routes** (`/api`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/applications` | ✅ | Applicant | Create new application |
| GET | `/applications` | ✅ | Applicant | Get user's applications |
| GET | `/applications/{id}` | ✅ | Applicant | Get specific application |
| PUT | `/applications/{id}` | ✅ | Applicant | Update application |
| POST | `/applications/{id}/submit` | ✅ | Applicant | Submit application |

### **Document Routes** (`/api/documents`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/upload` | ✅ | Applicant | Upload document |
| GET | `/{application_id}` | ✅ | Applicant | Get documents |

### **Appointment Routes** (`/api/appointments`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/` | ✅ | Applicant | Book appointment |
| GET | `/{application_id}` | ✅ | Applicant | Get appointment |

### **Payment Routes** (`/api/payments`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/` | ✅ | Applicant | Make payment |
| GET | `/{application_id}` | ✅ | Applicant | Get payment |

### **PSK Routes** (`/api/psk`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/applications` | ✅ | PSK Officer | Get pending applications |
| POST | `/verify/{id}` | ✅ | PSK Officer | Verify application |

### **Police Routes** (`/api/police`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/applications` | ✅ | Police Officer | Get PSK verified apps |
| POST | `/verify/{id}` | ✅ | Police Officer | Verify application |

### **Admin Routes** (`/api/admin`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/applications` | ✅ | Admin | Get verified apps |
| POST | `/approve/{id}` | ✅ | Admin | Approve & generate passport |
| POST | `/dispatch/{passport_id}` | ✅ | Admin | Dispatch passport |
| GET | `/passports` | ✅ | Admin | Get all passports |

### **Tracking Routes** (`/api`)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/track/{app_number}` | ✅ | Applicant | Track application |
| GET | `/notifications` | ✅ | All | Get notifications |
| PUT | `/notifications/{id}/read` | ✅ | All | Mark as read |
| DELETE | `/notifications/{id}` | ✅ | All | Delete notification |

## 🎯 Key Technical Features

1. **Async/Await Architecture** - All database operations are asynchronous
2. **Beanie ODM** - Type-safe MongoDB operations with Pydantic validation
3. **JWT Authentication** - Secure stateless authentication
4. **Role-Based Access** - Fine-grained permission control
5. **Auto-generated IDs** - Application numbers, passport numbers, transaction IDs
6. **File Upload** - Multipart form-data handling for documents
7. **Notification System** - Real-time updates to users
8. **Error Handling** - Comprehensive try-catch with detailed error messages
9. **CORS Enabled** - Ready for frontend integration
10. **MongoDB Indexes** - Optimized queries on email, application_number

## 🔧 Technology Stack

- **Framework**: FastAPI 0.109.0
- **Database**: MongoDB 8.2.1
- **ODM**: Beanie 2.0.1 + Motor 3.7.1
- **Validation**: Pydantic 2.5.3
- **Authentication**: python-jose (JWT) + passlib (bcrypt 4.0.1)
- **Server**: Uvicorn with auto-reload
- **Python**: 3.10+

## 🚀 Running the Backend

### Prerequisites
```bash
# Install MongoDB 8.2.1
# Install Python 3.10+
```

### Installation
```bash
cd backend
pip install -r requirements.txt
```

### Start Server
```bash
# Development mode with auto-reload
uvicorn main:app --reload

# Production mode
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Access Points
- **API**: http://localhost:8000
- **Swagger Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 📝 Test User Accounts

### Applicant
```
Email: john.doe@example.com
Password: password123
```

### PSK Officer
```
Email: psk.officer@passport.gov
Password: psk123
```

### Police Officer
```
Email: police.officer@police.gov
Password: police123
```

### Admin
```
Email: admin@passport.gov
Password: admin123
```

## 🧪 Testing Flow (Postman)

1. **Register** → POST `/api/auth/register`
2. **Login** → POST `/api/auth/login` (Copy access_token)
3. **Create Application** → POST `/api/applications`
4. **Submit Application** → POST `/api/applications/{id}/submit`
5. **Upload Documents** → POST `/api/documents/upload`
6. **Book Appointment** → POST `/api/appointments`
7. **Make Payment** → POST `/api/payments`
8. **PSK Login** → POST `/api/auth/login` (PSK officer)
9. **PSK Verify** → POST `/api/psk/verify/{id}`
10. **Police Login** → POST `/api/auth/login` (Police officer)
11. **Police Verify** → POST `/api/police/verify/{id}`
12. **Admin Login** → POST `/api/auth/login` (Admin)
13. **Admin Approve** → POST `/api/admin/approve/{id}`

---

**Backend System Status**: ✅ Fully Functional & Tested

*Last Updated: January 14, 2026*
