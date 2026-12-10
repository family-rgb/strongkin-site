#!/usr/bin/env python3
"""BOX-ONLY helper: turn the real recording into the two JSON files the homepage voice sample reads.

    python3 tools/voice-sample/make-timings.py /path/to/recording.m4a

writes (next to the site's audio folder):
    assets/audio/voice-sample.peaks.json     bar heights for the waveform (0-1), from the audio's real peaks
    assets/audio/voice-sample.timings.json   {word, start second} for every word of the caption

The script text is the existing words in voice-sample.timings.json, or --script FILE (plain text).
It is NOT part of the website's build and the site does not depend on it. It needs ffmpeg + ffprobe
(peaks) and, for word timings, ONE of: faster-whisper or openai-whisper (pip install, on the box only).
Without either, timings fall back to an even spread over the real duration (--aligner even) and the
script says so. Always listen/watch once after running it; the timings are good, not guaranteed.

Options:  --script FILE   --bars 44   --idle-words 9   --aligner auto|faster-whisper|whisper|even
          --model small.en   --out-dir assets/audio   --dry-run (print, write nothing)
"""
import argparse, array, difflib, json, re, shutil, subprocess, sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[2]


def die(msg):
    print("error: " + msg, file=sys.stderr)
    sys.exit(2)


def duration(audio):
    if not shutil.which("ffprobe"):
        die("ffprobe not found (install ffmpeg)")
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(audio)],
                         capture_output=True, text=True)
    try:
        return float(out.stdout.strip())
    except ValueError:
        die("could not read the duration of " + str(audio))


def peaks(audio, n):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(audio), "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                         capture_output=True).stdout
    a = array.array("h")
    a.frombytes(raw[: len(raw) // 2 * 2])
    if not a:
        die("no audio decoded from " + str(audio))
    step = len(a) / n
    vals = []
    for i in range(n):
        seg = a[int(i * step): max(int((i + 1) * step), int(i * step) + 1)]
        # RMS-ish loudness per slice looks better than a raw max for speech
        vals.append((sum(x * x for x in seg) / len(seg)) ** 0.5)
    top = max(vals) or 1
    # floor so silent slices still show a small bar; gentle curve so quiet words stay visible
    return [round(max(0.12, (v / top) ** 0.7), 3) for v in vals]


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower().replace("\u2019", "'"))


def heard_words(audio, aligner, model):
    """Return [(word, start_seconds)] as heard by a speech model, or None if none is installed."""
    tried = []
    if aligner in ("auto", "faster-whisper"):
        try:
            from faster_whisper import WhisperModel
            m = WhisperModel(model, compute_type="int8")
            segs, _ = m.transcribe(str(audio), word_timestamps=True, language="en")
            return [(w.word.strip(), w.start) for s in segs for w in (s.words or [])], "faster-whisper"
        except ImportError:
            tried.append("faster-whisper")
    if aligner in ("auto", "whisper"):
        try:
            import whisper
            r = whisper.load_model(model).transcribe(str(audio), word_timestamps=True, language="en")
            return [(w["word"].strip(), w["start"]) for s in r["segments"] for w in s.get("words", [])], "whisper"
        except ImportError:
            tried.append("whisper")
    return None, ",".join(tried)


def align(script, heard, dur):
    """Give every script word a start time. Words the model matched keep its time; the rest are interpolated."""
    s = [norm(w) for w in script]
    h = [norm(w) for w, _ in heard]
    t = [None] * len(script)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, s, h, autojunk=False).get_opcodes():
        if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                t[i1 + k] = heard[j1 + k][1]
    known = [i for i, v in enumerate(t) if v is not None]
    if len(known) < max(3, len(script) // 3):
        return None  # too little matched; do not pretend
    # anchors at both ends so interpolation has something to lean on
    if t[0] is None:
        t[0] = 0.0
    if t[-1] is None:
        t[-1] = max(t[i] for i in known) + 0.4
    last = 0
    for i in range(1, len(t)):
        if t[i] is not None:
            for k in range(last + 1, i):
                t[k] = t[last] + (t[i] - t[last]) * (k - last) / (i - last)
            last = i
    out, prev = [], 0.0
    for v in t:  # ascending, inside the clip
        prev = max(prev, min(float(v), dur))
        out.append(round(prev, 2))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio")
    ap.add_argument("--script")
    ap.add_argument("--bars", type=int, default=44)
    ap.add_argument("--idle-words", type=int)
    ap.add_argument("--aligner", default="auto", choices=["auto", "faster-whisper", "whisper", "even"])
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--out-dir", default=str(SITE / "assets/audio"))
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    audio, out = Path(a.audio), Path(a.out_dir)
    if not audio.is_file():
        die("no such file: " + a.audio)
    old = json.loads((out / "voice-sample.timings.json").read_text(encoding="utf-8")) if (out / "voice-sample.timings.json").exists() else {}
    if a.script:
        script = Path(a.script).read_text(encoding="utf-8").split()
    elif old.get("words"):
        script = [w["w"] for w in old["words"]]
    else:
        die("no script: pass --script FILE")
    idle = a.idle_words if a.idle_words is not None else old.get("idle_words", 9)

    dur = round(duration(audio), 2)
    bars = peaks(audio, a.bars)
    times, how = None, "even"
    if a.aligner != "even":
        heard, how = heard_words(audio, a.aligner, a.model)
        if heard is None:
            print("note: no speech model installed (%s); using an EVEN spread. Install one: pip install faster-whisper" % how)
            how = "even"
        else:
            times = align(script, heard, dur)
            if times is None:
                print("note: the model's words matched too little of the script; using an EVEN spread. Check the recording/script.")
                how = "even"
    if times is None:
        times = [round(i * dur / len(script), 2) for i in range(len(script))]

    tim = {"duration": dur, "idle_words": idle, "source": how,
           "words": [{"w": w, "t": t} for w, t in zip(script, times)]}
    pk = {"source": "peaks of " + audio.name, "bars": bars}
    print("duration %.2fs, %d words (%s), %d bars" % (dur, len(script), how, len(bars)))
    print("  " + "  ".join("%s@%s" % (w, t) for w, t in zip(script[:8], times[:8])) + " ...")
    if a.dry_run:
        print("dry run: nothing written")
        return
    out.mkdir(parents=True, exist_ok=True)
    (out / "voice-sample.timings.json").write_text(json.dumps(tim, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (out / "voice-sample.peaks.json").write_text(json.dumps(pk, indent=1) + "\n", encoding="utf-8")
    print("wrote voice-sample.timings.json and voice-sample.peaks.json in " + str(out))
    print("next: python3 tools/voice-sample/apply.py enable")


if __name__ == "__main__":
    main()
