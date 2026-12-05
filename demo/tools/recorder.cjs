// Records one demo video from a spec: drives the real running application in Chromium,
// captures the screen through the Chrome DevTools screencast, adds Kokoro narration and
// burned-in subtitles, and writes video.mp4, subtitles.srt and a timeline.
//
// A spec is a list of sections; each section is a list of steps. A step narrates one line
// (`say`) while it runs its browser actions (`do`), or shows a full-screen card (`card`).
// The step lasts as long as the longer of the two.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const WIDTH = 1280; // CSS pixels; device scale 1.5 gives 1920 x 1080 frames
const HEIGHT = 720;
const SCALE = 1.5;
const GAP = 0.45; // seconds of silence after each narrated line
const FPS = 30;

// Pronunciations for the speech engine only. Subtitles keep the written form.
const SPOKEN = [
  [/\bJWT\b/g, 'J.W.T.'],
  [/\bAPIs\b/g, 'A.P.I.s'],
  [/\bAPI\b/g, 'A.P.I.'],
  [/\bUI\b/g, 'U.I.'],
  [/\bMongoDB\b/g, 'Mongo D.B.'],
  [/\bNode\.js\b/g, 'Node J.S.'],
  [/\bHttpOnly\b/g, 'H.T.T.P. only'],
  [/\bSPA\b/g, 'S.P.A.'],
  [/\bOpenAPI\b/g, 'Open A.P.I.'],
  [/\bE2E\b/g, 'end to end'],
  [/\bJSON\b/g, 'Jason'],
  [/\bargon2\b/g, 'argon two'],
  [/\bZod\b/g, 'Zod'],
  [/\bVite\b/g, 'Veet'],
  [/\bCRUD\b/g, 'crud'],
];
const spoken = (text) => SPOKEN.reduce((t, [re, s]) => t.replace(re, s), text);

// ---------- narration ----------

function ttsConfig() {
  const need = (name) => {
    if (!process.env[name]) throw new Error(`Set ${name} (see demo/tools/README.md).`);
    return process.env[name];
  };
  return {
    python: need('DEMO_TTS_PYTHON'),
    model: need('DEMO_TTS_MODEL'),
    voices: need('DEMO_TTS_VOICES'),
    voice: process.env.DEMO_TTS_VOICE ?? 'af_heart',
  };
}

async function synthesize(lines, cacheDir) {
  const cfg = ttsConfig();
  fs.mkdirSync(cacheDir, { recursive: true });
  const jobs = new Map();
  for (const text of lines) {
    const key = crypto
      .createHash('sha1')
      .update(`${cfg.voice}|${spoken(text)}`)
      .digest('hex');
    jobs.set(text, { key, out: path.join(cacheDir, `${key}.wav`) });
  }
  const todo = [...jobs.entries()].filter(([, j]) => !fs.existsSync(j.out));
  if (todo.length) {
    const server = spawn(
      cfg.python,
      ['-I', path.join(__dirname, 'tts_server.py'), cfg.model, cfg.voices, cfg.voice],
      {
        stdio: ['pipe', 'pipe', 'inherit'],
      },
    );
    const rl = readline.createInterface({ input: server.stdout });
    const answers = rl[Symbol.asyncIterator]();
    for (const [text, job] of todo) {
      server.stdin.write(`${JSON.stringify({ text: spoken(text), out: job.out })}\n`);
      const { value } = await answers.next();
      if (!value) throw new Error('The speech server stopped.');
    }
    server.stdin.end();
  }
  const result = new Map();
  for (const [text, job] of jobs)
    result.set(text, { file: job.out, seconds: readWav(job.out).seconds });
  return result;
}

function readWav(file) {
  const buf = fs.readFileSync(file);
  let offset = 12;
  let rate = 24000;
  while (offset < buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === 'fmt ') rate = buf.readUInt32LE(offset + 12);
    if (id === 'data') {
      const samples = new Int16Array(
        buf.buffer.slice(buf.byteOffset + offset + 8, buf.byteOffset + offset + 8 + size),
      );
      return { rate, samples, seconds: samples.length / rate };
    }
    offset += 8 + size;
  }
  throw new Error(`No audio data in ${file}`);
}

