from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from typing import List
from datetime import datetime
from models import Application, User, ApplicationStatus, Notification, Passport
from schemas import ApplicationCreate, ApplicationResponse, ApplicationUpdate
from auth import get_current_active_user
from beanie import PydanticObjectId
import random
import string
import logging
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
import os
from pathlib import Path

router = APIRouter(prefix="/api/applications", tags=["Applications"])
logger = logging.getLogger(__name__)

def generate_application_number():
    """Generate unique application number"""
    prefix = "PA"
    year = datetime.now().year
    random_str = ''.join(random.choices(string.digits, k=8))
    return f"{prefix}{year}{random_str}"

async def create_notification(user_id: str, title: str, message: str):
    """Helper function to create notifications"""
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message
    )
    await notification.insert()

@router.post("/")
async def create_application(
    application: ApplicationCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Create a new passport application"""
    try:
        # Convert date string to datetime
        dob = datetime.strptime(application.date_of_birth, "%Y-%m-%d")
        
        new_application = Application(
            user_id=str(current_user.id),
            application_number=generate_application_number(),
            full_name=application.full_name,
            date_of_birth=dob,
            place_of_birth=application.place_of_birth,
            gender=application.gender,
            marital_status=application.marital_status,
            address=application.address,
            city=application.city,
            state=application.state,
            pincode=application.pincode,
            father_name=application.father_name,
            mother_name=application.mother_name,
            passport_type=application.passport_type,
            status=ApplicationStatus.DRAFT
        )
        
        await new_application.insert()
        logger.info(f"Application created: {new_application.application_number} for user {current_user.email}")
        
        # Create notification
        await create_notification(
            str(current_user.id), 
            "Application Created",
            f"Your passport application {new_application.application_number} has been created as draft."
        )
        
        return {
            "id": str(new_application.id),
            "user_id": str(new_application.user_id),
            "application_number": new_application.application_number,
            "full_name": new_application.full_name,
            "status": new_application.status,
            "created_at": new_application.created_at,
            "updated_at": new_application.updated_at
        }
    except ValueError as e:
        logger.error(f"Validation error in create_application: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid data: {str(e)}"
        )
    except Exception as e:
        logger.error(f"Error creating application: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while creating the application"
        )

@router.get("/")
async def get_my_applications(
    current_user: User = Depends(get_current_active_user)
):
    """Get all applications for the current user"""
    try:
        applications = await Application.find(Application.user_id == str(current_user.id)).to_list()
        return [
            {
                "id": str(app.id),
                "user_id": str(app.user_id),
                "application_number": app.application_number,
                "full_name": app.full_name,
                "status": app.status,
                "created_at": app.created_at,
                "updated_at": app.updated_at
            }
            for app in applications
        ]
    except Exception as e:
        logger.error(f"Error fetching applications: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching applications"
        )

@router.get("/{application_id}", response_model=ApplicationResponse)
async def get_application(
    application_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific application by ID"""
    try:
        # Convert string ID to PydanticObjectId
        application = await Application.find_one(
            Application.id == PydanticObjectId(application_id),
            Application.user_id == str(current_user.id)
        )
        
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        # Return complete application data
        return ApplicationResponse(
            id=str(application.id),
            user_id=str(application.user_id),
            application_number=application.application_number,
            full_name=application.full_name,
            date_of_birth=application.date_of_birth,
            place_of_birth=application.place_of_birth,
            gender=application.gender,
            marital_status=application.marital_status,
            address=application.address,
            city=application.city,
            state=application.state,
            pincode=application.pincode,
            father_name=application.father_name,
            mother_name=application.mother_name,
            passport_type=application.passport_type,
            status=application.status,
            created_at=application.created_at,
            updated_at=application.updated_at
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching application {application_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching the application"
        )

@router.put("/{application_id}", response_model=ApplicationResponse)
async def update_application(
    application_id: str,
    application_update: ApplicationUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update an existing application"""
    try:
        # Convert string ID to PydanticObjectId
        application = await Application.find_one(
            Application.id == PydanticObjectId(application_id),
            Application.user_id == str(current_user.id)
        )
        
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        # Update fields
        update_data = application_update.dict(exclude_unset=True)
        if "date_of_birth" in update_data:
            update_data["date_of_birth"] = datetime.strptime(update_data["date_of_birth"], "%Y-%m-%d")
        
        for field, value in update_data.items():
            setattr(application, field, value)
        
        application.updated_at = datetime.utcnow()
        await application.save()
        
        logger.info(f"Application updated: {application.application_number}")
        return application
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error in update_application: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid data: {str(e)}"
        )
    except Exception as e:
        logger.error(f"Error updating application {application_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while updating the application"
        )

@router.post("/{application_id}/submit")
async def submit_application(
    application_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Submit an application for processing"""
    try:
        application = await Application.get(PydanticObjectId(application_id))
        
        if not application or application.user_id != str(current_user.id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        application.status = ApplicationStatus.SUBMITTED
        application.updated_at = datetime.utcnow()
        await application.save()
        
        # Create notification
        await create_notification(
            str(current_user.id),
            "Application Submitted",
            f"Your application {application.application_number} has been submitted successfully."
        )
        
        logger.info(f"Application submitted: {application.application_number}")
        return {"message": "Application submitted successfully", "status": application.status}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error submitting application {application_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while submitting the application"
        )

@router.get("/{application_id}/passport")
async def get_passport_details(
    application_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get passport details for an application"""
    try:
        application = await Application.get(PydanticObjectId(application_id))
        
        if not application or application.user_id != str(current_user.id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        passport = await Passport.find_one(Passport.application_id == str(application_id))
        
        if not passport:
            return {
                "passport_generated": False,
                "message": "Passport not yet generated"
            }
        
        return {
            "passport_generated": True,
            "passport_number": passport.passport_number,
            "issue_date": passport.issue_date.isoformat() if passport.issue_date else None,
            "expiry_date": passport.expiry_date.isoformat() if passport.expiry_date else None,
            "courier_name": passport.courier_name,
            "tracking_id": passport.tracking_id,
            "dispatch_date": passport.dispatch_date.isoformat() if passport.dispatch_date else None,
            "delivery_status": passport.delivery_status,
            "application_status": application.status
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching passport details: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching passport details"
        )

@router.get("/{application_id}/passport/download")
async def download_passport_certificate(
    application_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Download passport confirmation certificate as PDF"""
    try:
        application = await Application.get(PydanticObjectId(application_id))
        
        if not application or application.user_id != str(current_user.id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        passport = await Passport.find_one(Passport.application_id == str(application_id))
        
        if not passport:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Passport not yet generated"
            )
        
        # Create PDF
        pdf_dir = Path("temp_pdfs")
        pdf_dir.mkdir(exist_ok=True)
        pdf_path = pdf_dir / f"passport_certificate_{application_id}.pdf"
        
        doc = SimpleDocTemplate(str(pdf_path), pagesize=A4)
        elements = []
        styles = getSampleStyleSheet()
        
        # Custom styles
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#1e40af'),
            spaceAfter=30,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        )
        
        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading2'],
            fontSize=16,
            textColor=colors.HexColor('#1e40af'),
            spaceAfter=12,
            spaceBefore=12,
            fontName='Helvetica-Bold'
        )
        
        # Title
        elements.append(Paragraph("PASSPORT CONFIRMATION CERTIFICATE", title_style))
        elements.append(Spacer(1, 0.3*inch))
        
        # Passport Number - Large and prominent
        passport_num_style = ParagraphStyle(
            'PassportNumber',
            parent=styles['Normal'],
            fontSize=20,
            textColor=colors.HexColor('#059669'),
            alignment=TA_CENTER,
            fontName='Helvetica-Bold',
            spaceAfter=20
        )
        elements.append(Paragraph(f"Passport Number: {passport.passport_number}", passport_num_style))
        elements.append(Spacer(1, 0.3*inch))
        
        # Passport Details Section
        elements.append(Paragraph("Passport Details", heading_style))
        
        passport_data = [
            ['Issue Date:', passport.issue_date.strftime('%B %d, %Y') if passport.issue_date else 'N/A'],
            ['Expiry Date:', passport.expiry_date.strftime('%B %d, %Y') if passport.expiry_date else 'N/A'],
            ['Delivery Status:', passport.delivery_status],
        ]
        
        if passport.tracking_id:
            passport_data.append(['Tracking Number:', passport.tracking_id])
        if passport.dispatch_date:
            passport_data.append(['Dispatch Date:', passport.dispatch_date.strftime('%B %d, %Y')])
        
        passport_table = Table(passport_data, colWidths=[2.5*inch, 4*inch])
        passport_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#e0e7ff')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 11),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('TOPPADDING', (0, 0), (-1, -1), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1'))
        ]))
        elements.append(passport_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Applicant Details Section
        elements.append(Paragraph("Applicant Information", heading_style))
        
        applicant_data = [
            ['Application Number:', application.application_number],
            ['Full Name:', application.full_name],
            ['Date of Birth:', application.date_of_birth.strftime('%B %d, %Y') if application.date_of_birth else 'N/A'],
            ['Gender:', application.gender],
            ['Passport Type:', application.passport_type or 'Regular'],
        ]
        
        applicant_table = Table(applicant_data, colWidths=[2.5*inch, 4*inch])
        applicant_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#e0e7ff')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 11),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('TOPPADDING', (0, 0), (-1, -1), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1'))
        ]))
        elements.append(applicant_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Address Section
        elements.append(Paragraph("Address", heading_style))
        
        address_data = [
            ['Street Address:', application.address or 'N/A'],
            ['City:', application.city or 'N/A'],
            ['State:', application.state or 'N/A'],
            ['Pincode:', application.pincode or 'N/A'],
        ]
        
        address_table = Table(address_data, colWidths=[2.5*inch, 4*inch])
        address_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#e0e7ff')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 11),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('TOPPADDING', (0, 0), (-1, -1), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1'))
        ]))
        elements.append(address_table)
        elements.append(Spacer(1, 0.5*inch))
        
        # Footer
        footer_style = ParagraphStyle(
            'Footer',
            parent=styles['Normal'],
            fontSize=9,
            textColor=colors.grey,
            alignment=TA_CENTER
        )
        elements.append(Paragraph(f"Generated on: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", footer_style))
        elements.append(Paragraph("This is a computer-generated document. No signature is required.", footer_style))
        
        # Build PDF
        doc.build(elements)
        
        return FileResponse(
            path=str(pdf_path),
            filename=f"Passport_Certificate_{passport.passport_number}.pdf",
            media_type="application/pdf"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating passport certificate: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while generating the certificate: {str(e)}"
        )

