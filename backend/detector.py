import logging
import time
from PIL import Image
import torch
from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection

logger = logging.getLogger(__name__)

MODEL_ID = "IDEA-Research/grounding-dino-tiny"


class GroundingDinoDetector:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Using device: {self.device}")
        print(f"[VisionQuery] Loading Grounding DINO on {self.device}...")

        self.processor = AutoProcessor.from_pretrained(MODEL_ID)
        self.model = AutoModelForZeroShotObjectDetection.from_pretrained(MODEL_ID).to(self.device)
        self.model.eval()

        print("[VisionQuery] Model loaded. Running warm-up pass...")
        self._warmup()
        print("[VisionQuery] Warm-up complete. Ready for inference.")

    def _warmup(self):
        dummy = Image.new("RGB", (224, 224), color=(128, 128, 128))
        try:
            self.detect(dummy, ["a person"], box_threshold=0.3, text_threshold=0.25)
        except Exception as e:
            logger.warning(f"Warm-up failed (non-fatal): {e}")

    def detect(
        self,
        image: Image.Image,
        queries: list[str],
        box_threshold: float = 0.35,
        text_threshold: float = 0.25,
    ) -> list[dict]:
        # Grounding DINO expects queries joined with ". " and ending with "."
        text_prompt = ". ".join(q.strip().rstrip(".") for q in queries) + "."
        print(f"[VisionQuery] Prompt: {text_prompt!r} | box_thr={box_threshold} text_thr={text_threshold}")

        inputs = self.processor(
            images=image,
            text=text_prompt,
            return_tensors="pt",
        ).to(self.device)

        with torch.no_grad():
            outputs = self.model(**inputs)

        results = self.processor.post_process_grounded_object_detection(
            outputs,
            inputs["input_ids"],
            threshold=box_threshold,
            text_threshold=text_threshold,
            target_sizes=[image.size[::-1]],  # (H, W)
        )

        detections = []
        if results:
            result = results[0]
            for box, score, label in zip(result["boxes"], result["scores"], result["labels"]):
                x1, y1, x2, y2 = box.tolist()
                label_str = label.strip()
                # Attribute to the matching query
                query_match = self._match_query(label_str, queries)
                detections.append({
                    "label": label_str,
                    "query": query_match,
                    "score": round(float(score), 4),
                    "box": [round(x1), round(y1), round(x2), round(y2)],
                })

        print(f"[VisionQuery] Found {len(detections)} detections.")
        return detections

    def _match_query(self, label: str, queries: list[str]) -> str:
        label_lower = label.lower()
        best = queries[0]
        best_overlap = 0
        for q in queries:
            q_words = set(q.lower().split())
            label_words = set(label_lower.split())
            overlap = len(q_words & label_words)
            if overlap > best_overlap:
                best_overlap = overlap
                best = q
        return best
