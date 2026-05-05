# VisionQuery — Open-Vocabulary Object Detection

> Detect any object you can describe, in any image, with no retraining.

![Demo screenshot placeholder — replace with actual screenshot]

---

## Demo

- **Live demo:** _[Deploy to HuggingFace Spaces / Vercel — link TBD]_
- **30-second walkthrough:** _[Screen recording — link TBD]_

---

## Why This Exists

Traditional detectors (YOLO, Faster R-CNN) are trained on a fixed set of classes. Detecting a new category means collecting hundreds of labeled examples, retraining, and redeploying — a cycle that takes days to weeks.

**VisionQuery** uses Grounding DINO, a vision-language model that was pre-trained on image-caption pairs via contrastive learning. At inference time, you give it any natural-language phrase and it finds matching regions in the image — no labeled data, no retraining, no deployment pipeline.

---

## How It Works

Grounding DINO has three main stages:

```
[Image] ──► [Swin Transformer Image Encoder] ──┐
                                                ├──► [Cross-Modal Fusion (Deformable DETR)] ──► [Boxes + Scores]
[Text Query] ──► [BERT Text Encoder] ───────────┘
```

1. **Image Encoder (Swin Transformer):** Extracts multi-scale visual features from the input image.
2. **Text Encoder (BERT):** Encodes the natural-language query into token-level embeddings.
3. **Cross-Modal Fusion:** Bidirectional cross-attention between vision and language tokens lets the model associate image regions with phrases.
4. **Detection Head:** Predicts bounding box coordinates and phrase-grounding scores for each matched region.

---

## Features

- **Natural-language queries** — describe any object in plain English
- **Multi-query** — run multiple distinct queries on one image simultaneously
- **Comparison mode** — run two different queries side-by-side with IoU overlap analysis
- **History panel** — last 10 detections stored locally, one click to reload
- **Example gallery** — 6 pre-loaded scenarios (traffic safety, retail, parking, quality inspection, agriculture, workplace safety)
- **Confidence sliders** — control box and text thresholds independently
- **Download annotated image** — save results as PNG

---

## Stack

**Backend**
- Python 3.10+, FastAPI, Uvicorn
- `transformers` (HuggingFace) — Grounding DINO
- Model: `IDEA-Research/grounding-dino-tiny`
- Pillow (bounding box visualization)

**Frontend**
- Next.js 14 (App Router), TypeScript, Tailwind CSS
- shadcn/ui (base-ui components)
- lucide-react, sonner

---

## Run Locally

### Prerequisites
- Python 3.10+ with pip
- Node.js 18+
- ~1 GB disk space (model download on first run)

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
# API available at http://localhost:8000
# Model downloads automatically on first startup (~700 MB)
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# UI available at http://localhost:3000
```

### Add example images

Place your 6 demo images in `backend/examples/` with these exact filenames:
- `traffic.jpg`
- `shelf.jpg`
- `parking.jpg`
- `tiles.jpg`
- `crops.jpg`
- `construction.jpg`

The metadata is already configured in `backend/examples/examples_metadata.json`.

---

## Limitations & Future Work

- **Abstract queries:** Grounding DINO struggles with relational or abstract descriptions ("the leftmost chair", "an object near the window"). Phrase specificity matters.
- **Fine-grained classes:** Distinguishing visually similar categories (species of birds, specific product SKUs) requires domain-specific fine-tuning.
- **Inference speed:** Slower than single-pass detectors like YOLOv8 due to the language encoding step. Not suitable for real-time video on CPU.
- **Threshold sensitivity:** Results depend on tuning box and text thresholds per domain — there is no universal default.

**Natural next steps:**
- Fine-tune Grounding DINO on a domain-specific dataset (e.g., industrial defect detection) using LoRA or full fine-tuning
- Add video support with frame-by-frame or streaming inference
- Export to ONNX for faster CPU deployment

---

## References

1. Liu, S., Zeng, Z., Ren, T., Li, F., Zhang, H., Yang, J., ... & Zhang, L. (2023). **Grounding DINO: Marrying DINO with Grounded Pre-Training for Open-Set Object Detection.** arXiv:2303.05499.
2. HuggingFace model card: [`IDEA-Research/grounding-dino-tiny`](https://huggingface.co/IDEA-Research/grounding-dino-tiny)
3. Minderer, M., et al. (2022). **Simple Open-Vocabulary Object Detection (OWLv2).** arXiv:2205.06230.
4. Radford, A., et al. (2021). **Learning Transferable Visual Models From Natural Language Supervision (CLIP).** ICML 2021.

---

## Acknowledgements

Built with assistance from Claude (Anthropic) for scaffolding and boilerplate. The detection logic, architecture understanding, and project direction are my own work.

Model weights courtesy of IDEA-Research via HuggingFace Hub.

---

*TIET 2028 · Computer Vision Course Final Project*
