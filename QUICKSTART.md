# Quick Start Guide

## Step 1: Setup MySQL Database
```sql
CREATE DATABASE passport_db;
```

## Step 2: Backend Setup
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Copy .env.example to .env and update MySQL credentials

# Run the server
python main.py
```

Backend runs at: http://localhost:8000
API Docs: http://localhost:8000/docs

## Step 3: Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the app
npm start
```

Frontend runs at: http://localhost:3000

## Step 4: Test the Application

### For Applicants:
1. Open http://localhost:3000
2. Click "Register" and create an account
3. Login with your credentials
4. Create a new passport application
5. Upload documents
6. Book appointment
7. Make payment
8. Track your application

### For Officers/Admin:
You'll need to create users with specific roles using the API:

```bash
# Example: Create PSK Officer
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "psk@example.com",
    "password": "password123",
    "full_name": "PSK Officer",
    "phone": "1234567890"
  }'
```

Then manually update the role in the database:
```sql
UPDATE users SET role = 'psk_officer' WHERE email = 'psk@example.com';
```

## Complete Status Flow

1. **Draft** → User creates application
2. **Submitted** → User submits application
3. **Documents Uploaded** → User uploads required documents
4. **Appointment Booked** → User books PSK appointment
5. **Payment Completed** → User completes payment
6. **PSK Verified** → PSK officer verifies documents
7. **Police Verified** → Police officer verifies address
8. **Approved** → Admin approves application
9. **Passport Generated** → Admin generates passport
10. **Dispatched** → Admin dispatches passport

## Features Implemented

✅ User Registration & Login with JWT
✅ Passport Application Form
✅ Document Upload System
✅ Appointment Booking
✅ Mock Payment Processing
✅ Status Tracking
✅ Real-time Notifications
✅ Role-based Access Control
✅ Complete Status Timeline
✅ Responsive UI Design

## Database Tables Created

- users
- applications
- documents
- appointments
- payments
- verifications
- passports
- notifications

## API Documentation

Visit http://localhost:8000/docs for complete interactive API documentation.

## Need Help?

Check the README.md files in:
- `/README.md` - Main documentation
- `/backend/README.md` - Backend documentation
- `/frontend/README.md` - Frontend documentation
