from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from database import init_db
from routes import auth_routes, application_routes, document_routes, appointment_routes, appointment_payment_routes, verification_admin_routes, tracking_routes
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Passport Automation System",
    description="Complete passport application and management system",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler for validation errors
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors with detailed messages"""
    logger.warning(f"Validation error on {request.url}: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "message": "Validation failed. Please check your input data."
        }
    )

# Global exception handler for unexpected errors
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle unexpected errors gracefully"""
    logger.error(f"Unexpected error on {request.url}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An unexpected error occurred. Please try again later.",
            "timestamp": datetime.utcnow().isoformat()
        }
    )

# Startup event to initialize MongoDB
@app.on_event("startup")
async def startup_event():
    try:
        await init_db()
        logger.info("✅ Database initialized successfully")
        logger.info("🚀 Application startup complete")
    except Exception as e:
        logger.error(f"❌ Failed to initialize database: {str(e)}")
        raise

# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    logger.info("🛑 Application shutting down")

# Include routers
app.include_router(auth_routes.router)
app.include_router(application_routes.router)
app.include_router(document_routes.router)
app.include_router(appointment_routes.router)
app.include_router(appointment_payment_routes.router)
app.include_router(verification_admin_routes.router)
app.include_router(tracking_routes.router)

@app.get("/")
def root():
    return {
        "message": "Welcome to Passport Automation System API",
        "version": "1.0.0",
        "docs": "/docs",
        "database": "MongoDB"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "Passport Automation API", "database": "MongoDB"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