function writeWav(file, samples, rate) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + samples.length * 2, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(samples.length * 2, 40);
  fs.writeFileSync(file, Buffer.concat([header, Buffer.from(samples.buffer)]));
}

// ---------- subtitles ----------

// Splits a narrated line into subtitle cues of at most `max` characters, at sentence or clause breaks.
function chunk(text, max = 72) {
  const sentences = text.match(/[^.!?]+[.!?]+["')]?\s*|[^.!?]+$/g).map((s) => s.trim());
  const out = [];
  for (const s of sentences) {
    if (s.length <= max) {
      out.push(s);
      continue;
    }
    let rest = s;
    while (rest.length > max) {
      const window = rest.slice(0, max);
      let cut = Math.max(
        window.lastIndexOf(', '),
        window.lastIndexOf('; '),
        window.lastIndexOf(': '),
      );
      if (cut < max * 0.4) cut = window.lastIndexOf(' ');
      out.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) out.push(rest);
  }
  // Merge short neighbours so cues do not flash by.
  const merged = [];
  for (const c of out) {
    const last = merged[merged.length - 1];
    if (last && last.length + c.length + 1 <= max && (last.length < 30 || c.length < 30))
      merged[merged.length - 1] = `${last} ${c}`;
    else merged.push(c);
  }
  return merged;
}

function wrap(text, width = 74) {
  if (text.length <= width) return text;
  const middle = Math.floor(text.length / 2);
  let best = -1;
  for (let i = 0; i < text.length; i++)
    if (text[i] === ' ' && (best < 0 || Math.abs(i - middle) < Math.abs(best - middle))) best = i;
  return best < 0 ? text : `${text.slice(0, best)}\n${text.slice(best + 1)}`;
}

const stamp = (t) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

function cuesFor(text, start, seconds) {
  const parts = chunk(text);
  const total = parts.reduce((n, p) => n + p.length, 0);
  const cues = [];
  let t = start;
  for (const p of parts) {
    const d = (seconds * p.length) / total;
    cues.push({ start: t, end: t + d, text: p });
    t += d;
  }
  return cues;
}

const toSrt = (cues) =>
  cues
    .map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${wrap(c.text)}\n`)
    .join('\n');

// ---------- in-page overlays ----------

const CURSOR_SCRIPT = `
(() => {
  const install = () => {
    if (document.getElementById('demo-cursor')) return;
    const c = document.createElement('div');
    c.id = 'demo-cursor';
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2 L4 19 L8.5 14.8 L11.6 21.6 L14.4 20.4 L11.4 13.8 L17.5 13.8 Z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '-40px', top: '-40px', zIndex: 2147483647, pointerEvents: 'none', transform: 'translate(-3px,-2px)' });
    document.documentElement.appendChild(c);
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', (e) => {
      const r = document.createElement('div');
      Object.assign(r.style, { position: 'fixed', left: e.clientX - 18 + 'px', top: e.clientY - 18 + 'px', width: '36px', height: '36px', borderRadius: '50%',
        background: 'rgba(28,126,214,0.35)', zIndex: 2147483646, pointerEvents: 'none', transition: 'transform .45s ease-out, opacity .45s ease-out' });
      document.documentElement.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = 'scale(1.8)'; r.style.opacity = '0'; });
      setTimeout(() => r.remove(), 500);
    }, true);
  };
  if (document.documentElement) install(); else addEventListener('DOMContentLoaded', install);
  addEventListener('DOMContentLoaded', install);
})();`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function cardHtml(card) {
  const kicker = card.kicker ? `<div class="k">${esc(card.kicker)}</div>` : '';
  const title = card.title ? `<h1 class="${card.big ? 'big' : ''}">${esc(card.title)}</h1>` : '';
  const sub = card.subtitle ? `<p class="s">${esc(card.subtitle)}</p>` : '';
  const bullets = card.bullets
    ? `<ul>${card.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
    : '';
  const rows = card.rows
    ? `<table>${card.rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i === 0 ? 'm' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`
    : '';
  const foot = card.footer ? `<div class="f">${esc(card.footer)}</div>` : '';
  return `<div class="wrap">${kicker}${title}${sub}${bullets}${rows}</div>${foot}`;
}

