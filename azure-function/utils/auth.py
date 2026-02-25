# utils/auth.py
import os
import jwt
from jwt.exceptions import InvalidTokenError
from dotenv import load_dotenv
from WrapperFunction.settings import settings

load_dotenv()

# Define allowed audience
allowed_audience = os.getenv("AZURE_AUDIENCE", settings.azure_audience)


def verify_token(auth_header: str) -> bool:
    """
    Verify JWT token from Authorization header.
    Expected format: Bearer <token>
    """
    try:
        if not auth_header.startswith("Bearer "):
            return False
        token = auth_header.split(" ")[1]

        # In production, use Azure AD JWKS URI to fetch keys
        # For now, using secret key or placeholder for demo
        signing_key = os.getenv("JWT_SECRET_KEY", settings.jwt_secret_key)
        payload = jwt.decode(
            token, signing_key, algorithms=["HS256"], audience=allowed_audience
        )
        return True
    except InvalidTokenError:
        return False
