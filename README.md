# Passport Automation System

A complete end-to-end passport application and management system built with FastAPI (Backend) and React (Frontend).

## Features

### Complete Application Flow
1. User Registration & Login
2. Passport Application Creation
3. Document Upload
4. Appointment Booking
5. Payment Processing (Mock)
6. PSK Verification
7. Police Verification
8. Admin Approval
9. Passport Generation
10. Dispatch & Tracking

### User Roles
- **Applicant**: Create and track applications
- **PSK Officer**: Verify applications at PSK centers
- **Police Officer**: Conduct police verification
- **Admin**: Final approval and passport generation

## Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Beanie**: Async ODM for MongoDB
- **MongoDB**: NoSQL Database
- **JWT**: Authentication
- **Bcrypt**: Password hashing

### Frontend
- **React**: UI library
- **React Router**: Navigation
- **Axios**: HTTP client
- **CSS3**: Styling

## Project Structure
```
passport-automation/
├── backend/
│   ├── routes/          # API endpoints
│   ├── models.py        # Database models
│   ├── schemas.py       # Pydantic schemas
│   ├── auth.py          # Authentication logic
│   ├── database.py      # Database connection
│   ├── config.py        # Configuration
│   ├── main.py          # FastAPI app
│   └── requirements.txt # Python dependencies
└── frontend/
    ├── src/
    │   ├── components/  # React components
    │   ├── services/    # API services
    │   └── App.js       # Main app
    └── package.json     # Node dependencies
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB 4.4+

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Ensure MongoDB is running:
```bash
# Windows (if installed as service)
net start MongoDB

# Or start manually
mongod
```

4. Configure `.env` file (already created in backend folder):
```
MONGODB_URL=mongodb://localhost:27017/passport_db
SECRET_KEY=your-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
UPLOAD_DIR=./uploads
```

6. Run the backend:
```bash
python main.py
```

Backend will run at: `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Frontend will run at: `http://localhost:3000`

## Default User Setup

After starting the backend, you can register users with different roles:

1. **Applicant** (default): Register through the UI
2. **PSK Officer**: Create via API with role="psk_officer"
3. **Police Officer**: Create via API with role="police_officer"
4. **Admin**: Create via API with role="admin"

## Application Status Flow

```
Draft
  ↓
Submitted
  ↓
Documents Uploaded
  ↓
Appointment Booked
  ↓
Payment Completed
  ↓
PSK Verified
  ↓
Police Verified
  ↓
Approved
  ↓
Passport Generated
  ↓
Dispatched
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Applications
- POST `/api/applications/` - Create application
- GET `/api/applications/` - Get all applications
- GET `/api/applications/{id}` - Get application by ID
- PUT `/api/applications/{id}` - Update application
- POST `/api/applications/{id}/submit` - Submit application

### Documents
- POST `/api/documents/{application_id}/upload` - Upload document
- GET `/api/documents/{application_id}/documents` - Get documents

### Appointments
- POST `/api/appointments/{application_id}` - Book appointment

### Payments
- POST `/api/payments/{application_id}` - Process payment

### Tracking
- GET `/api/track/{application_number}` - Track application
- GET `/api/status-history/{application_id}` - Get status history

### Notifications
- GET `/api/notifications` - Get notifications
- PUT `/api/notifications/{id}/read` - Mark as read

## Testing the Application

1. **Register** as a new user
2. **Login** with credentials
3. **Create** a new passport application
4. **Submit** the application
5. **Upload** required documents
6. **Book** an appointment at PSK
7. **Complete** payment
8. **Track** your application status
9. **View** notifications

## Production Deployment

### Backend
- Use production WSGI server (Gunicorn/Uvicorn)
- Set strong SECRET_KEY
- Use environment variables
- Enable HTTPS
- Configure CORS properly

### Frontend
- Build production version: `npm run build`
- Deploy to static hosting (Netlify, Vercel, etc.)
- Update API_URL to production backend

### Database
- Use managed MongoDB service (MongoDB Atlas)
- Enable backups
- Set proper user permissions
- Use connection string with authentication

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- File upload validation
- Input sanitization
- CORS configuration
- Environment variables for secrets

## License
MIT

## Support
For issues and questions, please create an issue in the repository.
