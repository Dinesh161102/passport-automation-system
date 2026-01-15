# Passport Automation System - Backend

## Setup Instructions

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment
Copy `.env.example` to `.env` and update with your MongoDB connection:
```bash
cp .env.example .env
```

### 3. Install and Start MongoDB
Make sure MongoDB is running on your local machine or use MongoDB Atlas.

**Local MongoDB:**
- Download from https://www.mongodb.com/try/download/community
- Start MongoDB service

**Or use MongoDB Atlas (Cloud):**
- Create free cluster at https://www.mongodb.com/cloud/atlas
- Get connection string and update MONGODB_URL in .env

### 4. Run the Application
```bash
python main.py
```

The API will be available at `http://localhost:8000`

### 5. API Documentation
Visit `http://localhost:8000/docs` for interactive API documentation.

## Default Users
You'll need to create users with different roles for testing:

- Applicant: Default role for new registrations
- PSK Officer: role = "psk_officer"
- Police Officer: role = "police_officer"
- Admin: role = "admin"

## API Endpoints

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- GET `/api/auth/me` - Get current user

### Applications
- POST `/api/applications/` - Create application
- GET `/api/applications/` - Get my applications
- GET `/api/applications/{id}` - Get application details
- PUT `/api/applications/{id}` - Update application
- POST `/api/applications/{id}/submit` - Submit application

### Documents
- POST `/api/documents/{application_id}/upload` - Upload document
- GET `/api/documents/{application_id}/documents` - Get documents
- DELETE `/api/documents/{document_id}` - Delete document

### Appointments & Payments
- POST `/api/appointments/{application_id}` - Book appointment
- GET `/api/appointments/{application_id}` - Get appointment
- POST `/api/payments/{application_id}` - Process payment
- GET `/api/payments/{application_id}` - Get payment

### Verification (PSK Officers)
- GET `/api/psk/applications` - Get applications for verification
- POST `/api/psk/verify/{application_id}` - Verify application

### Police Verification
- GET `/api/police/applications` - Get applications for verification
- POST `/api/police/verify/{application_id}` - Verify application

### Admin
- GET `/api/admin/applications` - Get applications for approval
- POST `/api/admin/approve/{application_id}` - Approve application
- POST `/api/admin/reject/{application_id}` - Reject application
- POST `/api/admin/generate-passport/{application_id}` - Generate passport
- POST `/api/admin/dispatch-passport/{passport_id}` - Dispatch passport

### Tracking & Notifications
- GET `/api/track/{application_number}` - Track application
- GET `/api/status-history/{application_id}` - Get status history
- GET `/api/notifications` - Get all notifications
- GET `/api/notifications/unread` - Get unread notifications
- PUT `/api/notifications/{id}/read` - Mark as read
- PUT `/api/notifications/mark-all-read` - Mark all as read

## Status Flow
1. Draft
2. Submitted
3. Documents Uploaded
4. Appointment Booked
5. Payment Completed
6. PSK Verified
7. Police Verified
8. Approved
9. Passport Generated
10. Dispatched
