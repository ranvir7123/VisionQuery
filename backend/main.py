import base64
import io
import json
import logging
import os
import time
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from PIL import Image

from detector import GroundingDinoDetector
from visualizer import build_color_map, draw_detections

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(title="VisionQuery API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

EXAMPLES_DIR = Path(__file__).parent / "examples"
METADATA_FILE = EXAMPLES_DIR / "examples_metadata.json"

# Lazy-loaded detector
_detector: GroundingDinoDetector | None = None


def get_detector() -> GroundingDinoDetector:
    global _detector
    if _detector is None:
        _detector = GroundingDinoDetector()
    return _detector


@app.on_event("startup")
async def startup_event():
    logger.info("VisionQuery API starting up — loading model...")
    get_detector()
    logger.info("Model ready.")


@app.get("/health")
def health():
    return {"status": "ok", "model": "grounding-dino-tiny"}


@app.get("/examples")
def list_examples():
    if not METADATA_FILE.exists():
        return []
    with open(METADATA_FILE) as f:
        return json.load(f)


@app.get("/examples/{example_id}")
def get_example_image(example_id: str):
    if not METADATA_FILE.exists():
        raise HTTPException(404, "Metadata not found")
    with open(METADATA_FILE) as f:
        metadata = json.load(f)
    entry = next((e for e in metadata if e["id"] == example_id), None)
    if not entry:
        raise HTTPException(404, f"Example '{example_id}' not found")
    img_path = EXAMPLES_DIR / entry["filename"]
    if not img_path.exists():
        raise HTTPException(404, f"Image file '{entry['filename']}' not found on disk")
    return FileResponse(img_path, media_type="image/jpeg")


@app.post("/detect")
async def detect(
    image: Annotated[UploadFile, File()],
    queries: Annotated[str, Form()],          # JSON-encoded list[str]
    box_threshold: Annotated[float, Form()] = 0.35,
    text_threshold: Annotated[float, Form()] = 0.25,
):
    # Parse queries
    try:
        query_list: list[str] = json.loads(queries)
        if not isinstance(query_list, list) or not query_list:
            raise ValueError
        query_list = [q.strip() for q in query_list if q.strip()]
        if not query_list:
            raise ValueError
    except Exception:
        raise HTTPException(422, "queries must be a non-empty JSON array of strings")

    # Read image
    try:
        contents = await image.read()
        pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception as e:
        raise HTTPException(400, f"Invalid image: {e}")

    w, h = pil_image.size
    logger.info(f"Detect request: {len(query_list)} queries, image {w}x{h}")

    # Run detection
    detector = get_detector()
    t0 = time.perf_counter()
    try:
        detections = detector.detect(pil_image, query_list, box_threshold, text_threshold)
    except Exception as e:
        logger.exception("Detection failed")
        raise HTTPException(500, f"Detection error: {e}")
    inference_ms = round((time.perf_counter() - t0) * 1000)

    # Draw
    color_map = build_color_map(query_list)
    annotated = draw_detections(pil_image, detections, color_map)

    buf = io.BytesIO()
    annotated.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode()

    return {
        "detections": detections,
        "annotated_image_base64": b64,
        "inference_time_ms": inference_ms,
        "image_dimensions": [w, h],
        "color_map": color_map,
    }
