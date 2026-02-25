# services/blob_storage.py
from azure.storage.blob.aio import BlobServiceClient
import uuid
import logging
from pathlib import Path
from WrapperFunction.settings import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def save_to_blob(model_path: str, prompt: str) -> str:
    """
    Upload the local model file to Azure Blob Storage.
    Returns the blob URL.
    """
    # Read the model file
    model_data = Path(model_path).read_bytes()
    
    # Generate unique blob name based on prompt hash
    blob_name = f"trellis_{uuid.uuid4()}.glb"

    # Create blob client
    blob_service_client = BlobServiceClient.from_connection_string(
        settings.azure_blob_connection_string
    )
    container_client = blob_service_client.get_container_client(
        settings.azure_blob_container_name
    )

    # Upload
    blob_client = container_client.get_blob_client(blob_name)
    await blob_client.upload_blob(model_data, overwrite=True)

    logger.info(f"Uploaded model to blob: {blob_name}")

    # Return blob URL (use generate_sas_url for secure access)
    return blob_client.url
