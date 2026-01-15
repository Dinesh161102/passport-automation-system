"""
Seed script to create default system users (PSK Officer, Police Officer, Admin)
Run this once to create the default user accounts
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models import User, UserRole
from auth import get_password_hash
from config import settings

async def seed_users():
    """Create default system users if they don't exist"""
    
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    database = client.get_default_database()
    
    # Initialize Beanie
    await init_beanie(database=database, document_models=[User])
    
    # Default users with fixed credentials
    default_users = [
        {
            "email": "psk@passport.gov",
            "password": "PSK@2026",
            "full_name": "PSK Officer",
            "phone": "1234567890",
            "role": UserRole.PSK_OFFICER
        },
        {
            "email": "police@passport.gov",
            "password": "Police@2026",
            "full_name": "Police Officer",
            "phone": "1234567891",
            "role": UserRole.POLICE_OFFICER
        },
        {
            "email": "admin@passport.gov",
            "password": "Admin@2026",
            "full_name": "System Admin",
            "phone": "1234567892",
            "role": UserRole.ADMIN
        }
    ]
    
    print("\n🔐 Seeding Default System Users...")
    print("=" * 60)
    
    for user_data in default_users:
        # Check if user already exists
        existing_user = await User.find_one(User.email == user_data["email"])
        
        if existing_user:
            print(f"✓ User already exists: {user_data['email']}")
        else:
            # Create new user
            new_user = User(
                email=user_data["email"],
                password_hash=get_password_hash(user_data["password"]),
                full_name=user_data["full_name"],
                phone=user_data["phone"],
                role=user_data["role"]
            )
            await new_user.insert()
            print(f"✅ Created user: {user_data['email']} | Password: {user_data['password']}")
    
    print("=" * 60)
    print("\n📋 Default Login Credentials:")
    print("-" * 60)
    print("PSK Officer:")
    print("  Email: psk@passport.gov")
    print("  Password: PSK@2026")
    print()
    print("Police Officer:")
    print("  Email: police@passport.gov")
    print("  Password: Police@2026")
    print()
    print("Admin:")
    print("  Email: admin@passport.gov")
    print("  Password: Admin@2026")
    print("-" * 60)
    print("\n✅ Seeding complete!\n")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_users())
