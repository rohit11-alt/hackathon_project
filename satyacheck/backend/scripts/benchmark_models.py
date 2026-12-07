"""
SatyaCheck — Model Benchmark Script
Evaluates DeepfakeDetectionService on a labeled folder:
  dataset/
    real/   (authentic images, videos, audio)
    fake/   (AI-generated / deepfake images, videos, audio)

Usage:
  python scripts/benchmark_models.py --dir path/to/dataset
"""
import argparse
import os
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.services.detection import detection_service  # noqa: E402

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
VIDEO_EXTS = {".mp4", ".mov", ".avi", ".mkv", ".webm"}
AUDIO_EXTS = {".mp3", ".wav", ".ogg", ".m4a", ".aac"}


def infer_type(path: Path) -> str:
    ext = path.suffix.lower()
    if ext in IMAGE_EXTS:
        return "image"
    if ext in VIDEO_EXTS:
        return "video"
    if ext in AUDIO_EXTS:
        return "audio"
    return "image"


def main():
    parser = argparse.ArgumentParser(description="Benchmark SatyaCheck detection models.")
    parser.add_argument("--dir", required=True, help="Directory with real/ and fake/ subfolders")
    args = parser.parse_args()

    tp = fp = tn = fn = 0
    latencies = []

    for label_name, is_fake in [("real", False), ("fake", True)]:
        folder = Path(args.dir) / label_name
        if not folder.exists():
            print(f"[SKIP] Missing folder: {folder}")
            continue
        for fpath in sorted(folder.rglob("*")):
            if not fpath.is_file():
                continue
            ftype = infer_type(fpath)
            t0 = time.time()
            res = detection_service.analyze_sync(str(fpath), ftype)
            latencies.append((time.time() - t0) * 1000)
            pred_fake = res.verdict in ("DEEPFAKE", "SUSPICIOUS")
            if is_fake and pred_fake:
                tp += 1
            elif not is_fake and pred_fake:
                fp += 1
            elif not is_fake and not pred_fake:
                tn += 1
            else:
                fn += 1
            print(f"[{label_name.upper()}] {fpath.name:40s} -> {res.verdict:10s} ({round(res.confidence * 100, 1)}%)")

    total = tp + fp + tn + fn
    if total == 0:
        print("No samples evaluated.")
        return

    acc = (tp + tn) / total
    prec = tp / (tp + fp) if (tp + fp) else 0.0
    rec = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) else 0.0
    mean_ms = sum(latencies) / len(latencies)

    print("\n=== Benchmark Summary ===")
    print(f"Samples   : {total} (TP={tp}, FP={fp}, TN={tn}, FN={fn})")
    print(f"Accuracy  : {acc * 100:.1f}%")
    print(f"Precision : {prec * 100:.1f}%")
    print(f"Recall    : {rec * 100:.1f}%")
    print(f"F1 Score  : {f1 * 100:.1f}%")
    print(f"Avg Time  : {mean_ms:.0f} ms")


if __name__ == "__main__":
    main()
