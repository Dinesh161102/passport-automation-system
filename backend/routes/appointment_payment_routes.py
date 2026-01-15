from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from models import Application, Appointment, Payment, User, ApplicationStatus, Notification
from schemas import AppointmentCreate, AppointmentResponse, PaymentCreate, PaymentResponse
from auth import get_current_active_user
import random, string
from beanie import PydanticObjectId

router = APIRouter(prefix="/api", tags=["Appointments & Payments"])

async def create_notification(user_id: str, title: str, message: str):
    notification = Notification(user_id=user_id, title=title, message=message)
    await notification.insert()

@router.post("/appointments/{application_id}", response_model=AppointmentResponse)
async def book_appointment(application_id: str, appointment_data: AppointmentCreate, current_user: User = Depends(get_current_active_user)):
    application = await Application.get(PydanticObjectId(application_id))
    if not application or application.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.DOCUMENTS_UPLOADED:
        raise HTTPException(status_code=400, detail="Documents must be uploaded first")
    existing_appointment = await Appointment.find_one(Appointment.application_id == str(application_id))
    if existing_appointment:
        raise HTTPException(status_code=400, detail="Appointment already booked")
    appointment_date = datetime.strptime(appointment_data.appointment_date, "%Y-%m-%d")
    appointment = Appointment(application_id=str(application_id), psk_center=appointment_data.psk_center, appointment_date=appointment_date, time_slot=appointment_data.time_slot)
    await appointment.insert()
    application.status = ApplicationStatus.APPOINTMENT_BOOKED
    await application.save()
    await create_notification(str(current_user.id), "Appointment Booked", f"Appointment at {appointment_data.psk_center} on {appointment_data.appointment_date}.")
    return appointment

@router.get("/appointments/{application_id}", response_model=AppointmentResponse)
async def get_appointment(application_id: str, current_user: User = Depends(get_current_active_user)):
    appointment = await Appointment.find_one(Appointment.application_id == str(application_id))
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment

@router.post("/payments/{application_id}", response_model=PaymentResponse)
async def process_payment(application_id: str, payment_data: PaymentCreate, current_user: User = Depends(get_current_active_user)):
    application = await Application.get(PydanticObjectId(application_id))
    if not application or application.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.APPOINTMENT_BOOKED:
        raise HTTPException(status_code=400, detail="Appointment must be booked first")
    existing_payment = await Payment.find_one(Payment.application_id == str(application_id))
    if existing_payment:
        raise HTTPException(status_code=400, detail="Payment already completed")
    transaction_id = "TXN" + ''.join(random.choices(string.ascii_uppercase + string.digits, k=12))
    payment = Payment(application_id=str(application_id), amount=payment_data.amount, transaction_id=transaction_id, status="Success")
    await payment.insert()
    application.status = ApplicationStatus.PAYMENT_COMPLETED
    await application.save()
    await create_notification(str(current_user.id), "Payment Successful", f"Payment of ₹{payment_data.amount} completed. TXN: {transaction_id}")
    
    return PaymentResponse(
        id=str(payment.id),
        application_id=str(payment.application_id),
        amount=payment.amount,
        transaction_id=payment.transaction_id,
        status=payment.status,
        payment_date=payment.payment_date
    )

@router.get("/payments/{application_id}", response_model=PaymentResponse)
async def get_payment(application_id: str, current_user: User = Depends(get_current_active_user)):
    payment = await Payment.find_one(Payment.application_id == str(application_id))
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    
    return PaymentResponse(
        id=str(payment.id),
        application_id=str(payment.application_id),
        amount=payment.amount,
        transaction_id=payment.transaction_id,
        status=payment.status,
        payment_date=payment.payment_date
    )
