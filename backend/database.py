from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from config import settings

client = AsyncIOMotorClient(settings.MONGODB_URL)
database = client.get_default_database()

async def init_db():
    from models import User, Application, ApplicationDocument, Appointment, Payment, Verification, Passport, Notification
    
    await init_beanie(
        database=database,
        document_models=[
            User,
            Application,
            ApplicationDocument,
            Appointment,
            Payment,
            Verification,
            Passport,
            Notification
        ]
    )
