# Homepage voice sample

One short voice clip on the homepage, above the waitlist card. Since Dec 15, 2026 it is Adrian's mom, Mishel, telling a story about him as a baby, next to his baby photo (before that it was "Open when you're having a hard day", where the words lit up as they were spoken).
Tap to play/pause, no autoplay. **It is off until a recording exists.**

## State of things

| Piece | Where | Status |
|---|---|---|
| Player styles / script | `assets/voice-sample.css`, `assets/voice-sample.js` | Done. Not linked from any page while off. |
| Word timings | `assets/audio/voice-sample.timings.json` | **Placeholder** (even spread over 20 s). |
| Waveform bars | `assets/audio/voice-sample.peaks.json` | **Placeholder.** |
| Recording | `assets/audio/voice-sample.m4a` | **Missing, on purpose.** |
| Switch | `tools/voice-sample/apply.py` | `index.html` is unchanged until `enable` is run. |

## Turn it on (once the recording exists)

The site has no build step, so the "flag" is the audio file plus one script that edits `index.html`.

1. Make the real timings and bars from the recording (on the box, see below).
2. Put the recording at `assets/audio/voice-sample.m4a` (AAC in .m4a, mono is fine, aim for under ~200 KB).
3. `python3 tools/voice-sample/apply.py enable`. It refuses if the .m4a is missing.
4. `python3 tools/voice-sample/apply.py check` should print `OK`. Open the page locally, tap play, then commit and push.

Turn it off again: `python3 tools/voice-sample/apply.py disable` (index.html goes back byte-for-byte; delete the .m4a too if it should not be published).
`apply.py status` shows the current state. Run `check` before any push: it fails if the page and the audio file disagree.

When off, the page requests nothing extra. When on: one ~4 KB stylesheet, one ~4 KB deferred script, one ~4 KB thumbnail. The audio itself is only requested on the first tap (`preload="none"`, and `src` is set by the script at that moment).

## Real timings and peaks (box-only tool, not part of the site)

    python3 tools/voice-sample/make-timings.py /path/to/recording.m4a

* Peaks: needs `ffmpeg`/`ffprobe`. Writes 44 bars (`--bars N` to change).
* Word timings, best first: (1) forced alignment with torch + torchaudio (`python3 -m venv ~/.venvs/vs && ~/.venvs/vs/bin/pip install torch==2.8.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cpu`; downloads a 360 MB model once). It aligns the script text to the audio, so it is exact even after long pauses. (2) faster-whisper (`pip install faster-whisper "av<17"`): word times from a transcript, then each word that starts a burst of speech is snapped to the real voice onset; word times inside a burst are only about +/-0.2 s. Run the script with that venv's python. The script words come from `voice-sample.timings.json` or `--script FILE`; the caption should be what was actually said (use the transcript to check).
* No model installed? It says so and falls back to an even spread over the real duration (`--aligner even` forces it).
* `--dry-run` prints without writing. Re-run `apply.py enable` afterwards so the page picks up the new JSON, then listen once and watch the highlight; nudge a `t` by hand in the JSON if a word is off.
* `idle_words` in the timings file is how many words show before the first tap (the first words, currently 10, ending in an ellipsis; they must fit on one line on a phone).

Changing the script words: edit the `w` values in `voice-sample.timings.json` (keep one entry per displayed word, ascending `t`), then re-run `enable`.

## Behaviour (for whoever touches it)

* Loading spinner if playback has not begun 300 ms after the tap. Clip end resets to idle. Playback pauses when the tab is hidden.
* The button is a native `<button>` (Enter/Space), labelled "Play/Pause voice sample: ...". The caption is `aria-hidden`; the full transcript is in a screen-reader-only paragraph linked with `aria-describedby`.
* Caption: ~3-line window, bottom fade while more text is below, auto-scrolls to keep the current word visible. Highlight follows `audio.currentTime` via `requestAnimationFrame`.
* Anonymous play counting: `play` (audio actually started), `half` (past 50%) and `complete` are each sent at most once per page load to the `voice_sample_events` table (insert-only for the public key). Only the event, phone/computer and the referring domain are stored; no cookie, IP or id. Bots, Do Not Track and Global Privacy Control are skipped, and a failed request never affects playback. Weekly numbers: see the Monday report query kept with the tracking plan.
* Everything under `tools/` is published by GitHub Pages like the rest of the repo; it contains no secrets.

## Mom-and-baby sample (Dec 15, 2026)

* Recording: Mishel's voice message from the StrongKin app (95.6 s). The homepage plays a 28.6 s cut of two pieces, joined at natural pauses with short fades:
  * 42.80-53.30 s: "When I looked at you after I gave birth, you looked exactly like your dad, and you had big lips,"
  * 74.42-92.60 s: "and you had this beautiful smile when you started smiling ... Love you."
  * Left out on purpose: the birth lead-in before 42.80 s (includes the midwife's name and medical details) and 53.30-74.42 s (the nickname story).
* Same format as before: AAC in .m4a, mono, 44.1 kHz, about 80 kb/s, about -16.5 LUFS, stored at `assets/audio/voice-sample.m4a`.
* Layout: the baby photo (`assets/img/vs-baby-portrait.webp`) is the picture, with the play button in its bottom-right corner. The caption under the waveform is static: "Adrian's mom, Mishel, telling a story about him as a baby." / "Imagine hearing your mom tell yours." / "Shared with permission." There is no word-by-word highlighting any more, so `voice-sample.timings.json` only records the duration.
* The section markup lives in `tools/voice-sample/section.html` (`{{BARS}}` is filled from `voice-sample.peaks.json`). `apply.py enable` rebuilds the section from that template, so it keeps this layout.
* Play counting is unchanged.
