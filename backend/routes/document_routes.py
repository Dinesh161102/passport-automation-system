from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from typing import List
from pathlib import Path
import shutil
from models import Application, ApplicationDocument, User, ApplicationStatus, Notification
from schemas import DocumentResponse
from auth import get_current_active_user
from config import settings
import os
from beanie import PydanticObjectId

router = APIRouter(prefix="/api/documents", tags=["Documents"])
UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".pdf"}

def validate_file(file: UploadFile):
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type {ext} not allowed.")
    return True

async def create_notification(user_id: str, title: str, message: str):
    notification = Notification(user_id=user_id, title=title, message=message)
    await notification.insert()

@router.post("/{application_id}/upload")
async def upload_document(application_id: str, file: UploadFile = File(...), document_type: str = Form(...), current_user: User = Depends(get_current_active_user)):
    application = await Application.get(PydanticObjectId(application_id))
    if not application or application.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Application not found")
    validate_file(file)
    app_dir = UPLOAD_DIR / str(application_id)
    app_dir.mkdir(exist_ok=True)
    file_path = app_dir / file.filename
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    file_size = os.path.getsize(file_path)
    document = ApplicationDocument(application_id=str(application_id), document_type=document_type, file_name=file.filename, file_path=str(file_path), file_size=file_size)
    await document.insert()
    if application.status == ApplicationStatus.SUBMITTED:
        application.status = ApplicationStatus.DOCUMENTS_UPLOADED
        await application.save()
        await create_notification(str(current_user.id), "Documents Uploaded", f"Documents for {application.application_number} uploaded.")
    return {
        "id": str(document.id),
        "application_id": str(document.application_id),
        "document_type": document.document_type,
        "file_name": document.file_name,
        "file_path": str(document.file_path),
        "file_size": document.file_size,
        "uploaded_at": document.uploaded_at
    }

@router.get("/{application_id}/documents")
async def get_documents(application_id: str, current_user: User = Depends(get_current_active_user)):
    application = await Application.get(PydanticObjectId(application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    # Allow applicant owner OR PSK/Police/Admin officers to view documents
    from models import UserRole
    if application.user_id != str(current_user.id) and current_user.role not in [UserRole.PSK_OFFICER, UserRole.POLICE_OFFICER, UserRole.ADMIN]:
        raise HTTPException(status_code=403, detail="Access denied")
    documents = await ApplicationDocument.find(ApplicationDocument.application_id == str(application_id)).to_list()
    return [
        {
            "id": str(doc.id),
            "application_id": str(doc.application_id),
            "document_type": doc.document_type,
            "file_name": doc.file_name,
            "file_path": str(doc.file_path),
            "file_size": doc.file_size,
            "uploaded_at": doc.uploaded_at
        }
        for doc in documents
    ]

@router.get("/view/{document_id}")
async def view_document(document_id: str, current_user: User = Depends(get_current_active_user)):
    """Serve document file for viewing"""
    from fastapi.responses import FileResponse
    from models import UserRole
    
    document = await ApplicationDocument.get(PydanticObjectId(document_id))
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    application = await Application.get(PydanticObjectId(document.application_id))
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Allow applicant owner OR PSK/Police/Admin officers to view documents
    if application.user_id != str(current_user.id) and current_user.role not in [UserRole.PSK_OFFICER, UserRole.POLICE_OFFICER, UserRole.ADMIN]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    file_path = Path(document.file_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(path=str(file_path), filename=document.file_name)

@router.delete("/{document_id}")
async def delete_document(document_id: str, current_user: User = Depends(get_current_active_user)):
    document = await ApplicationDocument.get(PydanticObjectId(document_id))
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    application = await Application.get(PydanticObjectId(document.application_id))
    if not application or application.user_id != str(current_user.id):
        raise HTTPException(status_code=403, detail="Unauthorized")
    try:
        os.remove(document.file_path)
    except:
        pass
    await document.delete()
    return {"message": "Document deleted successfully"}
