# 🎯 Complete Backend API Flow for Frontend Development

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [User Roles & Dashboards](#user-roles--dashboards)
3. [Complete Application Flow](#complete-application-flow)
4. [API Endpoints Reference](#api-endpoints-reference)
5. [Frontend Pages Needed](#frontend-pages-needed)
6. [State Management Guide](#state-management-guide)

---

## 🏗️ System Overview

### Technology Stack
- **Backend**: FastAPI + MongoDB (Beanie ODM)
- **Authentication**: JWT tokens (Bearer)
- **File Storage**: Local filesystem (`backend/uploads/`)
- **Base URL**: `http://127.0.0.1:8000`

### User Roles
1. **Applicant** (default) - Apply for passport
2. **PSK Officer** - Verify documents at PSK center
3. **Police Officer** - Conduct police verification
4. **Admin** - Final approval & passport generation

---

## 👥 User Roles & Dashboards

### 1. APPLICANT Dashboard
**What they can do:**
- ✅ Create passport applications
- ✅ Upload documents (photo, ID proof, address proof)
- ✅ Book PSK appointments
- ✅ Make payments
- ✅ Track application status
- ✅ View notifications

**Frontend Pages Needed:**
- `/dashboard` - View all applications
- `/applications/new` - Create new application
- `/applications/:id` - View application details
- `/applications/:id/documents` - Upload documents
- `/applications/:id/appointment` - Book appointment
- `/applications/:id/payment` - Make payment
- `/track` - Track application
- `/notifications` - View notifications

### 2. PSK OFFICER Dashboard
**What they can do:**
- ✅ View applications with status "Payment Completed"
- ✅ Verify documents at PSK center
- ✅ Approve/Reject with remarks

**Frontend Pages Needed:**
- `/psk/dashboard` - List of pending applications
- `/psk/verify/:id` - Verify application

### 3. POLICE OFFICER Dashboard
**What they can do:**
- ✅ View applications with status "PSK Verified"
- ✅ Conduct police verification
- ✅ Approve/Reject with remarks

**Frontend Pages Needed:**
- `/police/dashboard` - List of pending verifications
- `/police/verify/:id` - Verify application

### 4. ADMIN Dashboard
**What they can do:**
- ✅ View all applications
- ✅ Approve applications after police verification
- ✅ Generate passport
- ✅ Update dispatch status

**Frontend Pages Needed:**
- `/admin/dashboard` - All applications
- `/admin/approve/:id` - Approve & generate passport
- `/admin/dispatch/:id` - Update dispatch status

---

## 🔄 Complete Application Flow (10 Steps)

### **Step 1: User Registration & Login**

#### Register (POST `/api/auth/register`)
```javascript
// Request
{
  "email": "user@example.com",
  "password": "SecurePass123",  // Min 8 chars, uppercase, lowercase, digit
  "full_name": "John Doe",
  "phone": "+1234567890"        // Optional
}

// Response (200)
{
  "id": "6967593bd371cc4923b18507",
  "email": "user@example.com",
  "full_name": "John Doe",
  "phone": "+1234567890",
  "role": "applicant",
  "created_at": "2026-01-14T10:30:00"
}
```

#### Login (POST `/api/auth/login`)
```javascript
// Request
{
  "email": "user@example.com",
  "password": "SecurePass123"
}

// Response (200)
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}

// Store token in localStorage/sessionStorage
// Use as: Authorization: Bearer <token>
```

#### Get Current User (GET `/api/auth/me`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
{
  "id": "6967593bd371cc4923b18507",
  "email": "user@example.com",
  "full_name": "John Doe",
  "phone": "+1234567890",
  "role": "applicant",
  "created_at": "2026-01-14T10:30:00"
}
```

---

### **Step 2: Create Application (Draft)**

#### Create Application (POST `/api/applications/`)
```javascript
// Headers: Authorization: Bearer <token>

// Request
{
  "full_name": "John Doe",
  "date_of_birth": "1990-01-15",      // YYYY-MM-DD, age 18+
  "place_of_birth": "New York",
  "gender": "Male",                    // Male/Female/Other
  "marital_status": "Single",          // Single/Married/Divorced/Widowed
  "address": "123 Main Street, Apt 4B", // Min 10 chars
  "city": "New York",
  "state": "New York",
  "pincode": "100001",                 // Exactly 6 digits
  "father_name": "Robert Doe",
  "mother_name": "Jane Doe",
  "passport_type": "Normal"            // Normal/Tatkal/Diplomatic/Official
}

// Response (200)
{
  "id": "6967593bd371cc4923b18508",
  "user_id": "6967593bd371cc4923b18507",
  "application_number": "PA20261234567890",
  "full_name": "John Doe",
  "status": "Draft",
  "created_at": "2026-01-14T11:00:00",
  "updated_at": "2026-01-14T11:00:00"
}

// Notification created: "Application Created"
```

#### Get All Applications (GET `/api/applications/`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
[
  {
    "id": "6967593bd371cc4923b18508",
    "application_number": "PA20261234567890",
    "full_name": "John Doe",
    "status": "Draft",
    "created_at": "2026-01-14T11:00:00",
    "updated_at": "2026-01-14T11:00:00"
  }
]
```

#### Get Single Application (GET `/api/applications/{id}`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200) - Full application details
{
  "id": "6967593bd371cc4923b18508",
  "user_id": "6967593bd371cc4923b18507",
  "application_number": "PA20261234567890",
  "full_name": "John Doe",
  "date_of_birth": "1990-01-15T00:00:00",
  "place_of_birth": "New York",
  "gender": "Male",
  "marital_status": "Single",
  "address": "123 Main Street, Apt 4B",
  "city": "New York",
  "state": "New York",
  "pincode": "100001",
  "father_name": "Robert Doe",
  "mother_name": "Jane Doe",
  "passport_type": "Normal",
  "status": "Draft",
  "created_at": "2026-01-14T11:00:00",
  "updated_at": "2026-01-14T11:00:00"
}
```

#### Submit Application (POST `/api/applications/{id}/submit`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
{
  "message": "Application submitted successfully",
  "status": "Submitted"
}

// Status changes: Draft → Submitted
// Notification created: "Application Submitted"
```

---

### **Step 3: Upload Documents**

#### Upload Document (POST `/api/documents/{application_id}/upload`)
```javascript
// Headers: 
// Authorization: Bearer <token>
// Content-Type: multipart/form-data

// Form Data
{
  "file": File,                    // JPG, JPEG, PNG, PDF only
  "document_type": "photo"         // photo, id_proof, address_proof, birth_certificate
}

// Response (200)
{
  "id": "6967593bd371cc4923b18509",
  "application_id": "6967593bd371cc4923b18508",
  "document_type": "photo",
  "file_name": "passport_photo.jpg",
  "file_path": "uploads/6967593bd371cc4923b18508/passport_photo.jpg",
  "file_size": 245678,
  "uploaded_at": "2026-01-14T11:15:00"
}

// After first upload: Status changes Submitted → Documents Uploaded
// Notification created: "Documents Uploaded"
```

#### Get Documents (GET `/api/documents/{application_id}/documents`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
[
  {
    "id": "6967593bd371cc4923b18509",
    "application_id": "6967593bd371cc4923b18508",
    "document_type": "photo",
    "file_name": "passport_photo.jpg",
    "file_path": "uploads/6967593bd371cc4923b18508/passport_photo.jpg",
    "file_size": 245678,
    "uploaded_at": "2026-01-14T11:15:00"
  }
]
```

---

### **Step 4: Book Appointment**

#### Book Appointment (POST `/api/appointments/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>

// Request
{
  "psk_center": "PSK Mumbai Central",
  "appointment_date": "2026-01-20",  // Future date, max 90 days
  "time_slot": "10:00-11:00"         // HH:MM-HH:MM format
}

// Response (200)
{
  "id": "6967593bd371cc4923b1850a",
  "application_id": "6967593bd371cc4923b18508",
  "psk_center": "PSK Mumbai Central",
  "appointment_date": "2026-01-20T00:00:00",
  "time_slot": "10:00-11:00",
  "created_at": "2026-01-14T11:20:00"
}

// Status changes: Documents Uploaded → Appointment Booked
// Notification created: "Appointment Booked at PSK Mumbai Central on 2026-01-20"
```

#### Get Appointment (GET `/api/appointments/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200) - Same as booking response
```

---

### **Step 5: Make Payment**

#### Process Payment (POST `/api/payments/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>

// Request
{
  "amount": 1500.00,              // Max 100,000
  "payment_method": "Credit Card" // Credit Card/Debit Card/UPI/Net Banking/Mock Payment
}

// Response (200)
{
  "id": "6967593bd371cc4923b1850b",
  "application_id": "6967593bd371cc4923b18508",
  "amount": 1500.00,
  "transaction_id": "TXNABC123456789",
  "status": "Success",
  "payment_date": "2026-01-14T11:25:00"
}

// Status changes: Appointment Booked → Payment Completed
// Notification created: "Payment of ₹1500 completed. TXN: TXNABC123456789"
```

#### Get Payment (GET `/api/payments/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200) - Same as payment response
```

---

### **Step 6: PSK Verification** (PSK Officer Only)

#### Get PSK Applications (GET `/api/psk/applications`)
```javascript
// Headers: Authorization: Bearer <token>
// Role Required: psk_officer

// Response (200)
[
  {
    "id": "6967593bd371cc4923b18508",
    "application_number": "PA20261234567890",
    "full_name": "John Doe",
    "status": "Payment Completed"
  }
]
```

#### PSK Verify (POST `/api/psk/verify/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>
// Role Required: psk_officer

// Request
{
  "psk_verified": "Approved",    // Approved/Rejected
  "psk_remarks": "All documents verified" // Optional
}

// Response (200)
{
  "message": "PSK verification completed",
  "verification": {
    "id": "6967593bd371cc4923b1850c",
    "application_id": "6967593bd371cc4923b18508",
    "psk_verified": "Approved",
    "psk_remarks": "All documents verified",
    "psk_officer_id": "6967593bd371cc4923b18510",
    "psk_verified_at": "2026-01-14T12:00:00"
  }
}

// Status changes: Payment Completed → PSK Verified
// Notification created: "Application PA20261234567890 verified at PSK"
```

---

### **Step 7: Police Verification** (Police Officer Only)

#### Get Police Applications (GET `/api/police/applications`)
```javascript
// Headers: Authorization: Bearer <token>
// Role Required: police_officer

// Response (200)
[
  {
    "id": "6967593bd371cc4923b18508",
    "application_number": "PA20261234567890",
    "full_name": "John Doe",
    "address": "123 Main Street, Apt 4B"
  }
]
```

#### Police Verify (POST `/api/police/verify/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>
// Role Required: police_officer

// Request
{
  "police_verified": "Approved",  // Approved/Rejected
  "police_remarks": "Address verified, no criminal record" // Optional
}

// Response (200)
{
  "message": "Police verification completed",
  "verification": {
    "id": "6967593bd371cc4923b1850c",
    "application_id": "6967593bd371cc4923b18508",
    "police_verified": "Approved",
    "police_remarks": "Address verified, no criminal record",
    "police_officer_id": "6967593bd371cc4923b18511",
    "police_verified_at": "2026-01-15T10:00:00"
  }
}

// Status changes: PSK Verified → Police Verified
// Notification created: "Application PA20261234567890 police verified"
```

---

### **Step 8: Admin Approval** (Admin Only)

#### Get All Applications (GET `/api/admin/applications`)
```javascript
// Headers: Authorization: Bearer <token>
// Role Required: admin

// Response (200)
[
  {
    "id": "6967593bd371cc4923b18508",
    "application_number": "PA20261234567890",
    "full_name": "John Doe",
    "status": "Police Verified",
    "created_at": "2026-01-14T11:00:00"
  }
]
```

#### Approve Application (POST `/api/admin/approve/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>
// Role Required: admin

// Response (200)
{
  "message": "Application approved",
  "passport": {
    "id": "6967593bd371cc4923b1850d",
    "application_id": "6967593bd371cc4923b18508",
    "passport_number": "PABC12345",
    "issue_date": "2026-01-15T14:00:00",
    "expiry_date": "2036-01-15T14:00:00",
    "delivery_status": "Processing"
  }
}

// Status changes: Police Verified → Approved → Passport Generated
// Notification created: "Application PA20261234567890 approved. Passport: PABC12345"
```

---

### **Step 9: Dispatch Update** (Admin Only)

#### Update Dispatch (POST `/api/admin/dispatch/{application_id}`)
```javascript
// Headers: Authorization: Bearer <token>
// Role Required: admin

// Request
{
  "courier_name": "Blue Dart",
  "tracking_id": "BD123456789"
}

// Response (200)
{
  "message": "Dispatch updated successfully",
  "passport": {
    "id": "6967593bd371cc4923b1850d",
    "application_id": "6967593bd371cc4923b18508",
    "passport_number": "PABC12345",
    "delivery_status": "Dispatched",
    "courier_name": "Blue Dart",
    "tracking_id": "BD123456789",
    "dispatch_date": "2026-01-16T10:00:00"
  }
}

// Status changes: Passport Generated → Dispatched
// Notification created: "Passport dispatched via Blue Dart. Tracking: BD123456789"
```

---

### **Step 10: Track Application**

#### Track by Application Number (GET `/api/track/{application_number}`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
{
  "application_number": "PA20261234567890",
  "full_name": "John Doe",
  "status": "Dispatched",
  "created_at": "2026-01-14T11:00:00",
  "updated_at": "2026-01-16T10:00:00"
}
```

---

## 📬 Notifications System

#### Get Notifications (GET `/api/notifications`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
[
  {
    "id": "6967593bd371cc4923b1850e",
    "title": "Passport dispatched",
    "message": "Passport dispatched via Blue Dart. Tracking: BD123456789",
    "is_read": 0,
    "created_at": "2026-01-16T10:00:00"
  },
  {
    "id": "6967593bd371cc4923b1850f",
    "title": "Application Approved",
    "message": "Application PA20261234567890 approved. Passport: PABC12345",
    "is_read": 1,
    "created_at": "2026-01-15T14:00:00"
  }
]
```

#### Mark as Read (PUT `/api/notifications/{notification_id}/read`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
{
  "message": "Notification marked as read"
}
```

#### Delete Notification (DELETE `/api/notifications/{notification_id}`)
```javascript
// Headers: Authorization: Bearer <token>

// Response (200)
{
  "message": "Notification deleted successfully"
}
```

---

## 🎨 Frontend Pages & Components Needed

### 1. **Public Pages** (No Auth Required)
- `/` - Landing page
- `/login` - Login form
- `/register` - Registration form

### 2. **Applicant Pages** (Auth Required)
- `/dashboard` - Applications list, status cards
- `/applications/new` - Multi-step application form
- `/applications/:id` - Application details page
  - Show all details
  - Upload documents section
  - Book appointment button (if eligible)
  - Payment button (if eligible)
  - Status timeline
- `/track` - Track by application number
- `/notifications` - Notifications list

### 3. **PSK Officer Pages** (Auth + Role)
- `/psk/dashboard` - List of Payment Completed applications
- `/psk/verify/:id` - Verification form with remarks

### 4. **Police Officer Pages** (Auth + Role)
- `/police/dashboard` - List of PSK Verified applications
- `/police/verify/:id` - Verification form with remarks

### 5. **Admin Pages** (Auth + Role)
- `/admin/dashboard` - All applications with filters
- `/admin/approve/:id` - Approve & generate passport
- `/admin/dispatch/:id` - Update dispatch details

---

## 📊 Application Status Flow

```
Draft
  ↓ (Submit Application)
Submitted
  ↓ (Upload Documents)
Documents Uploaded
  ↓ (Book Appointment)
Appointment Booked
  ↓ (Make Payment)
Payment Completed
  ↓ (PSK Verification)
PSK Verified
  ↓ (Police Verification)
Police Verified
  ↓ (Admin Approval)
Approved
  ↓ (Auto-generate Passport)
Passport Generated
  ↓ (Admin Dispatch)
Dispatched
```

---

## 🔐 Authentication & Authorization

### Store Token
```javascript
// After login
localStorage.setItem('token', response.access_token);
localStorage.setItem('user', JSON.stringify(userResponse));
```

### API Request Headers
```javascript
const headers = {
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
};
```

### Role-Based Rendering
```javascript
const user = JSON.parse(localStorage.getItem('user'));

if (user.role === 'applicant') {
  // Show applicant dashboard
} else if (user.role === 'psk_officer') {
  // Show PSK dashboard
} else if (user.role === 'police_officer') {
  // Show police dashboard
} else if (user.role === 'admin') {
  // Show admin dashboard
}
```

---

## ⚠️ Validation Rules (Frontend Should Match)

| Field | Validation |
|-------|-----------|
| Email | Valid email format |
| Password | Min 8 chars, uppercase, lowercase, digit |
| Full Name | Letters, spaces, dots only |
| Date of Birth | YYYY-MM-DD, age 18+, not in future |
| Pincode | Exactly 6 digits |
| Gender | Male/Female/Other |
| Marital Status | Single/Married/Divorced/Widowed |
| Passport Type | Normal/Tatkal/Diplomatic/Official |
| Phone | +followed by 10-15 digits (optional) |
| Appointment Date | Future date, max 90 days |
| Payment Amount | Positive number, max 100,000 |
| File Upload | JPG, JPEG, PNG, PDF only |

---

## 🚨 Error Handling

### HTTP Status Codes
- `200` - Success
- `400` - Bad Request (validation failed)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (wrong role)
- `404` - Not Found
- `422` - Validation Error (with details)
- `500` - Server Error

### Error Response Format
```javascript
{
  "detail": "Error message here"
}

// or for validation errors
{
  "detail": [
    {
      "loc": ["body", "password"],
      "msg": "Password must contain at least one digit",
      "type": "value_error"
    }
  ],
  "message": "Validation failed. Please check your input data."
}
```

---

## 💡 Frontend State Management Suggestions

### Context/Redux Store Structure
```javascript
{
  auth: {
    user: { id, email, full_name, role },
    token: "...",
    isAuthenticated: true
  },
  applications: {
    list: [...],
    current: {...},
    loading: false,
    error: null
  },
  notifications: {
    list: [...],
    unreadCount: 5
  }
}
```

---

## 📱 Suggested React Component Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   └── PrivateRoute.js
│   ├── Applicant/
│   │   ├── Dashboard.js
│   │   ├── NewApplication.js
│   │   ├── ApplicationDetails.js
│   │   ├── DocumentUpload.js
│   │   ├── BookAppointment.js
│   │   └── Payment.js
│   ├── PSK/
│   │   ├── PSKDashboard.js
│   │   └── PSKVerify.js
│   ├── Police/
│   │   ├── PoliceDashboard.js
│   │   └── PoliceVerify.js
│   ├── Admin/
│   │   ├── AdminDashboard.js
│   │   ├── ApproveApplication.js
│   │   └── DispatchUpdate.js
│   ├── Shared/
│   │   ├── Navbar.js
│   │   ├── Notifications.js
│   │   ├── StatusTimeline.js
│   │   └── LoadingSpinner.js
├── services/
│   ├── api.js          // Axios instance
│   ├── authService.js
│   ├── applicationService.js
│   └── notificationService.js
├── context/
│   ├── AuthContext.js
│   └── ApplicationContext.js
└── utils/
    ├── validation.js
    └── constants.js
```

---

## 🎯 API Service Example (React)

```javascript
// services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// services/authService.js
import api from './api';

export const authService = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getCurrentUser: () => api.get('/api/auth/me')
};

// services/applicationService.js
import api from './api';

export const applicationService = {
  create: (data) => api.post('/api/applications/', data),
  getAll: () => api.get('/api/applications/'),
  getById: (id) => api.get(`/api/applications/${id}`),
  update: (id, data) => api.put(`/api/applications/${id}`, data),
  submit: (id) => api.post(`/api/applications/${id}/submit`)
};
```

---

## 📄 Next Steps for Frontend Development

1. **Setup React Project**
   ```bash
   npx create-react-app passport-frontend
   cd passport-frontend
   npm install axios react-router-dom
   ```

2. **Create API Service** (see example above)

3. **Implement Authentication**
   - Login/Register forms
   - Store JWT token
   - Protected routes

4. **Build Applicant Flow** (Most Important)
   - Dashboard
   - New Application Form
   - Document Upload
   - Appointment Booking
   - Payment

5. **Add Role-Based Dashboards**
   - PSK Officer
   - Police Officer
   - Admin

6. **Implement Notifications**
   - Real-time updates
   - Notification bell icon
   - Mark as read

7. **Add Tracking Page**
   - Search by application number
   - Status timeline

---

## 🎨 UI/UX Suggestions

1. **Status Timeline Component**
   - Visual progress indicator
   - Show completed steps in green
   - Current step highlighted
   - Pending steps in gray

2. **Dashboard Cards**
   - Total applications
   - In progress
   - Completed
   - Recent activity

3. **Notification Toast**
   - Success messages
   - Error alerts
   - Info notifications

4. **Document Upload**
   - Drag & drop
   - Preview images
   - File size validation

5. **Form Validation**
   - Real-time validation
   - Error messages below fields
   - Disable submit until valid

---

## 📞 Need Help?

- **API Documentation**: http://127.0.0.1:8000/docs
- **Test API**: Use Swagger UI to test endpoints
- **Check Logs**: Backend console shows all requests

---

**Ready to start frontend development?** 🚀

The backend is fully functional and tested. All endpoints are working with proper validation and error handling. You can now build the frontend with confidence!
