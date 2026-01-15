from fastapi import APIRouter, Depends, HTTPException, Body
from typing import List
from datetime import datetime
from pydantic import BaseModel
from models import Appointment, Application, User, Notification
from auth import get_current_active_user
from beanie import PydanticObjectId

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])

class AppointmentBooking(BaseModel):
    psk_center: str
    appointment_date: str  # Date string in YYYY-MM-DD format
    time_slot: str

@router.post("/{application_id}")
async def book_appointment(
    application_id: str,
    data: AppointmentBooking,
    current_user: User = Depends(get_current_active_user)
):
    """Book an appointment for an application"""
    # Verify application exists and belongs to user
    application = await Application.get(PydanticObjectId(application_id))
    if not application or application.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Convert date string to datetime
    appointment_datetime = datetime.strptime(data.appointment_date, "%Y-%m-%d")
    
    # Create appointment
    appointment = Appointment(
        application_id=application_id,
        psk_center=data.psk_center,
        appointment_date=appointment_datetime,
        time_slot=data.time_slot
    )
    await appointment.insert()
    
    # Update application status
    from models import ApplicationStatus
    application.status = ApplicationStatus.APPOINTMENT_BOOKED
    application.updated_at = datetime.utcnow()
    await application.save()
    
    # Create notification
    notification = Notification(
        user_id=str(current_user.id),
        title="Appointment Scheduled",
        message=f"Your appointment has been scheduled at {data.psk_center} for {appointment_datetime.strftime('%B %d, %Y')} at {data.time_slot}",
        is_read=False
    )
    await notification.insert()
    
    return {
        "id": str(appointment.id),
        "application_id": str(appointment.application_id),
        "psk_center": appointment.psk_center,
        "appointment_date": appointment.appointment_date,
        "time_slot": appointment.time_slot,
        "created_at": appointment.created_at
    }

@router.get("/")
async def get_appointments(current_user: User = Depends(get_current_active_user)):
    # Get user's applications
    applications = await Application.find(Application.user_id == str(current_user.id)).to_list()
    app_ids = [str(app.id) for app in applications]
    
    # Get appointments for these applications
    appointments = await Appointment.find({"application_id": {"$in": app_ids}}).sort("-created_at").to_list()
    
    return [
        {
            "id": str(appt.id),
            "application_id": str(appt.application_id),
            "psk_center": appt.psk_center,
            "appointment_date": appt.appointment_date,
            "time_slot": appt.time_slot,
            "created_at": appt.created_at
        }
        for appt in appointments
    ]

@router.get("/{appointment_id}")
async def get_appointment(appointment_id: str, current_user: User = Depends(get_current_active_user)):
    appointment = await Appointment.get(PydanticObjectId(appointment_id))
    if not appointment or appointment.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    return {
        "id": str(appointment.id),
        "application_id": str(appointment.application_id),
        "appointment_date": appointment.appointment_date,
        "appointment_type": appointment.appointment_type,
        "status": appointment.status,
        "created_at": appointment.created_at
    }

@router.put("/{appointment_id}/reschedule")
async def reschedule_appointment(
    appointment_id: str,
    new_date: datetime,
    current_user: User = Depends(get_current_active_user)
):
    appointment = await Appointment.get(PydanticObjectId(appointment_id))
    if not appointment or appointment.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    appointment.appointment_date = new_date
    await appointment.save()
    
    return {
        "id": str(appointment.id),
        "appointment_date": appointment.appointment_date,
        "message": "Appointment rescheduled successfully"
    }

@router.delete("/{appointment_id}")
async def cancel_appointment(appointment_id: str, current_user: User = Depends(get_current_active_user)):
    appointment = await Appointment.get(PydanticObjectId(appointment_id))
    if not appointment or appointment.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    appointment.status = "CANCELLED"
    await appointment.save()
    
    return {"message": "Appointment cancelled successfully"}
