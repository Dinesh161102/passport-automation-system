# Role-Based Authentication System

## System Users

The Passport Automation System has been configured with role-based access control. Different users have access to different dashboards based on their roles.

### Default Login Credentials

These are **fixed credentials** that cannot be changed through the UI:

#### 1. **Applicant** (Regular Users)
- Can register with any email
- Role: `applicant`
- Access: Application submission, tracking, and management

#### 2. **PSK Officer** (Passport Seva Kendra Officer)
- Email: `psk@passport.gov`
- Password: `PSK@2026`
- Role: `psk_officer`
- Access: PSK Dashboard - Verify applications after payment

#### 3. **Police Officer**
- Email: `police@passport.gov`
- Password: `Police@2026`
- Role: `police_officer`
- Access: Police Dashboard - Verify applications after PSK verification

#### 4. **Admin**
- Email: `admin@passport.gov`
- Password: `Admin@2026`
- Role: `admin`
- Access: Admin Dashboard - Approve applications and dispatch passports

## User Workflow

### Applicant Flow:
1. Register → Login → Dashboard
2. Create New Application
3. Submit Application
4. Upload Documents
5. Book Appointment
6. Make Payment
7. Track Status

### PSK Officer Flow:
1. Login with PSK credentials
2. Automatically redirected to PSK Dashboard
3. View applications with "Payment Completed" status
4. Verify application details
5. Approve/Reject verification

### Police Officer Flow:
1. Login with Police credentials
2. Automatically redirected to Police Dashboard
3. View applications with "PSK Verified" status
4. Conduct police verification
5. Approve/Reject verification

### Admin Flow:
1. Login with Admin credentials
2. Automatically redirected to Admin Dashboard
3. View applications with "Police Verified" status
4. Final approval
5. Generate passport
6. Dispatch passport

## Route Protection

- Each role can only access their designated dashboards
- Attempting to access unauthorized routes will redirect to the user's appropriate dashboard
- All routes require authentication (JWT token)

## Re-seeding Users

If you need to recreate the default users:

```bash
cd backend
python seed_users.py
```

## Security Notes

⚠️ **Important**: These credentials are for development only. In production:
1. Change the SECRET_KEY in the backend config
2. Use environment variables for sensitive data
3. Implement password reset functionality
4. Add rate limiting to prevent brute force attacks
5. Use HTTPS for all communications
