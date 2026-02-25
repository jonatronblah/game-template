# Azure Function for Trellis 3D Model Generator

This Azure Function app uses FastAPI to act as an authenticated intermediary between a public-facing website and the Replicate API for Microsoft Trellis 3D model generator.

## Features

- **FastAPI**: High-performance async web framework
- **Authentication**: JWT token validation (Azure AD ready)
- **Two-Step Generation**:
  1. Generates an image from text using OpenAI GPT-Image
  2. Converts the image to a 3D model using Firtoz Trellis
- **Azure Blob Storage**: Saves generated GLB models
- **Replicate Python Client**: Uses official replicate-python SDK

## Project Structure

```
azure-function/
├── function_app.py          # Azure Function entry point
├── requirements.txt         # Python dependencies
├── host.json               # Function app configuration
├── .env.example            # Environment variables template
├── WrapperFunction/        # FastAPI app
│   ├── __init__.py
│   └── settings.py
├── models/                 # Pydantic models
│   ├── __init__.py
│   └── request.py
├── services/               # Business logic
│   ├── __init__.py
│   ├── replicate_client.py
│   └── blob_storage.py
└── utils/                  # Utilities
    ├── __init__.py
    └── auth.py
```

## Setup

### 1. Install Dependencies

```bash
cd azure-function
pip install -r requirements.txt
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your actual credentials:

- `REPLICATE_API_KEY`: Your Replicate API key
- `AZURE_BLOB_CONNECTION_STRING`: Your Azure Blob Storage connection string
- `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_AUDIENCE`: Azure AD settings (optional)
- `JWT_SECRET_KEY`: Secret key for JWT validation

### 3. Update Model Versions (if needed)

Edit `services/replicate_client.py` to update the model versions:

```python
GPT_IMAGE_MODEL = "openai/gpt-image-1.5"
TRELLIS_MODEL = "firtoz/trellis:e8f6c45206993f297372f5436b90350817bd9b4a0d52d2a76df50c1c8afa2b3c"
```

## Local Development

### Start the Function App

```bash
func start
```

### Test the API

```bash
curl -X POST http://localhost:7071/generate \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"a blue car"}'
```

## Deployment

### Prerequisites

- Azure Functions Core Tools
- Azure CLI
- Azure subscription

### Deploy to Azure

```bash
# Login to Azure
az login

# Set subscription
az account set --subscription <subscription-id>

# Deploy
func azure functionapp publish <YourFunctionAppName>
```

### Create Azure Resources

```bash
# Create resource group
az group create --name trellis-3d-api-rg --location eastus

# Create storage account
az storage account create --name trellis3dapi --location eastus --resource-group trellis-3d-api-rg --sku Standard_LRS

# Create function app
az functionapp create --name trellis-3d-api --resource-group trellis-3d-api-rg --consumption-plan-location eastus --runtime python --runtime-version 3.11 --functions-version 4 --storage-account trellis3dapi
```

### Configure Application Settings

```bash
# Set environment variables
az functionapp config appsettings set --name trellis-3d-api --resource-group trellis-3d-api-rg \
  --settings REPLICATE_API_KEY=your_key \
  AZURE_BLOB_CONNECTION_STRING=your_connection_string
```

## How It Works

The function implements a two-step generation process:

1. **Text to Image**: Uses `openai/gpt-image-1.5` to generate a high-quality image from the user's text prompt
2. **Image to 3D**: Uses `firtoz/trellis` to convert the generated image into a 3D model
3. **Storage**: Saves the resulting GLB file to Azure Blob Storage

## Security

1. **Authentication**: The app validates JWT tokens from the Authorization header
2. **API Keys**: Store sensitive keys in Azure App Service settings, not in code
3. **Input Validation**: Prompt length is limited to 1-500 characters
4. **Error Handling**: Proper error responses without exposing sensitive details

## Usage

### Generate 3D Model

```bash
curl -X POST https://<your-func>.azurewebsites.net/generate \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"a red house with a garden"}'
```

Response:

```json
{
  "message": "3D model generated successfully",
  "model_url": "https://<storage-account>.blob.core.windows.net/trellis-models/trellis_<uuid>.glb"
}
```

## Resources

- [Azure Functions Documentation](https://learn.microsoft.com/en-us/azure/azure-functions/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Replicate API Documentation](https://replicate.com/docs)
- [Azure Blob Storage SDK](https://learn.microsoft.com/en-us/python/api/azure-storage-blob/)
