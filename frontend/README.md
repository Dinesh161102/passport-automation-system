# Passport Automation System - Frontend

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
The `.env` file is already configured to connect to the backend at `http://localhost:8000`

### 3. Start Development Server
```bash
npm start
```

The app will open at `http://localhost:3000`

## Features

### User Features
- **Registration & Login**: Secure authentication with JWT tokens
- **Dashboard**: View all applications and their status
- **New Application**: Create passport application with personal details
- **Document Upload**: Upload required documents (Photo, ID Proof, Address Proof, etc.)
- **Appointment Booking**: Book PSK center appointment with date and time
- **Payment**: Mock payment processing
- **Track Application**: Real-time status tracking with timeline
- **Notifications**: Receive updates on application progress

### Application Flow
1. **Register/Login** → User creates account
2. **Create Application** → Fill passport application form
3. **Upload Documents** → Submit required documents
4. **Book Appointment** → Select PSK center and slot
5. **Make Payment** → Process payment (mock)
6. **Track Status** → Monitor application progress
7. **Receive Notifications** → Get updates at each stage

## Project Structure
```
src/
├── components/
│   ├── Login.js              # User login
│   ├── Register.js           # User registration
│   ├── Navbar.js             # Navigation bar
│   ├── Dashboard.js          # Main dashboard
│   ├── NewApplication.js     # Create application form
│   ├── ApplicationDetails.js # View/Edit application
│   ├── BookAppointment.js    # Appointment booking
│   ├── Payment.js            # Payment processing
│   ├── TrackApplication.js   # Track status
│   └── Notifications.js      # View notifications
├── services/
│   └── api.js                # API service layer
├── App.js                    # Main app with routing
├── index.js                  # Entry point
└── index.css                 # Global styles
```

## Available Routes

- `/login` - User login
- `/register` - User registration
- `/dashboard` - Main dashboard
- `/applications` - List applications
- `/applications/new` - Create new application
- `/applications/:id` - Application details
- `/applications/:id/appointment` - Book appointment
- `/applications/:id/payment` - Make payment
- `/track` - Track application status
- `/notifications` - View notifications

## API Integration

All API calls are centralized in `src/services/api.js`:
- Authentication
- Applications CRUD
- Document uploads
- Appointments
- Payments
- Tracking
- Notifications

## Technologies Used
- React 18
- React Router v6
- Axios for API calls
- CSS3 for styling
