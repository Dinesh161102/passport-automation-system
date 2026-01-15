from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
from pathlib import Path
import shutil
from database import get_db
from models import Application, Document, User, ApplicationStatus, Notification
from schemas import DocumentResponse
from auth import get_current_active_user
from config import settings
import os

router = APIRouter(prefix="/api/documents", tags=["Documents"])

# Create upload directory if it doesn't exist
UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".pdf"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def validate_file(file: UploadFile):
    """Validate file type and size"""
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type {ext} not allowed. Allowed: {ALLOWED_EXTENSIONS}")
    return True

def create_notification(db: Session, user_id: int, title: str, message: str):
    """Helper function to create notifications"""
    notification = Notification(user_id=user_id, title=title, message=message)
    db.add(notification)
    db.commit()

@router.post("/{application_id}/upload", response_model=DocumentResponse)
async def upload_document(
    application_id: int,
    file: UploadFile = File(...),
    document_type: str = Form(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Verify application belongs to user
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.user_id == current_user.id
    ).first()
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Validate file
    validate_file(file)
    
    # Create directory for this application
    app_dir = UPLOAD_DIR / str(application_id)
    app_dir.mkdir(exist_ok=True)
    
    # Save file
    file_path = app_dir / file.filename
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Get file size
    file_size = os.path.getsize(file_path)
    
    # Save document record
    document = Document(
        application_id=application_id,
        document_type=document_type,
        file_name=file.filename,
        file_path=str(file_path),
        file_size=file_size
    )
    
    db.add(document)
    
    # Update application status
    if application.status == ApplicationStatus.SUBMITTED:
        application.status = ApplicationStatus.DOCUMENTS_UPLOADED
        create_notification(
            db,
            current_user.id,
            "Documents Uploaded",
            f"Documents for application {application.application_number} uploaded successfully."
        )
    
    db.commit()
    db.refresh(document)
    
    return document

@router.get("/{application_id}/documents", response_model=List[DocumentResponse])
def get_documents(
    application_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Verify application belongs to user
    application = db.query(Application).filter(
        Application.id == application_id,
        Application.user_id == current_user.id
    ).first()
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    documents = db.query(Document).filter(Document.application_id == application_id).all()
    return documents

@router.delete("/{document_id}")
def delete_document(
    document_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    document = db.query(Document).filter(Document.id == document_id).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Verify application belongs to user
    application = db.query(Application).filter(
        Application.id == document.application_id,
        Application.user_id == current_user.id
    ).first()
    
    if not application:
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    # Delete file from filesystem
    try:
        os.remove(document.file_path)
    except:
        pass
    
    # Delete record
    db.delete(document)
    db.commit()
    
    return {"message": "Document deleted successfully"}
