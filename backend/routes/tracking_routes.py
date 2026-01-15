from fastapi import APIRouter, Depends, HTTPException
from typing import List
from models import Application, User, Notification
from auth import get_current_active_user
from beanie import PydanticObjectId

router = APIRouter(prefix="/api", tags=["Tracking & Notifications"])

@router.get("/track/{application_number}")
async def track_application(application_number: str, current_user: User = Depends(get_current_active_user)):
    application = await Application.find_one(Application.application_number == application_number, Application.user_id == str(current_user.id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"application_number": application.application_number, "full_name": application.full_name, "status": application.status, "created_at": application.created_at, "updated_at": application.updated_at}

@router.get("/notifications", response_model=List[dict])
async def get_notifications(current_user: User = Depends(get_current_active_user)):
    notifications = await Notification.find(Notification.user_id == str(current_user.id)).sort("-created_at").to_list()
    return [{"id": str(notif.id), "title": notif.title, "message": notif.message, "is_read": notif.is_read, "created_at": notif.created_at} for notif in notifications]

@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: User = Depends(get_current_active_user)):
    notification = await Notification.get(PydanticObjectId(notification_id))
    if not notification or notification.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Notification not found")
    notification.is_read = True
    await notification.save()
    return {"message": "Notification marked as read"}

@router.delete("/notifications/{notification_id}")
async def delete_notification(notification_id: str, current_user: User = Depends(get_current_active_user)):
    notification = await Notification.get(PydanticObjectId(notification_id))
    if not notification or notification.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Notification not found")
    await notification.delete()
    return {"message": "Notification deleted successfully"}
