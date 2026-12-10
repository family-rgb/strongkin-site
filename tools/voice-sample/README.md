# Homepage voice sample

One short voice clip on the homepage ("Open when you're having a hard day"), above the waitlist card.
Tap to play/pause, no autoplay, words light up as they are spoken. **It is off until a recording exists.**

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
* Word timings: needs one speech model installed on the box, e.g. `python3 -m venv ~/.venvs/vs && ~/.venvs/vs/bin/pip install faster-whisper` (then run the script with that python). It transcribes with word timestamps, matches them to the script words in `voice-sample.timings.json` (or `--script FILE`), and interpolates any word the model missed.
* No model installed? It says so and falls back to an even spread over the real duration (`--aligner even` forces it).
* `--dry-run` prints without writing. Re-run `apply.py enable` afterwards so the page picks up the new JSON, then listen once and watch the highlight; nudge a `t` by hand in the JSON if a word is off.
* `idle_words` in the timings file is how many words show before the first tap (the opening line, currently 9).

Changing the script words: edit the `w` values in `voice-sample.timings.json` (keep one entry per displayed word, ascending `t`), then re-run `enable`.

## Behaviour (for whoever touches it)

* Loading spinner if playback has not begun 300 ms after the tap. Clip end resets to idle. Playback pauses when the tab is hidden.
* The button is a native `<button>` (Enter/Space), labelled "Play/Pause voice sample: ...". The caption is `aria-hidden`; the full transcript is in a screen-reader-only paragraph linked with `aria-describedby`.
* Caption: ~3-line window, bottom fade while more text is below, auto-scrolls to keep the current word visible. Highlight follows `audio.currentTime` via `requestAnimationFrame`.
* No play tracking. The place it would hook in is marked `TRACKING HOOK` in `assets/voice-sample.js`; it needs a server-side change and separate approval (Cloudflare Web Analytics has no custom events).
* Everything under `tools/` is published by GitHub Pages like the rest of the repo; it contains no secrets.
