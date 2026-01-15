# 🚀 Quick Start Guide - Passport Automation System

## ✅ System Status

- **Backend**: Running on http://127.0.0.1:8000
- **Frontend**: Running on http://localhost:3000
- **API Docs**: http://127.0.0.1:8000/docs
- **Database**: MongoDB on mongodb://localhost:27017

## 📋 Testing Instructions

### Step 1: Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

### Step 2: Create Test Accounts

#### Option A: Using Frontend (Applicant Only)
1. Click "Register" button
2. Fill in the registration form
3. Default role will be "applicant"

#### Option B: Using Swagger UI (All Roles)
1. Open http://127.0.0.1:8000/docs
2. Expand "POST /api/auth/register"
3. Click "Try it out"
4. Create users with different roles:

**Create Applicant:**
```json
{
  "username": "john_applicant",
  "email": "john@example.com",
  "password": "Test@1234",
  "full_name": "John Doe",
  "role": "applicant"
}
```

**Create PSK Officer:**
```json
{
  "username": "psk_officer",
  "email": "psk@passport.gov",
  "password": "Test@1234",
  "full_name": "PSK Officer",
  "role": "psk_officer"
}
```

**Create Police Officer:**
```json
{
  "username": "police_officer",
  "email": "police@police.gov",
  "password": "Test@1234",
  "full_name": "Police Officer",
  "role": "police_officer"
}
```

**Create Admin:**
```json
{
  "username": "admin_user",
  "email": "admin@passport.gov",
  "password": "Admin@1234",
  "full_name": "System Admin",
  "role": "admin"
}
```

### Step 3: Test Complete Application Flow

#### 1. Applicant Journey
**Login:**
- URL: http://localhost:3000/login
- Username: `john_applicant`
- Password: `Test@1234`

**Create Application:**
1. Click "New Application" or navigate to `/applications/new`
2. Fill in personal details:
   - Full Name: John Doe
   - Date of Birth: 1995-01-15 (must be 18+)
   - Gender: Male
   - Marital Status: Single
   - Email: john@example.com
   - Mobile: 9876543210
   - Address: 123 Main Street
   - City: Mumbai
   - State: Maharashtra
   - Pincode: 400001 (must be 6 digits)
   - Country: India
   - Application Type: Normal / Tatkal
3. Click "Save Draft" (saves as draft status)
4. Click "Submit Application" (changes to submitted status)

**Upload Documents:**
1. Go to application details
2. Upload required documents:
   - Photo (JPG/PNG)
   - ID Proof (Aadhar/PAN)
   - Address Proof (Utility Bill)
3. Status changes to "documents_uploaded"

**Book Appointment:**
1. Select PSK Center
2. Choose appointment date
3. Select time slot
4. Confirm booking
5. Status changes to "appointment_booked"

**Make Payment:**
1. Click "Make Payment"
2. Enter payment details
3. Amount: ₹1500 (Normal) or ₹3500 (Tatkal)
4. Confirm payment
5. Status changes to "payment_completed"

#### 2. PSK Officer Workflow
**Login:**
- URL: http://localhost:3000/login
- Username: `psk_officer`
- Password: `Test@1234`

**Verify Application:**
1. Dashboard shows pending applications
2. Click "Verify" on payment_completed application
3. Review applicant details and documents
4. Add verification comments (e.g., "Documents verified, details match")
5. Click "Verify & Approve"
6. Status changes to "psk_verified"

#### 3. Police Officer Workflow
**Login:**
- URL: http://localhost:3000/login
- Username: `police_officer`
- Password: `Test@1234`

**Verify Application:**
1. Dashboard shows PSK-verified applications
2. Click "Verify" on psk_verified application
3. Review address and applicant information
4. Add verification comments (e.g., "Address verified, no criminal records")
5. Click "Verify & Approve"
6. Status changes to "police_verified"

#### 4. Admin Workflow
**Login:**
- URL: http://localhost:3000/login
- Username: `admin_user`
- Password: `Admin@1234`

**Approve Application:**
1. Dashboard shows police_verified applications
2. Click "Approve" on police_verified application
3. Review complete application details
4. Click "Approve & Generate Passport"
5. Status changes to "approved" then automatically to "passport_generated"

**Dispatch Passport:**
1. Dashboard shows passport_generated applications
2. Click "Dispatch"
3. Enter tracking number (e.g., "TRACK123456789")
4. Click "Mark as Dispatched"
5. Status changes to "dispatched" (FINAL)

