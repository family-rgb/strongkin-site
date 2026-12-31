#!/usr/bin/env python3
"""Switch the homepage voice sample on or off.

The site has no build step, so the "flag" is the audio file itself:

    assets/audio/voice-sample.m4a   present  -> `apply.py enable` adds the section to index.html
                                    missing  -> the section cannot be added; index.html stays as it is

    python3 tools/voice-sample/apply.py status    # what state is index.html in?
    python3 tools/voice-sample/apply.py enable    # needs the .m4a; (re)builds the section from the two JSON files
    python3 tools/voice-sample/apply.py disable   # removes every trace; index.html is byte-identical to before
    python3 tools/voice-sample/apply.py check     # exit 1 if the page and the audio file disagree (use before pushing)

`enable` adds exactly three marked blocks to index.html (the player, one stylesheet link, one deferred
script). Nothing else in the page is touched. When the sample is off, voice-sample.css/.js are not
referenced anywhere, so visitors download nothing extra. Standard library only.
"""
import html, json, re, sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[2]
INDEX = SITE / "index.html"
AUDIO_REL = "assets/audio/voice-sample.m4a"
AUDIO = SITE / AUDIO_REL
TIMINGS = SITE / "assets/audio/voice-sample.timings.json"
PEAKS = SITE / "assets/audio/voice-sample.peaks.json"
# Since Dec 15, 2026 the sample is Mishel telling a story about Adrian as a baby, with his baby photo.
# The caption is static (no word-by-word highlighting), so the section is kept here as a template.
SECTION_FILE = SITE / "tools/voice-sample/section.html"

M_HEAD = ("<!--vs:head-->", "<!--/vs:head-->")
M_SEC = ("<!--vs:section-->", "<!--/vs:section-->")
M_JS = ("<!--vs:script-->", "<!--/vs:script-->")
LEAD = re.compile(r'(<p class="lead">[^<]*</p>)(<div class="signup-card(?: hero-signup)?">)')

PLAY = '<svg class="ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.52.86l11.6-7.2a1 1 0 0 0 0-1.72L8.52 3.94A1 1 0 0 0 7 4.8z"/></svg>'
PAUSE = '<svg class="ic-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/></svg>'
LOAD = '<svg class="ic-load" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 1 1-8.5 8.5"/></svg>'


def die(msg, code=2):
    print("error: " + msg, file=sys.stderr)
    sys.exit(code)


def mm_ss(sec):
    sec = int(round(sec))
    return "%d:%02d" % (sec // 60, sec % 60)


def load_json(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        die("cannot read %s: %s" % (p.relative_to(SITE), e))


def build_section():
    pk = load_json(PEAKS)
    bars = pk["bars"]
    if not bars or not all(0 <= b <= 1 for b in bars):
        die("peaks must be a non-empty list between 0 and 1")
    tpl = SECTION_FILE.read_text(encoding="utf-8").strip()
    bar_html = "".join('<i style="--p:%s"></i>' % ("%g" % b) for b in bars)
    if tpl.count("{{BARS}}") != 1:
        die("section.html must contain {{BARS}} exactly once")
    return tpl.replace("{{BARS}}", bar_html)


def strip(s):
    for a, b in (M_HEAD, M_SEC, M_JS):
        s = re.sub(re.escape(a) + ".*?" + re.escape(b), "", s, flags=re.S)
    return s


def state(s):
    return all(m[0] in s for m in (M_HEAD, M_SEC, M_JS))


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    src = INDEX.read_text(encoding="utf-8")
    on = state(src)
    have = AUDIO.is_file() and AUDIO.stat().st_size > 0
    if cmd == "status":
        print("audio file (%s): %s" % (AUDIO_REL, "present" if have else "MISSING"))
        print("index.html: voice sample %s" % ("ON" if on else "off"))
    elif cmd == "check":
        ok = on == have
        print("audio %s, index.html %s -> %s" % ("present" if have else "missing", "on" if on else "off", "OK" if ok else "MISMATCH"))
        if on:
            sec = src.split(M_SEC[0])[1].split(M_SEC[1])[0]
            if "vs-baby-portrait.webp" not in sec or 'class="vs-cap vs-cap-static"' not in sec:
                print("page does not have the mom-and-baby section; run enable again")
                ok = False
            n = len(re.findall(r'<i style="--p:', sec))
            if n != len(load_json(PEAKS)["bars"]):
                print("page waveform bars do not match peaks.json; run enable again")
                ok = False
        sys.exit(0 if ok else 1)
    elif cmd == "disable":
        out = strip(src)
        INDEX.write_text(out, encoding="utf-8")
        print("voice sample removed from index.html")
    elif cmd == "enable":
        if not have:
            die("%s is missing, so the voice sample stays off. Add the recording first." % AUDIO_REL)
        base = strip(src)
        if len(LEAD.findall(base)) != 1 or base.count("</head>") != 1 or base.count("</body>") != 1:
            die("index.html no longer has the expected hero structure; update this script")
        out = LEAD.sub(lambda m: m.group(1) + build_section() + m.group(2), base)
        head = M_HEAD[0] + '<link rel="stylesheet" href="assets/voice-sample.css">' + M_HEAD[1]
        home = '<link rel="stylesheet" href="assets/home-hero.css">'
        if home in out:
            out = out.replace(home, head + home, 1)
        else:
            out = out.replace("</head>", head + "</head>")
        out = out.replace("</body>", M_JS[0] + '<script src="assets/voice-sample.js" defer></script>' + M_JS[1] + "</body>")
        INDEX.write_text(out, encoding="utf-8")
        print("voice sample enabled in index.html")
    else:
        die("usage: apply.py status|enable|disable|check")


if __name__ == "__main__":
    main()
