from fastapi import APIRouter, Depends, HTTPException
from typing import List
from datetime import datetime, timedelta
from models import Application, Verification, User, ApplicationStatus, Notification, UserRole, Passport
from schemas import VerificationUpdate, VerificationResponse, PassportResponse
from auth import get_current_active_user
import random, string
from beanie import PydanticObjectId
from beanie.operators import In

router = APIRouter(prefix="/api", tags=["Verification & Admin"])

async def create_notification(user_id: str, title: str, message: str):
    notification = Notification(user_id=user_id, title=title, message=message)
    await notification.insert()

@router.get("/psk/applications", response_model=List[dict])
async def get_psk_applications(current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.PSK_OFFICER:
        raise HTTPException(status_code=403, detail="Access denied. PSK Officer only.")
    # Get both pending (payment completed) and verified applications
    applications = await Application.find(
        {"status": {"$in": [ApplicationStatus.PAYMENT_COMPLETED, ApplicationStatus.PSK_VERIFIED]}}
    ).to_list()
    return [{
        "id": str(app.id), 
        "application_number": app.application_number, 
        "full_name": app.full_name, 
        "status": app.status,
        "application_type": app.passport_type,
        "created_at": app.created_at.isoformat() if app.created_at else None
    } for app in applications]

@router.get("/psk/applications/{application_id}")
async def get_psk_application_by_id(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.PSK_OFFICER:
        raise HTTPException(status_code=403, detail="Access denied. PSK Officer only.")
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return {
        "id": str(application.id),
        "application_number": application.application_number,
        "full_name": application.full_name,
        "date_of_birth": application.date_of_birth.isoformat() if application.date_of_birth else None,
        "place_of_birth": application.place_of_birth,
        "gender": application.gender,
        "marital_status": application.marital_status,
        "address": application.address,
        "city": application.city,
        "state": application.state,
        "pincode": application.pincode,
        "father_name": application.father_name,
        "mother_name": application.mother_name,
        "passport_type": application.passport_type,
        "status": application.status,
        "created_at": application.created_at.isoformat() if application.created_at else None,
        "updated_at": application.updated_at.isoformat() if application.updated_at else None
    }

@router.post("/psk/verify/{application_id}")
async def psk_verify_application(application_id: str, verification_data: VerificationUpdate, current_user: User = Depends(get_current_active_user)):
    try:
        if current_user.role != UserRole.PSK_OFFICER:
            raise HTTPException(status_code=403, detail="Access denied.")
        application = await Application.get(PydanticObjectId(application_id))
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        verification = await Verification.find_one(Verification.application_id == str(application_id))
        if not verification:
            verification = Verification(application_id=str(application_id), psk_verified="Pending", police_verified="Pending")
            await verification.insert()
        verification.psk_verified = verification_data.psk_verified
        verification.psk_verified_at = datetime.now()
        verification.psk_officer_id = str(current_user.id)
        if verification_data.psk_remarks:
            verification.psk_remarks = verification_data.psk_remarks
        await verification.save()
        application.status = ApplicationStatus.PSK_VERIFIED
        await application.save()
        await create_notification(application.user_id, "PSK Verification Complete", f"Application {application.application_number} verified at PSK.")
        return {
            "message": "PSK verification completed",
            "verification": {
                "id": str(verification.id),
                "application_id": verification.application_id,
                "psk_verified": verification.psk_verified,
                "psk_remarks": verification.psk_remarks,
                "psk_officer_id": verification.psk_officer_id,
                "psk_verified_at": verification.psk_verified_at.isoformat() if verification.psk_verified_at else None
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in PSK verify: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/police/applications", response_model=List[dict])
async def get_police_applications(current_user: User = Depends(get_current_active_user)):
    try:
        if current_user.role != UserRole.POLICE_OFFICER:
            raise HTTPException(status_code=403, detail="Access denied.")
        # Get all applications that are PSK verified or Police verified
        applications = await Application.find(
            In(Application.status, [ApplicationStatus.PSK_VERIFIED, ApplicationStatus.POLICE_VERIFIED])
        ).to_list()
        
        return [{
            "id": str(app.id), 
            "application_number": app.application_number, 
            "full_name": app.full_name, 
            "address": app.address,
            "city": app.city,
            "state": app.state,
            "application_type": app.passport_type if app.passport_type else "Fresh",
            "status": app.status.value,
            "created_at": app.created_at
        } for app in applications]
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in police applications: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/police/applications/{application_id}")
async def get_police_application_by_id(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.POLICE_OFFICER:
        raise HTTPException(status_code=403, detail="Access denied. Police Officer only.")
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return {
        "id": str(application.id),
        "application_number": application.application_number,
        "full_name": application.full_name,
        "date_of_birth": application.date_of_birth.isoformat() if application.date_of_birth else None,
        "place_of_birth": application.place_of_birth,
        "gender": application.gender,
        "marital_status": application.marital_status,
        "address": application.address,
        "city": application.city,
        "state": application.state,
        "pincode": application.pincode,
        "father_name": application.father_name,
        "mother_name": application.mother_name,
        "passport_type": application.passport_type,
        "status": application.status,
        "created_at": application.created_at.isoformat() if application.created_at else None,
        "updated_at": application.updated_at.isoformat() if application.updated_at else None
    }

@router.post("/police/verify/{application_id}")
async def police_verify_application(application_id: str, verification_data: VerificationUpdate, current_user: User = Depends(get_current_active_user)):
    try:
        if current_user.role != UserRole.POLICE_OFFICER:
            raise HTTPException(status_code=403, detail="Access denied.")
        application = await Application.get(PydanticObjectId(application_id))
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        verification = await Verification.find_one(Verification.application_id == str(application_id))
        if not verification:
            raise HTTPException(status_code=404, detail="Verification not found")
        verification.police_verified = verification_data.police_verified
        verification.police_verified_at = datetime.now()
        verification.police_officer_id = str(current_user.id)
        if verification_data.police_remarks:
            verification.police_remarks = verification_data.police_remarks
        await verification.save()
        application.status = ApplicationStatus.POLICE_VERIFIED
        await application.save()
        await create_notification(application.user_id, "Police Verification Complete", f"Application {application.application_number} police verified.")
        return {
            "message": "Police verification completed",
            "verification": {
                "id": str(verification.id),
                "application_id": verification.application_id,
                "police_verified": verification.police_verified,
                "police_remarks": verification.police_remarks,
                "police_officer_id": verification.police_officer_id,
                "police_verified_at": verification.police_verified_at.isoformat() if verification.police_verified_at else None
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in police verify: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/admin/applications", response_model=List[dict])
async def get_all_applications(current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access denied.")
    applications = await Application.find_all().to_list()
    return [{
        "id": str(app.id), 
        "application_number": app.application_number, 
        "full_name": app.full_name, 
        "status": app.status, 
        "application_type": app.passport_type,
        "created_at": app.created_at
    } for app in applications]

@router.get("/admin/applications/{application_id}")
async def get_admin_application_by_id(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access denied. Admin only.")
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return {
        "id": str(application.id),
        "application_number": application.application_number,
        "full_name": application.full_name,
        "date_of_birth": application.date_of_birth.isoformat() if application.date_of_birth else None,
        "place_of_birth": application.place_of_birth,
        "gender": application.gender,
        "marital_status": application.marital_status,
        "address": application.address,
        "city": application.city,
        "state": application.state,
        "pincode": application.pincode,
        "father_name": application.father_name,
        "mother_name": application.mother_name,
        "passport_type": application.passport_type,
        "status": application.status,
        "created_at": application.created_at.isoformat() if application.created_at else None,
        "updated_at": application.updated_at.isoformat() if application.updated_at else None
    }

@router.post("/admin/approve/{application_id}")
async def approve_application(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access denied.")
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.POLICE_VERIFIED:
        raise HTTPException(status_code=400, detail="Application must be police verified first")
    application.status = ApplicationStatus.APPROVED
    await application.save()
    await create_notification(application.user_id, "Application Approved", f"Your application {application.application_number} has been approved by admin.")
    return {
        "message": "Application approved successfully",
        "application_id": str(application.id),
        "status": application.status
    }

@router.post("/admin/generate-passport/{application_id}")
async def generate_passport(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access denied.")
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.APPROVED:
        raise HTTPException(status_code=400, detail="Application must be approved first")
    # Check if passport already exists
    existing_passport = await Passport.find_one(Passport.application_id == str(application_id))
    if existing_passport:
        raise HTTPException(status_code=400, detail="Passport already generated for this application")
    passport_number = "P" + ''.join(random.choices(string.ascii_uppercase + string.digits, k=7))
    passport = Passport(application_id=str(application_id), passport_number=passport_number, issue_date=datetime.utcnow(), expiry_date=datetime.utcnow() + timedelta(days=3650), delivery_status="Processing")
    await passport.insert()
    application.status = ApplicationStatus.PASSPORT_GENERATED
    await application.save()
    await create_notification(application.user_id, "Passport Generated", f"Passport {passport_number} has been generated for application {application.application_number}.")
    return {
        "message": "Passport generated successfully",
        "passport": {
            "id": str(passport.id),
            "application_id": passport.application_id,
            "passport_number": passport.passport_number,
            "issue_date": passport.issue_date,
            "expiry_date": passport.expiry_date,
            "delivery_status": passport.delivery_status
        }
    }

@router.post("/admin/dispatch/{application_id}")
async def dispatch_passport(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access denied.")
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.PASSPORT_GENERATED:
        raise HTTPException(status_code=400, detail="Passport must be generated first")
    application.status = ApplicationStatus.DISPATCHED
    await application.save()
    await create_notification(application.user_id, "Passport Dispatched", f"Passport for {application.application_number} dispatched.")
    return {"message": "Passport dispatched"}

@router.post("/admin/reject/{application_id}")
async def reject_application(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access denied.")
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.POLICE_VERIFIED:
        raise HTTPException(status_code=400, detail="Only police verified applications can be rejected")
    application.status = ApplicationStatus.REJECTED
    await application.save()
    await create_notification(application.user_id, "Application Rejected", f"Application {application.application_number} has been rejected.")
    return {"message": "Application rejected"}

@router.get("/admin/passport/{application_id}", response_model=PassportResponse)
async def get_passport(application_id: str, current_user: User = Depends(get_current_active_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access denied.")
    passport = await Passport.find_one(Passport.application_id == str(application_id))
    if not passport:
        raise HTTPException(status_code=404, detail="Passport not found")
    return passport
