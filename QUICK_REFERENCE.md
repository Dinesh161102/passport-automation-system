# 🚀 Quick Reference Guide

## Backend Server Status
✅ **RUNNING** on http://127.0.0.1:8000

## Essential Commands

### Start Backend
```powershell
cd "F:\passport Automation Project\backend"
& "F:\passport Automation Project\.venv\Scripts\Activate.ps1"
uvicorn main:app --reload
```

### Run Tests
```powershell
cd "F:\passport Automation Project\backend"
& "F:\passport Automation Project\.venv\Scripts\Activate.ps1"
pip install -r requirements-test.txt
pytest -v
```

### Health Check
```powershell
cd "F:\passport Automation Project\backend"
& "F:\passport Automation Project\.venv\Scripts\Activate.ps1"
python health_check.py
```

## API URLs

- **Base URL**: http://127.0.0.1:8000
- **Swagger Docs**: http://127.0.0.1:8000/docs
- **ReDoc**: http://127.0.0.1:8000/redoc
- **Health**: http://127.0.0.1:8000/health

## Test User Registration (via Swagger)

```json
{
  "email": "testuser@example.com",
  "password": "TestPass123",
  "full_name": "Test User",
  "phone": "+1234567890"
}
```

## Sample Application (via Swagger)

```json
{
  "full_name": "John Doe",
  "date_of_birth": "1990-01-15",
  "place_of_birth": "New York",
  "gender": "Male",
  "marital_status": "Single",
  "address": "123 Main Street, Apartment 4B",
  "city": "New York",
  "state": "New York",
  "pincode": "100001",
  "father_name": "Robert Doe",
  "mother_name": "Jane Doe",
  "passport_type": "Normal"
}
```

## Common Issues & Solutions

### Issue: MongoDB Connection Failed
**Solution**: 
```powershell
# Start MongoDB service
net start MongoDB
# Or start MongoDB manually
mongod
```

### Issue: Import Errors
**Solution**:
```powershell
cd backend
pip install -r requirements.txt
```

### Issue: Port 8000 Already in Use
**Solution**:
```powershell
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

## Validation Rules (Quick Reference)

| Field | Rule |
|-------|------|
| Email | Valid email format |
| Password | 8+ chars, uppercase, lowercase, digit |
| Name | Letters, spaces, dots only |
| Date of Birth | YYYY-MM-DD, age 18+ |
| Pincode | Exactly 6 digits |
| Gender | Male/Female/Other |
| Phone | +followed by 10-15 digits |

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Server Error |

## Project Structure

```
backend/
├── main.py              # FastAPI app & global handlers
├── config.py            # Configuration & security
├── database.py          # MongoDB connection
├── models.py            # Data models
├── schemas.py           # Validation schemas
├── auth.py              # Authentication logic
├── exceptions.py        # Custom exceptions
├── health_check.py      # Health verification
├── routes/              # API endpoints
│   ├── auth_routes.py
│   ├── application_routes.py
│   ├── appointment_routes.py
│   └── ...
└── tests/              # Test suite
    ├── test_auth.py
    ├── test_applications.py
    └── test_schemas.py
```

## Helpful Links

- [Backend Setup Guide](backend/SETUP_COMPLETE.md)
- [Backend Status](BACKEND_STATUS.md)
- [Main README](README.md)
- [Backend Flow](BACKEND_FLOW.md)
