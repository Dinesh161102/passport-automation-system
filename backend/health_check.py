"""
Health check and system verification script
Run this to verify all backend components are working correctly
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from config import settings
import sys

async def check_mongodb():
    """Check MongoDB connection"""
    try:
        client = AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=5000)
        await client.admin.command('ping')
        print("✅ MongoDB connection: OK")
        client.close()
        return True
    except Exception as e:
        print(f"❌ MongoDB connection: FAILED - {str(e)}")
        return False

def check_environment():
    """Check environment configuration"""
    issues = []
    
    # Check SECRET_KEY
    if settings.SECRET_KEY == "your-secret-key-change-this-in-production":
        if settings.ENVIRONMENT == "production":
            issues.append("❌ CRITICAL: Default SECRET_KEY in production!")
        else:
            print("⚠️  SECRET_KEY: Using default (OK for development)")
    else:
        if len(settings.SECRET_KEY) < 32:
            issues.append("⚠️  SECRET_KEY: Should be at least 32 characters")
        else:
            print("✅ SECRET_KEY: OK")
    
    # Check MongoDB URL
    if "localhost" in settings.MONGODB_URL and settings.ENVIRONMENT == "production":
        issues.append("⚠️  MongoDB URL: Using localhost in production")
    else:
        print(f"✅ MongoDB URL: {settings.MONGODB_URL}")
    
    # Check upload directory
    import os
    if not os.path.exists(settings.UPLOAD_DIR):
        try:
            os.makedirs(settings.UPLOAD_DIR)
            print(f"✅ Upload directory created: {settings.UPLOAD_DIR}")
        except Exception as e:
            issues.append(f"❌ Upload directory: Failed to create - {str(e)}")
    else:
        print(f"✅ Upload directory exists: {settings.UPLOAD_DIR}")
    
    # Print environment
    print(f"✅ Environment: {settings.ENVIRONMENT}")
    
    return issues

def check_dependencies():
    """Check required Python packages"""
    required_packages = [
        'fastapi', 'uvicorn', 'motor', 'beanie', 'pymongo',
        'pydantic', 'python-jose', 'passlib'
    ]
    
    missing = []
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"✅ Package '{package}': installed")
        except ImportError:
            missing.append(package)
            print(f"❌ Package '{package}': NOT FOUND")
    
    return missing

async def main():
    """Run all health checks"""
    print("\n" + "="*70)
    print("🏥 BACKEND HEALTH CHECK")
    print("="*70 + "\n")
    
    # Check dependencies
    print("📦 Checking Dependencies...")
    missing_packages = check_dependencies()
    print()
    
    # Check environment
    print("⚙️  Checking Environment Configuration...")
    env_issues = check_environment()
    print()
    
    # Check MongoDB
    print("🗄️  Checking Database Connection...")
    db_ok = await check_mongodb()
    print()
    
    # Summary
    print("="*70)
    print("📊 HEALTH CHECK SUMMARY")
    print("="*70)
    
    all_ok = True
    
    if missing_packages:
        print(f"❌ Missing packages: {', '.join(missing_packages)}")
        print("   Run: pip install -r requirements.txt")
        all_ok = False
    
    if env_issues:
        print("\n⚠️  Environment Issues:")
        for issue in env_issues:
            print(f"   {issue}")
        if any("CRITICAL" in issue for issue in env_issues):
            all_ok = False
    
    if not db_ok:
        print("\n❌ Database connection failed")
        print("   Make sure MongoDB is running on:", settings.MONGODB_URL)
        all_ok = False
    
    if all_ok and not env_issues:
        print("\n✅ ALL CHECKS PASSED - Backend is ready!")
    elif all_ok:
        print("\n⚠️  CHECKS PASSED WITH WARNINGS - Review issues above")
    else:
        print("\n❌ SOME CHECKS FAILED - Fix errors above before starting")
        sys.exit(1)
    
    print("="*70 + "\n")

if __name__ == "__main__":
    asyncio.run(main())
