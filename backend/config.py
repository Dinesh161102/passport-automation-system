from pydantic_settings import BaseSettings
from typing import Optional
import secrets
import warnings

class Settings(BaseSettings):
    MONGODB_URL: str = "mongodb://localhost:27017/passport_db"
    SECRET_KEY: str = "your-secret-key-change-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    UPLOAD_DIR: str = "./uploads"
    ENVIRONMENT: str = "development"
    
    class Config:
        env_file = ".env"
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self._validate_security()
    
    def _validate_security(self):
        """Validate security settings and warn about insecure configurations"""
        if self.SECRET_KEY == "your-secret-key-change-this-in-production":
            if self.ENVIRONMENT == "production":
                raise ValueError(
                    "CRITICAL SECURITY ERROR: Default SECRET_KEY detected in production! "
                    "Set a strong, random SECRET_KEY in your .env file."
                )
            else:
                warnings.warn(
                    "WARNING: Using default SECRET_KEY in development. "
                    "This is acceptable for local development but MUST be changed for production.",
                    UserWarning
                )
        elif len(self.SECRET_KEY) < 32:
            warnings.warn(
                "WARNING: SECRET_KEY should be at least 32 characters long for better security.",
                UserWarning
            )
    
    @classmethod
    def generate_secret_key(cls) -> str:
        """Generate a secure random secret key"""
        return secrets.token_urlsafe(32)

settings = Settings()

# Print security warning if using default key
if settings.SECRET_KEY == "your-secret-key-change-this-in-production":
    print("\n" + "="*70)
    print("⚠️  SECURITY WARNING: Using default SECRET_KEY")
    print("="*70)
    print("For production, generate a new key with:")
    print("  python -c 'import secrets; print(secrets.token_urlsafe(32))'")
    print("Then add it to your .env file:")
    print("  SECRET_KEY=<generated_key>")
    print("="*70 + "\n")
