# Technical demonstration: recording checklist

| | |
|---|---|
| Persona | Developers and reviewers |
| Video | [video.mp4](video.mp4), 2 min 35 s, 1920 x 1080, narrated, subtitles burned in |
| Subtitles | [subtitles.srt](subtitles.srt) |

## Before recording

- [ ] MongoDB running (`docker compose up -d --wait`) with a dedicated demo database, never production data
- [ ] API running with the demo environment (demo admin seeded with `npm run db:seed`)
- [ ] Web app running on http://localhost:5173 (`npm run dev -w @elearn/web`)
- [ ] Demo data seeded with `demo/tools/seed-demo-data.cjs`
- [ ] Demo passwords set in the environment only (`DEMO_ADMIN_PASSWORD`, `DEMO_STUDENT_PASSWORD`); they appear on screen as dots
- [ ] Narration engine configured (`DEMO_TTS_PYTHON`, `DEMO_TTS_MODEL`, `DEMO_TTS_VOICES`)
- [ ] Browser in light mode at 1280 x 720, device scale 1.5
- [ ] No notifications, personal accounts or real data visible

## Required application state

- [ ] API running in development mode (the API reference is not served in production)
- [ ] Reports present in reports/ (`npm run test:report`)

## Shots to capture

- [ ] Introduction: Opening title and what the video covers
- [ ] Purpose: How it is built and how it is verified
- [ ] Functionality: What this video covers
- [ ] Live demonstration: API reference, health check, error envelope, test summary, Postman run
- [ ] Technical explanation: Architecture, security design and quality checks
- [ ] Conclusion: Summary and closing title

## After recording

- [ ] Video plays from start to end; narration and subtitles in sync
- [ ] Each claim in the narration is visible on screen or in the technical card
- [ ] No credentials, tokens, keys or personal data readable in any frame
- [ ] No application errors during the recording (the recorder stops on page errors and server errors)
- [ ] Duration, chapters and file sizes updated in demo/README.md

## Production record

| Item | Value |
|---|---|
| Recorded | 2026-12-05 |
| Duration | 2 min 35 s |
| Captured frames | 253 (variable rate, encoded at 30 fps) |
| Capture | Chromium screencast through the DevTools protocol, driven by Playwright (`demo/tools/run.cjs`) |
| Narration | Kokoro-82M text-to-speech, voice af_heart, generated offline |
| Encoding | H.264 (libx264, CRF 27), AAC 96 kbit/s mono, subtitles burned in |
| Automated checks during recording | Every step's browser actions completed; no page errors and no 5xx responses |
