"""
Test configuration and fixtures
"""
import pytest
from httpx import AsyncClient
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from main import app
from models import User, Application, ApplicationDocument, Appointment, Payment, Verification, Passport, Notification
import os

# Test database URL
TEST_MONGODB_URL = "mongodb://localhost:27017/passport_db_test"

@pytest.fixture
async def test_db():
    """Initialize test database"""
    client = AsyncIOMotorClient(TEST_MONGODB_URL)
    database = client.get_default_database()
    
    await init_beanie(
        database=database,
        document_models=[
            User, Application, ApplicationDocument, Appointment, 
            Payment, Verification, Passport, Notification
        ]
    )
    
    yield database
    
    # Cleanup - drop all collections after tests
    for collection_name in await database.list_collection_names():
        await database[collection_name].drop()
    
    client.close()

@pytest.fixture
async def async_client(test_db):
    """Create async HTTP client for testing"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client

@pytest.fixture
async def test_user(test_db):
    """Create a test user"""
    from auth import get_password_hash
    user = User(
        email="test@example.com",
        password_hash=get_password_hash("TestPass123"),
        full_name="Test User",
        phone="+1234567890"
    )
    await user.insert()
    return user

@pytest.fixture
async def auth_headers(test_user):
    """Get authentication headers for test user"""
    from auth import create_access_token
    token = create_access_token(data={"sub": test_user.email})
    return {"Authorization": f"Bearer {token}"}