const CARD_CSS = `
#demo-card { position: fixed; inset: 0; z-index: 2147483640; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, #f8fbff 0%, #e7f5ff 100%); font-family: Inter, system-ui, sans-serif; color: #1a1b1e;
  opacity: 0; transition: opacity .45s ease; }
#demo-card.on { opacity: 1; }
#demo-card .wrap { width: 980px; }
#demo-card .k { display: inline-block; font-size: 15px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
  color: #1c7ed6; background: #d0ebff; padding: 6px 14px; border-radius: 999px; margin-bottom: 22px; }
#demo-card h1 { font-size: 46px; line-height: 1.15; margin: 0 0 14px; font-weight: 700; }
#demo-card h1.big { font-size: 60px; }
#demo-card .s { font-size: 24px; color: #495057; margin: 0 0 18px; line-height: 1.4; }
#demo-card ul { margin: 18px 0 0; padding: 0; list-style: none; }
#demo-card li { font-size: 23px; line-height: 1.4; margin: 0 0 12px; padding-left: 34px; position: relative; color: #343a40; }
#demo-card li::before { content: ''; position: absolute; left: 6px; top: 12px; width: 10px; height: 10px; border-radius: 50%; background: #1c7ed6; }
#demo-card table { border-collapse: collapse; margin-top: 16px; width: 100%; }
#demo-card td { font-size: 19px; padding: 9px 14px; border-bottom: 1px solid #d0ebff; color: #343a40; vertical-align: top; }
#demo-card td.m { font-family: 'DejaVu Sans Mono', monospace; font-size: 17px; color: #1864ab; white-space: nowrap; }
#demo-card .f { position: absolute; bottom: 12px; left: 0; right: 0; text-align: center; font-size: 16px; color: #868e96; }
`;

// ---------- recording ----------

