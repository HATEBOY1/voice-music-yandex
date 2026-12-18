import io
import os
import wave

import numpy as np
import sherpa_onnx
from fastapi import FastAPI, File, HTTPException, UploadFile

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "ru")
AM_DIR = os.path.join(MODEL_DIR, "am")
LANG_DIR = os.path.join(MODEL_DIR, "lang")

recognizer = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=os.path.join(AM_DIR, "encoder.int8.onnx"),
    decoder=os.path.join(AM_DIR, "decoder.int8.onnx"),
    joiner=os.path.join(AM_DIR, "joiner.int8.onnx"),
    tokens=os.path.join(LANG_DIR, "tokens.txt"),
    num_threads=2,
    sample_rate=16000,
    feature_dim=80,
    decoding_method="greedy_search",
    provider="cpu",
)

app = FastAPI(title="STT (sherpa-onnx)")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    data = await file.read()
    if len(data) < 44:
        raise HTTPException(400, "empty audio")

    try:
        with wave.open(io.BytesIO(data), "rb") as wf:
            if wf.getnchannels() != 1 or wf.getsampwidth() != 2:
                raise HTTPException(400, "WAV must be mono 16-bit")
            if wf.getframerate() != 16000:
                raise HTTPException(400, f"WAV must be 16 kHz, got {wf.getframerate()}")
            pcm_bytes = wf.readframes(wf.getnframes())
    except wave.Error as e:
        raise HTTPException(400, f"bad WAV: {e}")

    if len(pcm_bytes) < 3200:
        return {"text": "", "language": "ru"}

    samples = np.frombuffer(pcm_bytes, dtype=np.int16).astype(np.float32) / 32768.0
    stream = recognizer.create_stream()
    stream.accept_waveform(16000, samples)
    recognizer.decode_stream(stream)
    text = stream.result.text.strip()

    return {"text": text, "language": "ru"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8001)