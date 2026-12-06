"""
VieNeu-TTS local inference worker for VDS Motion Studio.
Loads the VieNeu-TTS ONNX/CPU model once and supports:
  - --list-voices: inspect installed VieNeu version, model, and preset voices
  - --samples <output_dir>: generate Northern male voice samples (0.90x, 0.95x, 1.00x)
    and print benchmark metrics (duration, inference time, RTF, RAM)
  - --batch <manifest.json>: synthesize multiple scenes reusing a single loaded model
"""
import argparse
import json
import os
import subprocess
import sys
import time
import tracemalloc


def get_rss_mb() -> float:
    try:
        import ctypes
        from ctypes import wintypes

        class PROCESS_MEMORY_COUNTERS(ctypes.Structure):
            _fields_ = [
                ("cb", wintypes.DWORD),
                ("PageFaultCount", wintypes.DWORD),
                ("PeakWorkingSetSize", ctypes.c_size_t),
                ("WorkingSetSize", ctypes.c_size_t),
                ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                ("PagefileUsage", ctypes.c_size_t),
                ("PeakPagefileUsage", ctypes.c_size_t),
            ]

        counters = PROCESS_MEMORY_COUNTERS()
        counters.cb = ctypes.sizeof(PROCESS_MEMORY_COUNTERS)
        handle = ctypes.windll.kernel32.GetCurrentProcess()
        if ctypes.windll.psapi.GetProcessMemoryInfo(
            handle, ctypes.byref(counters), counters.cb
        ):
            return round(counters.WorkingSetSize / (1024 * 1024), 1)
    except Exception:
        pass
    return 0.0


def probe_duration_sec(file_path: str) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            file_path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def apply_tempo(input_wav: str, output_wav: str, speed: float) -> None:
    if abs(speed - 1.0) < 0.005:
        if os.path.abspath(input_wav) != os.path.abspath(output_wav):
            import shutil

            shutil.copyfile(input_wav, output_wav)
        return
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            input_wav,
            "-af",
            f"atempo={speed:.2f}",
            "-ar",
            "48000",
            output_wav,
        ],
        check=True,
    )


def init_engine():
    import vieneu
    from vieneu import Vieneu

    t0 = time.perf_counter()
    tts = Vieneu()
    load_sec = round(time.perf_counter() - t0, 2)
    version = getattr(vieneu, "__version__", "installed")
    return tts, version, load_sec


def list_voices_mode():
    tts, version, load_sec = init_engine()
    voices = tts.list_preset_voices()
    info = {
        "vieneuVersion": version,
        "modelLoadSec": load_sec,
        "rssMb": get_rss_mb(),
        "voices": [
            {"description": desc, "id": vid} for desc, vid in voices
        ],
    }
    print(json.dumps(info, ensure_ascii=False, indent=2))
    if hasattr(tts, "close"):
        tts.close()


def synthesize_one(tts, text: str, voice_id: str, out_path: str, speed: float = 1.0):
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    voice_data = tts.get_preset_voice(voice_id)

    t0 = time.perf_counter()
    audio = tts.infer(text=text, voice=voice_data)
    infer_sec = time.perf_counter() - t0

    raw_wav = out_path if abs(speed - 1.0) < 0.005 else f"{out_path}.base.wav"
    tts.save(audio, raw_wav)

    if abs(speed - 1.0) >= 0.005:
        apply_tempo(raw_wav, out_path, speed)
        if os.path.exists(raw_wav):
            os.remove(raw_wav)

    duration_sec = probe_duration_sec(out_path)
    rtf = round(infer_sec / max(0.01, duration_sec), 3)
    return {
        "outputPath": os.path.abspath(out_path),
        "durationSec": round(duration_sec, 3),
        "inferenceSec": round(infer_sec, 3),
        "rtf": rtf,
        "rssMb": get_rss_mb(),
    }


