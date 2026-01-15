# 🎨 Visual Flow Diagrams

## 📊 Complete User Journey

```
┌─────────────────────────────────────────────────────────────┐
│                    USER REGISTRATION                         │
│  POST /api/auth/register → Login → GET /api/auth/me        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              STEP 1: CREATE APPLICATION                      │
│  POST /api/applications/ → Status: Draft                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              STEP 2: SUBMIT APPLICATION                      │
│  POST /api/applications/{id}/submit → Status: Submitted     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              STEP 3: UPLOAD DOCUMENTS                        │
│  POST /api/documents/{id}/upload (multiple files)           │
│  → Status: Documents Uploaded                               │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              STEP 4: BOOK APPOINTMENT                        │
│  POST /api/appointments/{id} → Status: Appointment Booked   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              STEP 5: MAKE PAYMENT                            │
│  POST /api/payments/{id} → Status: Payment Completed        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│         STEP 6: PSK VERIFICATION (Officer Action)            │
│  POST /api/psk/verify/{id} → Status: PSK Verified           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│       STEP 7: POLICE VERIFICATION (Officer Action)           │
│  POST /api/police/verify/{id} → Status: Police Verified     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│           STEP 8: ADMIN APPROVAL (Admin Action)              │
│  POST /api/admin/approve/{id}                               │
│  → Status: Approved → Passport Generated                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│           STEP 9: DISPATCH (Admin Action)                    │
│  POST /api/admin/dispatch/{id} → Status: Dispatched         │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│           STEP 10: TRACK APPLICATION                         │
│  GET /api/track/{application_number}                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Status Progression

```
Draft
  ↓ POST /applications/{id}/submit
Submitted
  ↓ POST /documents/{id}/upload
Documents Uploaded
  ↓ POST /appointments/{id}
Appointment Booked
  ↓ POST /payments/{id}
Payment Completed
  ↓ POST /psk/verify/{id} [PSK Officer]
PSK Verified
  ↓ POST /police/verify/{id} [Police Officer]
Police Verified
  ↓ POST /admin/approve/{id} [Admin]
Approved
  ↓ (Auto-generated)
Passport Generated
  ↓ POST /admin/dispatch/{id} [Admin]
Dispatched
```

---

## 👥 Role-Based Endpoints

### APPLICANT (Default Role)
```
✅ POST   /api/auth/register
✅ POST   /api/auth/login
✅ GET    /api/auth/me

✅ POST   /api/applications/
✅ GET    /api/applications/
✅ GET    /api/applications/{id}
✅ PUT    /api/applications/{id}
✅ POST   /api/applications/{id}/submit

✅ POST   /api/documents/{id}/upload
✅ GET    /api/documents/{id}/documents

✅ POST   /api/appointments/{id}
✅ GET    /api/appointments/{id}

✅ POST   /api/payments/{id}
✅ GET    /api/payments/{id}

✅ GET    /api/track/{application_number}

✅ GET    /api/notifications
✅ PUT    /api/notifications/{id}/read
✅ DELETE /api/notifications/{id}
```

### PSK OFFICER
```
✅ POST   /api/auth/login
✅ GET    /api/auth/me

✅ GET    /api/psk/applications
✅ POST   /api/psk/verify/{id}

✅ GET    /api/notifications
```

### POLICE OFFICER
```
✅ POST   /api/auth/login
✅ GET    /api/auth/me

✅ GET    /api/police/applications
✅ POST   /api/police/verify/{id}

✅ GET    /api/notifications
```

### ADMIN
```
✅ POST   /api/auth/login
✅ GET    /api/auth/me

✅ GET    /api/admin/applications
✅ POST   /api/admin/approve/{id}
✅ POST   /api/admin/dispatch/{id}

✅ GET    /api/notifications
```

---

## 📱 Frontend Pages Map

```
PUBLIC PAGES
├── / (Landing)
├── /login
└── /register

APPLICANT PAGES (Protected)
├── /dashboard
├── /applications
│   ├── /new
│   └── /:id
│       ├── /documents
│       ├── /appointment
│       └── /payment
├── /track
└── /notifications

PSK OFFICER PAGES (Protected + Role)
├── /psk/dashboard
└── /psk/verify/:id

POLICE OFFICER PAGES (Protected + Role)
├── /police/dashboard
└── /police/verify/:id

ADMIN PAGES (Protected + Role)
├── /admin/dashboard
├── /admin/approve/:id
└── /admin/dispatch/:id
```

---

## 🎯 Data Flow Example

### Creating Application → Payment

```javascript
// 1. CREATE APPLICATION
POST /api/applications/
Body: { full_name, dob, address, ... }
Response: { id: "abc123", status: "Draft", ... }

// 2. SUBMIT
POST /api/applications/abc123/submit
Response: { status: "Submitted" }

// 3. UPLOAD DOCUMENTS
POST /api/documents/abc123/upload
FormData: { file: photo.jpg, document_type: "photo" }
Response: { id: "doc1", file_name: "photo.jpg" }

POST /api/documents/abc123/upload
FormData: { file: id.pdf, document_type: "id_proof" }
Response: { id: "doc2", file_name: "id.pdf" }