### Step 4: Track Application Status
**As Applicant:**
1. Login to applicant account
2. Navigate to "Track Status"
3. View application timeline with all status changes

## 🎯 Application Status Flow

```
1. draft ────────────────> Applicant creates application
2. submitted ────────────> Applicant submits
3. documents_uploaded ───> Applicant uploads docs
4. appointment_booked ───> Applicant books slot
5. payment_completed ────> Applicant pays
6. psk_verified ─────────> PSK Officer verifies
7. police_verified ──────> Police Officer verifies
8. approved ─────────────> Admin approves
9. passport_generated ───> Auto-generated
10. dispatched ──────────> Admin dispatches (FINAL)
```

## 🔐 Login Credentials Summary

| Role | Username | Password | Dashboard URL |
|------|----------|----------|---------------|
| Applicant | john_applicant | Test@1234 | /dashboard |
| PSK Officer | psk_officer | Test@1234 | /psk/dashboard |
| Police Officer | police_officer | Test@1234 | /police/dashboard |
| Admin | admin_user | Admin@1234 | /admin/dashboard |

## 🛠️ Features by Role

### Applicant
- ✅ Create new passport application
- ✅ Upload documents (Photo, ID Proof, Address Proof)
- ✅ Book appointment at PSK center
- ✅ Make online payment
- ✅ Track application status
- ✅ View notifications
- ✅ Update application in draft status

### PSK Officer
- ✅ View all applications
- ✅ Filter by status (All, Pending, Verified)
- ✅ Verify documents and applicant details
- ✅ Approve or reject applications
- ✅ Add verification comments
- ✅ View statistics dashboard

### Police Officer
- ✅ View applications pending police verification
- ✅ Filter applications
- ✅ Verify address and background
- ✅ Approve or reject applications
- ✅ Add verification comments
- ✅ View statistics dashboard

### Admin
- ✅ View all applications across all statuses
- ✅ Multiple status filters
- ✅ Approve police-verified applications
- ✅ Auto-generate passport on approval
- ✅ Dispatch passports with tracking
- ✅ Comprehensive statistics dashboard

## 🔄 Auto-Refresh and Real-Time Updates

The dashboard automatically refreshes when:
- New application is created
- Status changes
- Documents are uploaded
- Verification is completed

## 📱 Mobile Responsive

The frontend is fully responsive and works on:
- Desktop (1920×1080 and above)
- Tablet (768×1024)
- Mobile (375×667 and above)

## 🎨 UI Features

- Modern card-based design
- Color-coded status badges
- Loading spinners
- Success/Error messages
- Timeline visualization
- File upload with preview
- Modal dialogs
- Notifications panel

## 🐛 Troubleshooting

### Backend Not Running
```bash
cd "f:\passport Automation Project\backend"
uvicorn main:app --reload
```

### Frontend Not Running
```bash
cd "f:\passport Automation Project\frontend"
npm start
```

### Database Connection Error
- Ensure MongoDB is running on localhost:27017
- Check backend/.env file for correct MONGODB_URL

### 401 Unauthorized Error
- Token expired - Login again
- Check if backend is running

### Cannot Create User with Role
- Only admins can create PSK, Police, and Admin users
- Use Swagger UI or create via backend directly

## 📊 Testing Checklist

- [ ] Register new applicant account
- [ ] Login successfully
- [ ] Create new application
- [ ] Upload all documents
- [ ] Book appointment
- [ ] Make payment
- [ ] Verify as PSK officer
- [ ] Verify as Police officer
- [ ] Approve as Admin
- [ ] Dispatch passport
- [ ] Track application status
- [ ] View notifications
- [ ] Test role-based access

## 🎉 Success Indicators

✅ Backend server running without errors
✅ Frontend compiled successfully
✅ All routes accessible
✅ Authentication working
✅ All CRUD operations functional
✅ File uploads working
✅ Role-based access control enforced
✅ Status transitions correct
✅ Notifications generated

---

**System Status**: ✅ FULLY FUNCTIONAL
**Last Updated**: 2024
**Version**: 1.0.0

**Need Help?** Check:
- API Documentation: http://127.0.0.1:8000/docs
- Frontend Development Guide: FRONTEND_DEVELOPMENT_GUIDE.md
- Backend Flow: BACKEND_FLOW.md