def samples_mode(output_dir: str, text: str):
    tracemalloc.start()
    tts, version, load_sec = init_engine()
    all_voices = tts.list_preset_voices()

    # Select Northern male voices (prioritizing Binh and Tuyen)
    northern_males = []
    for desc, vid in all_voices:
        desc_l = f"{desc} {vid}".lower()
        is_north = "north" in desc_l or "bắc" in desc_l or "bac" in desc_l
        is_male = "male" in desc_l or "nam" in desc_l
        if vid.lower() in ("binh", "tuyen") or (is_north and is_male):
            northern_males.append((desc, vid))

    # Deduplicate while preserving priority (Binh, Tuyen first)
    seen = set()
    ordered = []
    for target in ("Binh", "Tuyen"):
        for desc, vid in northern_males:
            if vid.lower() == target.lower() and vid not in seen:
                ordered.append((desc, vid))
                seen.add(vid)
    for desc, vid in northern_males:
        if vid not in seen:
            ordered.append((desc, vid))
            seen.add(vid)

    # Cap to top 2-3 Northern male voices (Binh, Tuyen, plus 1 extra if present)
    selected = ordered[:3]
    os.makedirs(output_dir, exist_ok=True)

    results = []
    speeds = [0.90, 0.95, 1.00]
    for desc, vid in selected:
        # Generate base 1.00x audio once per voice and produce 0.90x / 0.95x / 1.00x
        base_out = os.path.join(output_dir, f"vieneu-{vid.lower()}-1.00x.wav")
        base_metrics = synthesize_one(tts, text, vid, base_out, speed=1.00)
        results.append(
            {
                "voiceId": vid,
                "voiceDescription": desc,
                "speed": 1.00,
                **base_metrics,
            }
        )
        for spd in (0.90, 0.95):
            spd_out = os.path.join(output_dir, f"vieneu-{vid.lower()}-{spd:.2f}x.wav")
            t0 = time.perf_counter()
            apply_tempo(base_out, spd_out, spd)
            tempo_sec = time.perf_counter() - t0
            dur = probe_duration_sec(spd_out)
            results.append(
                {
                    "voiceId": vid,
                    "voiceDescription": desc,
                    "speed": spd,
                    "outputPath": os.path.abspath(spd_out),
                    "durationSec": round(dur, 3),
                    "inferenceSec": round(base_metrics["inferenceSec"] + tempo_sec, 3),
                    "rtf": round(base_metrics["inferenceSec"] / max(0.01, dur), 3),
                    "rssMb": get_rss_mb(),
                }
            )

    report = {
        "vieneuVersion": version,
        "modelLoadSec": load_sec,
        "allVoicesCount": len(all_voices),
        "allNorthernMaleVoices": [
            {"id": vid, "description": desc} for desc, vid in ordered
        ],
        "samples": results,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if hasattr(tts, "close"):
        tts.close()


def batch_mode(manifest_path: str):
    with open(manifest_path, "r", encoding="utf-8") as f:
        items = json.load(f)

    tts, version, load_sec = init_engine()
    outputs = []
    for item in items:
        metrics = synthesize_one(
            tts,
            text=item["text"],
            voice_id=item.get("voiceId", "Binh"),
            out_path=item["outputPath"],
            speed=float(item.get("speed", 0.95)),
        )
        outputs.append({"id": item.get("id", ""), **metrics})

    print(
        json.dumps(
            {
                "vieneuVersion": version,
                "modelLoadSec": load_sec,
                "results": outputs,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    if hasattr(tts, "close"):
        tts.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--list-voices", action="store_true")
    parser.add_argument("--samples", type=str, help="Output directory for voice samples")
    parser.add_argument("--text", type=str, default="")
    parser.add_argument("--batch", type=str, help="JSON manifest path for batch synthesis")
    args = parser.parse_args()

    if args.list_voices:
        list_voices_mode()
    elif args.samples:
        sample_text = args.text or (
            "Bạn có biết rằng ánh sáng từ Mặt Trời phải vượt qua khoảng cách gần "
            "một trăm năm mươi triệu ki-lô-mét để đến được Trái Đất? Mặc dù ánh sáng "
            "di chuyển với tốc độ gần ba trăm nghìn ki-lô-mét mỗi giây, hành trình này "
            "vẫn mất khoảng tám phút hai mươi giây. Vũ trụ rộng lớn hơn rất nhiều so với "
            "những gì chúng ta có thể tưởng tượng."
        )
        samples_mode(args.samples, sample_text)
    elif args.batch:
        batch_mode(args.batch)
    else:
        parser.print_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