// Status automatically changed to "Documents Uploaded"

// 4. BOOK APPOINTMENT
POST /api/appointments/abc123
Body: { psk_center: "PSK Mumbai", date: "2026-01-20", slot: "10:00-11:00" }
Response: { id: "apt1", status: "Appointment Booked" }

// 5. MAKE PAYMENT
POST /api/payments/abc123
Body: { amount: 1500, payment_method: "Credit Card" }
Response: { transaction_id: "TXN123", status: "Success" }

// Application status now: "Payment Completed"
// Ready for PSK verification
```

---

## 🔔 Notification Triggers

```
Registration → No notification
Application Created → "Application Created" notification
Application Submitted → "Application Submitted" notification
Documents Uploaded → "Documents Uploaded" notification
Appointment Booked → "Appointment Booked at {center} on {date}"
Payment Completed → "Payment of ₹{amount} completed. TXN: {id}"
PSK Verified → "Application {number} verified at PSK"
Police Verified → "Application {number} police verified"
Admin Approved → "Application {number} approved. Passport: {number}"
Dispatched → "Passport dispatched via {courier}. Tracking: {id}"
```

---

## 🎨 UI Component Hierarchy

```
App
├── Navbar (user info, role, logout)
├── Notifications (bell icon, dropdown)
└── Routes
    ├── Public
    │   ├── Landing
    │   ├── Login
    │   └── Register
    ├── Protected (PrivateRoute)
    │   └── RoleBasedDashboard
    │       ├── ApplicantDashboard
    │       │   ├── ApplicationsList
    │       │   ├── NewApplicationForm
    │       │   ├── ApplicationDetails
    │       │   │   ├── StatusTimeline
    │       │   │   ├── DocumentUpload
    │       │   │   ├── AppointmentForm
    │       │   │   └── PaymentForm
    │       │   └── TrackApplication
    │       ├── PSKDashboard
    │       │   ├── PendingApplications
    │       │   └── VerificationForm
    │       ├── PoliceDashboard
    │       │   ├── PendingApplications
    │       │   └── VerificationForm
    │       └── AdminDashboard
    │           ├── AllApplications
    │           ├── ApprovalForm
    │           └── DispatchForm
    └── NotFound (404)
```

---

## 📊 State Management Example

```javascript
// Global State Structure
{
  auth: {
    user: {
      id: "6967593bd371cc4923b18507",
      email: "user@example.com",
      full_name: "John Doe",
      role: "applicant"
    },
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    isAuthenticated: true
  },
  
  applications: {
    list: [
      { id: "abc", number: "PA2026123", status: "Draft" }
    ],
    current: {
      id: "abc",
      full_name: "John Doe",
      status: "Draft",
      // ... full details
    },
    loading: false,
    error: null
  },
  
  documents: {
    list: [
      { id: "doc1", type: "photo", file_name: "photo.jpg" }
    ],
    uploading: false
  },
  
  notifications: {
    list: [
      { id: "n1", title: "Application Created", is_read: 0 }
    ],
    unreadCount: 5
  }
}
```

---

## 🔐 Authentication Flow

```
1. User fills registration form
   ↓
2. POST /api/auth/register
   ↓
3. Get response with user data
   ↓
4. Redirect to login
   ↓
5. User enters credentials
   ↓
6. POST /api/auth/login
   ↓
7. Get JWT token
   ↓
8. Store token in localStorage
   ↓
9. GET /api/auth/me (verify token)
   ↓
10. Redirect based on role
    - applicant → /dashboard
    - psk_officer → /psk/dashboard
    - police_officer → /police/dashboard
    - admin → /admin/dashboard
```

---

## 🚀 Quick Start Frontend Checklist

### Phase 1: Setup & Auth
- [ ] Create React app
- [ ] Setup React Router
- [ ] Create API service with axios
- [ ] Build Login page
- [ ] Build Register page
- [ ] Implement JWT storage
- [ ] Create PrivateRoute component
- [ ] Add role-based routing

### Phase 2: Applicant Features
- [ ] Dashboard with applications list
- [ ] New application form (multi-step)
- [ ] Application details page
- [ ] Document upload component
- [ ] Appointment booking form
- [ ] Payment form
- [ ] Track application page
- [ ] Status timeline component

### Phase 3: Officer Features
- [ ] PSK Officer dashboard
- [ ] PSK verification form
- [ ] Police Officer dashboard
- [ ] Police verification form

### Phase 4: Admin Features
- [ ] Admin dashboard
- [ ] Approval interface
- [ ] Dispatch form

### Phase 5: Enhancements
- [ ] Notifications system
- [ ] Real-time updates
- [ ] Form validation
- [ ] Error handling
- [ ] Loading states
- [ ] Responsive design

---

**Everything is ready on the backend!** 🎉

The backend is fully functional with all endpoints tested. You can start building the frontend immediately. Check the [FRONTEND_DEVELOPMENT_GUIDE.md](FRONTEND_DEVELOPMENT_GUIDE.md) for detailed API specifications.
