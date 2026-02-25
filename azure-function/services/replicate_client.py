# services/replicate_client.py
import replicate
import os
import logging
from WrapperFunction.settings import settings

# Model versions
GPT_IMAGE_MODEL = "openai/gpt-image-1.5"
TRELLIS_MODEL = "firtoz/trellis:e8f6c45206993f297372f5436b90350817bd9b4a0d52d2a76df50c1c8afa2b3c"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def generate_3d_model(prompt: str) -> str:
    """
    Generate a 3D model using the two-step process:
    1. Generate an image from text using GPT-Image
    2. Convert the image to a 3D model using Trellis
    """
    import tempfile
    
    # Step 1: Generate image from text prompt
    logger.info(f"Generating image from prompt: {prompt}")
    
    image_output = replicate.run(
        GPT_IMAGE_MODEL,
        input={
            "prompt": prompt,
            "quality": "high",
            "background": "auto",
            "moderation": "auto",
            "aspect_ratio": "1:1",
            "output_format": "webp",
            "input_fidelity": "low",
            "number_of_images": 1,
            "output_compression": 90
        }
    )
    
    # Download the generated image
    if image_output and len(image_output) > 0:
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=".webp", prefix="generated_image_"
        ) as temp_file:
            temp_file.write(image_output[0].read())
            image_path = temp_file.name
            logger.info(f"Image saved to: {image_path}")
    else:
        raise Exception("Failed to generate image from prompt")
    
    # Step 2: Generate 3D model from image
    logger.info(f"Generating 3D model from image: {image_path}")
    
    with open(image_path, "rb") as image_file:
        model_output = replicate.run(
            TRELLIS_MODEL,
            input={
                "images": [image_file],
                "texture_size": 2048,
                "mesh_simplify": 0.9,
                "generate_model": True,
                "save_gaussian_ply": True,
                "ss_sampling_steps": 38
            }
        )
    
    # Download the model file
    if model_output and "model_file" in model_output:
        model_file = model_output["model_file"]
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=".glb", prefix="generated_model_"
        ) as temp_file:
            if isinstance(model_file, list) and len(model_file) > 0:
                temp_file.write(model_file[0].read())
            else:
                temp_file.write(model_file.read())
            model_path = temp_file.name
            logger.info(f"3D model saved to: {model_path}")
            return model_path
    
    raise Exception("Failed to generate 3D model from image")