async function record(spec, { outDir, buildDir, baseUrl }) {
  const steps = spec.sections.flatMap((section) =>
    section.steps.map((step) => ({ ...step, section: section.name })),
  );
  const audio = await synthesize(
    steps.filter((s) => s.say).map((s) => s.say),
    path.join(buildDir, '..', 'tts-cache'),
  );

  const framesDir = path.join(buildDir, 'frames');
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
  });
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: SCALE,
    colorScheme: 'light',
  });
  await context.addInitScript(CURSOR_SCRIPT);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.url().includes('/api/') && r.status() >= 500) errors.push(`${r.status()} ${r.url()}`);
  });

  const cdp = await context.newCDPSession(page);
  const frames = [];
  const writes = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    const file = path.join(framesDir, `f${String(frames.length).padStart(6, '0')}.jpg`);
    frames.push({ file, t: metadata.timestamp });
    writes.push(fs.promises.writeFile(file, Buffer.from(data, 'base64')));
  });

  // The cursor position, so moves start where the last one ended.
  let mouse = { x: WIDTH / 2, y: HEIGHT / 2 };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const r = {
    page,
    baseUrl,
    sleep,
    async goto(url) {
      await page.goto(baseUrl + url);
      await page.waitForLoadState('networkidle');
    },
    async moveTo(locator) {
      await locator.waitFor({ state: 'visible' });
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      const x = box.x + Math.min(box.width / 2, 60);
      const y = box.y + box.height / 2;
      const steps = Math.max(12, Math.round(Math.hypot(x - mouse.x, y - mouse.y) / 18));
      await page.mouse.move(x, y, { steps });
      mouse = { x, y };
      await sleep(180);
    },
    async click(locator, options = {}) {
      await r.moveTo(locator);
      await locator.click(options);
      await sleep(250);
    },
    async type(locator, text, delay = 55) {
      await r.click(locator);
      await locator.pressSequentially(text, { delay });
      await sleep(200);
    },
    async select(locator, label) {
      await r.moveTo(locator);
      await locator.locator('option', { hasText: label }).first().waitFor({ state: 'attached' });
      await locator.selectOption({ label });
      await sleep(400);
    },
    async hover(locator) {
      await r.moveTo(locator);
    },
    async scroll(y) {
      await page.mouse.wheel(0, y);
      await sleep(500);
    },
    async login(email, password) {
      await r.goto('/login');
      await r.type(page.getByLabel('Email'), email, 40);
      await r.type(page.getByRole('textbox', { name: 'Password' }), password, 30);
      await r.click(page.getByRole('button', { name: 'Log in' }));
      await page.waitForURL((u) => !u.pathname.startsWith('/login'));
      await page.waitForLoadState('networkidle');
    },
    async logout() {
      await r.click(page.getByRole('button', { name: 'Logout' }));
      await page.waitForURL('**/login**');
    },
  };

  async function showCard(card) {
    await page.evaluate(
      ({ html, css }) => {
        let style = document.getElementById('demo-card-style');
        if (!style) {
          style = document.createElement('style');
          style.id = 'demo-card-style';
          style.textContent = css;
          document.head.appendChild(style);
        }
        let el = document.getElementById('demo-card');
        const fresh = !el;
        if (fresh) {
          el = document.createElement('div');
          el.id = 'demo-card';
          document.body.appendChild(el);
        }
        el.innerHTML = html;
        const cursor = document.getElementById('demo-cursor');
        if (cursor) cursor.style.visibility = 'hidden';
        if (fresh) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
        else el.classList.add('on');
      },
      { html: cardHtml(card), css: CARD_CSS },
    );
  }
  async function hideCard() {
    const had = await page.evaluate(() => {
      const el = document.getElementById('demo-card');
      if (!el) return false;
      el.classList.remove('on');
      setTimeout(() => el.remove(), 500);
      const cursor = document.getElementById('demo-cursor');
      if (cursor) cursor.style.visibility = 'visible';
      return true;
    });
    if (had) await sleep(500);
  }

  if (spec.setup) await spec.setup(r);
  else await r.goto('/login');
  // Hide the page behind the first card before recording starts.
  if (steps[0].card) await showCard(steps[0].card);
  await sleep(600);

  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 90,
    maxWidth: WIDTH * SCALE,
    maxHeight: HEIGHT * SCALE,
  });
  const t0 = Date.now() / 1000;
  const now = () => Date.now() / 1000 - t0;
  // Force a first frame.
  await page.evaluate(() => document.body.style.setProperty('--demo-tick', '1'));
  await sleep(300);

  const cues = [];
  const clips = [];
  const timeline = [];
  let cardVisible = Boolean(steps[0].card);
  for (const [i, step] of steps.entries()) {
    if (step.card) {
      await showCard(step.card);
      cardVisible = true;
    } else if (cardVisible) {
      await hideCard();
      cardVisible = false;
    }
    const start = now();
    const narration = step.say ? audio.get(step.say) : null;
    if (narration) {
      clips.push({ file: narration.file, start });
      cues.push(...cuesFor(step.say, start, narration.seconds));
    }
    const minimum = narration ? narration.seconds + GAP : (step.hold ?? 1.5);
    try {
      await Promise.all([sleep(minimum * 1000), step.do ? step.do(r) : null]);
    } catch (error) {
      await page.screenshot({ path: path.join(buildDir, 'failure.png') }).catch(() => {});
      await browser.close();
      error.message = `Step ${i + 1} (${step.shows ?? step.say}): ${error.message}`;
      throw error;
    }
    if (step.after) await sleep(step.after * 1000);
    timeline.push({
      index: i,
      section: step.section,
      start,
      end: now(),
      card: cardVisible,
      say: step.say ?? null,
      shows: step.shows ?? null,
    });
  }
  await sleep(800);
  const end = now();
  await cdp.send('Page.stopScreencast');
  await Promise.all(writes);
  await browser.close();
  if (errors.length)
    throw new Error(`Errors in the application during recording:\n${errors.join('\n')}`);

  // ---- assemble ----
  const list = [];
  const first = frames.findIndex((f) => f.t >= t0 - 0.05);
  const usable = frames.slice(Math.max(0, first - 1));
  for (let k = 0; k < usable.length; k++) {
    const from = Math.max(usable[k].t, t0);
    const to = k + 1 < usable.length ? usable[k + 1].t : t0 + end;
    if (to <= from) continue;
    list.push(`file '${usable[k].file}'\nduration ${(to - from).toFixed(4)}`);
  }
  list.push(`file '${usable[usable.length - 1].file}'`);
  fs.writeFileSync(path.join(buildDir, 'frames.txt'), `${list.join('\n')}\n`);

  const rate = 24000;
  const mix = new Int16Array(Math.ceil(end * rate));
  for (const clip of clips) {
    const { samples } = readWav(clip.file);
    const at = Math.round(clip.start * rate);
    for (let s = 0; s < samples.length && at + s < mix.length; s++) mix[at + s] = samples[s];
  }
  writeWav(path.join(buildDir, 'narration.wav'), mix, rate);

  fs.mkdirSync(outDir, { recursive: true });
  const srt = toSrt(cues);
  fs.writeFileSync(path.join(outDir, 'subtitles.srt'), srt);
  fs.writeFileSync(path.join(buildDir, 'subtitles.srt'), srt);

  // Chapter label in the application header (top centre, or top right with spec.chip = 'right'), while no card is shown.
  const chips = timeline
    .filter((s) => !s.card)
    .map((s) => ({ ...s }))
    .reduce((acc, s) => {
      const last = acc[acc.length - 1];
      if (last && last.section === s.section && s.start - last.end < 1) last.end = s.end;
      else acc.push({ section: s.section, start: s.start, end: s.end });
      return acc;
    }, []);
  // ffmpeg runs inside buildDir so filter paths stay bare names: Windows drive colons break them.
  const windows = process.platform === 'win32';
  fs.copyFileSync(
    process.env.DEMO_FONT ??
      (windows
        ? 'C:/Windows/Fonts/seguisb.ttf'
        : '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'),
    path.join(buildDir, 'chip-font'),
  );
  const draw = chips.map(
    (c) =>
      `drawtext=fontfile=chip-font:text='${c.section.replace(/'/g, '')}':fontsize=26:fontcolor=0x1864ab:box=1:boxcolor=0xd0ebff:boxborderw=14:${spec.chip === 'right' ? 'x=w-text_w-40' : 'x=(w-text_w)/2'}:y=30:enable='between(t,${c.start.toFixed(2)},${c.end.toFixed(2)})'`,
  );
  const subStyle = `FontName=${windows ? 'Segoe UI' : 'Inter'},FontSize=12,PrimaryColour=&H00FFFFFF,BackColour=&H33000000,OutlineColour=&H33000000,BorderStyle=3,Outline=7,Shadow=0,MarginV=26`;
  const filters = [
    `fps=${FPS}`,
    'scale=1920:1080:flags=lanczos',
    ...draw,
    `subtitles=subtitles.srt:force_style='${subStyle}'`,
    'format=yuv420p',
  ].join(',');
  const video = path.resolve(outDir, 'video.mp4');
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      path.join(buildDir, 'frames.txt'),
      '-i',
      path.join(buildDir, 'narration.wav'),
      '-vf',
      filters,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '27',
      '-tune',
      'stillimage',
      '-r',
      String(FPS),
      '-c:a',
      'aac',
      '-b:a',
      '96k',
      '-ac',
      '1',
      '-t',
      end.toFixed(3),
      '-movflags',
      '+faststart',
      '-metadata',
      `title=${spec.title}`,
      video,
    ],
    { cwd: buildDir, stdio: 'inherit' },
  );

  const result = {
    id: spec.id,
    title: spec.title,
    duration: end,
    frames: frames.length,
    cues,
    timeline,
  };
  fs.writeFileSync(path.join(buildDir, 'timeline.json'), JSON.stringify(result, null, 2));
  return result;
}

module.exports = { record, chunk, toSrt, spoken };
