# Demo recording tools

These scripts record the demo videos in `demo/` from the real running application, and write each video's documents. Each video is defined once, in `videos/*.cjs`: its narration, the browser actions that go with each line, and the facts for the documents. The recorder turns that spec into `video.mp4` and `subtitles.srt`, and `docs.cjs` writes `explanation.md`, `narration-script.md`, `storyboard.md` and `recording-checklist.md` from the same spec and the recorded timings.

| File                 | Purpose                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run.cjs`            | Command line: records the selected videos (or all) and writes their documents                                                                     |
| `recorder.cjs`       | Drives Chromium with Playwright, captures the screen through the DevTools screencast, adds narration and burned-in subtitles, encodes with ffmpeg |
| `docs.cjs`           | Writes the four Markdown documents of a video                                                                                                     |
| `tts_server.py`      | Offline narration with the Kokoro-82M speech model (kokoro-onnx)                                                                                  |
| `seed-demo-data.cjs` | Seeds the demo courses, tests and students through the API                                                                                        |
| `thumbnails.cjs`     | Generates the course thumbnails used by the demo data                                                                                             |
| `videos/`            | One spec per video, and `index.cjs` with the recording order                                                                                      |
| `timelines/`         | The timings of the last recording of each video, used to regenerate the documents                                                                 |
| `readme.cjs`         | Writes `demo/README.md` and the persona READMEs from the specs and the video files (needs ffprobe)                                                |
| `screenshots.cjs`    | Captures the screenshots in `docs/screenshots` from the running application on freshly seeded data                                                |

## Requirements

- Node.js 24 and the repository dependencies (`npm install`)
- Docker for MongoDB, ffmpeg with libx264 and libass
- Chromium for Playwright (`npx playwright install chromium`, or set `PLAYWRIGHT_CHROMIUM_PATH`)
- Python 3 with `kokoro-onnx` and `soundfile` (`pip install kokoro-onnx soundfile`), the Kokoro-82M ONNX model (`model_quantized.onnx` from `onnx-community/Kokoro-82M-v1.0-ONNX`, Apache-2.0) and its voices as an `.npz` file. The recordings use the voice `af_heart`.

## Recording

Use a dedicated demo database. The videos depend on each other: the administrator creates the course and test that the student then uses, so record them in the order of `videos/index.cjs`, starting from freshly seeded data.

1. Start MongoDB, and the API against a demo database with a demo admin account:

   ```bash
   docker compose up -d --wait
   ```

   ```bash
   export MONGODB_URI='mongodb://127.0.0.1:27017/elearn_demo?directConnection=true' ADMIN_EMAIL=admin@demo.example.test ADMIN_PASSWORD='<choose one>' JWT_ACCESS_SECRET='<32+ random characters>' APP_ORIGIN=http://localhost:5173
   ```

   ```bash
   npm run db:indexes && npm run db:seed && npm run start
   ```

2. In another terminal, start the web app: `npm run dev -w @elearn/web`.

3. Seed the demo data, with the passwords in environment variables only:

   ```bash
   DEMO_ADMIN_EMAIL=admin@demo.example.test DEMO_ADMIN_PASSWORD='<admin password>' DEMO_STUDENT_PASSWORD='<choose one>' node demo/tools/seed-demo-data.cjs
   ```

4. Record:

   ```bash
   DEMO_ADMIN_PASSWORD='<admin password>' DEMO_STUDENT_PASSWORD='<student password>' DEMO_TTS_PYTHON=<python with kokoro-onnx> DEMO_TTS_MODEL=<path to the .onnx model> DEMO_TTS_VOICES=<path to voices.npz> node demo/tools/run.cjs
   ```

   Give video ids to record only some of them, for example `node demo/tools/run.cjs a1-admin-authentication`. The login rate limit allows 10 attempts per 15 minutes; restart the API between videos when recording many in a row.

The chapter label uses Inter SemiBold on Linux and Segoe UI Semibold on Windows; set `DEMO_FONT` to a font file to use another.

To rewrite only the documents from the saved timelines, without recording: `node demo/tools/run.cjs --docs-only`. Then run `node demo/tools/readme.cjs` to update the video lists.

## Screenshots

With the same running application and freshly seeded data:

```bash
DEMO_ADMIN_PASSWORD='<admin password>' DEMO_STUDENT_PASSWORD='<student password>' node demo/tools/screenshots.cjs
```

It starts one test attempt, so seed again before recording videos.

## Safety

- Every demo account uses the reserved `example.test` domain. Passwords are read from the environment, typed into password fields (shown as dots), and never written to a file.
- The recorder stops with an error when the page throws or the API answers with a server error, so a video is only produced when every step worked.
- The pointer, the click ripple, the chapter label and the full-screen cards are overlays for the viewer. Every application screen is the real application.
