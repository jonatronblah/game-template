# WrapperFunction/settings.py
import os
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_ignore_empty=True, extra="ignore"
    )

    replicate_api_key: str = ""
    azure_blob_connection_string: str = ""
    azure_blob_container_name: str = "trellis-models"
    azure_tennant_id: str = os.getenv("AZURE_TENANT_ID", "your-tenant-id")
    azure_client_id: str = os.getenv("AZURE_CLIENT_ID", "your-client-id")
    azure_audience: str = os.getenv("AZURE_AUDIENCE", "api://your-api-scope")
    jwt_secret_key: str = os.getenv("JWT_SECRET_KEY", "fallback-key")


settings = Settings()
