"""Offline narration with Kokoro-82M (kokoro-onnx). Reads JSON lines {"text", "out"} on stdin,
writes 16-bit mono WAV files and answers {"out", "seconds"} on stdout.
Usage: python tts_server.py MODEL.onnx VOICES.npz VOICE"""
import json, sys
import soundfile as sf
from kokoro_onnx import Kokoro

model, voices, voice = sys.argv[1:4]
kokoro = Kokoro(model, voices)
for line in sys.stdin:
    job = json.loads(line)
    samples, rate = kokoro.create(job["text"], voice=voice, speed=job.get("speed", 1.0), lang="en-us")
    sf.write(job["out"], samples, rate, subtype="PCM_16")
    print(json.dumps({"out": job["out"], "seconds": len(samples) / rate}), flush=True)
