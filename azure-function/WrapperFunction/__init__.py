# WrapperFunction/__init__.py
import os
import logging
from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel, Field
from .settings import settings
from ..services.replicate_client import generate_3d_model
from ..services.blob_storage import save_to_blob
from ..utils.auth import verify_token
from ..models.request import PromptRequest

app = FastAPI(title="Trellis 3D Generator API")

@app.get("/")
def root():
    return {"message": "Trellis 3D Generator API"}

@app.post("/generate")
async def generate_model(
    prompt_request: PromptRequest,
    authorization: str = Header(...),
):
    """Generate a 3D model from a text prompt."""
    # Authenticate user
    if not verify_token(authorization):
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    try:
        # Call Replicate API
        model_url = await generate_3d_model(prompt_request.prompt)

        # Save to Azure Blob Storage
        blob_url = await save_to_blob(model_url, prompt_request.prompt)

        return {
            "message": "3D model generated successfully",
            "model_url": blob_url,
        }

    except Exception as e:
        logging.error(f"Error generating 3D model: {e}")
        raise HTTPException(status_code=500, detail=str(e))
