// Writes the documents of one demo video from its spec and the timeline of the recording:
// explanation.md, narration-script.md, storyboard.md and recording-checklist.md.
const fs = require('node:fs');
const path = require('node:path');

const clock = (t) => {
  const s = Math.round(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const minutes = (t) =>
  `${Math.floor(Math.round(t) / 60)} min ${String(Math.round(t) % 60).padStart(2, '0')} s`;
const cell = (s) =>
  String(s ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\n/g, ' ');

function sectionsWithTimes(spec, timeline) {
  let index = 0;
  return spec.sections.map((section) => {
    const steps = section.steps.map((step) => ({ ...step, time: timeline.timeline[index++] }));
    return { ...section, steps, start: steps[0].time.start, end: steps[steps.length - 1].time.end };
  });
}

const describe = (step) => {
  if (step.shows) return step.shows;
  if (step.card) return `Card: "${step.card.title}"`;
  return '';
};

function header(spec, timeline, kind) {
  return [
    `# ${spec.title}: ${kind}`,
    '',
    `| | |`,
    `|---|---|`,
    `| Persona | ${spec.persona} |`,
    `| Video | [video.mp4](video.mp4), ${minutes(timeline.duration)}, 1920 x 1080, narrated, subtitles burned in |`,
    `| Subtitles | [subtitles.srt](subtitles.srt) |`,
    '',
  ];
}

function explanation(spec, timeline, sections) {
  const lines = [...header(spec, timeline, 'explanation')];
  lines.push('## Summary', '', spec.summary, '');
  lines.push('## Purpose', '', spec.purpose, '');
  lines.push('## Functionality shown', '');
  for (const f of spec.features) lines.push(`- ${f}`);
  lines.push('');
  lines.push('## Chapters', '', '| Time | Chapter | Content |', '|---|---|---|');
  for (const s of sections)
    lines.push(
      `| ${clock(s.start)} | ${s.name} | ${cell(s.about ?? s.steps.map(describe).filter(Boolean)[0])} |`,
    );
  lines.push('');
  lines.push('## Technical explanation', '');
  for (const t of spec.technical) lines.push(`- ${t}`);
  lines.push('');
  if (spec.endpoints?.length) {
    lines.push('### API endpoints used', '', '| Endpoint | Purpose |', '|---|---|');
    for (const [e, p] of spec.endpoints) lines.push(`| \`${e}\` | ${cell(p)} |`);
    lines.push('');
  }
  lines.push('## Demonstration data', '');
  for (const d of spec.data) lines.push(`- ${d}`);
  lines.push('');
  if (spec.notes?.length) {
    lines.push('## Notes', '');
    for (const n of spec.notes) lines.push(`- ${n}`);
    lines.push('');
  }
  lines.push('## Related documents', '');
  for (const [label, href] of spec.related ?? []) lines.push(`- [${label}](${href})`);
  lines.push('');
  return lines.join('\n');
}

function narration(spec, timeline, sections) {
  const lines = [...header(spec, timeline, 'narration script')];
  lines.push(
    'The narration as recorded. Times are from the start of the video. Text in brackets describes what is on screen; it is not spoken.',
    '',
  );
  for (const s of sections) {
    lines.push(`## ${s.name} (${clock(s.start)} to ${clock(s.end)})`, '');
    for (const step of s.steps) {
      const what = describe(step);
      if (step.say)
        lines.push(`**${clock(step.time.start)}** ${what ? `[${what}] ` : ''}${step.say}`, '');
      else lines.push(`**${clock(step.time.start)}** [${what}]`, '');
    }
  }
  const words = sections
    .flatMap((s) => s.steps)
    .reduce((n, st) => n + (st.say ? st.say.split(/\s+/).length : 0), 0);
  lines.push('---', '', `${words} words of narration in ${minutes(timeline.duration)}.`, '');
  return lines.join('\n');
}

function storyboard(spec, timeline, sections) {
  const lines = [...header(spec, timeline, 'storyboard')];
  lines.push(
    'One row per shot. Every application shot is the real application running against the demo database.',
    '',
  );
  lines.push(
    '| # | Time | Chapter | Screen and action | Narration (start) |',
    '|---:|---|---|---|---|',
  );
  let n = 0;
  for (const s of sections)
    for (const step of s.steps) {
      n += 1;
      const say = step.say
        ? step.say.length > 90
          ? `${step.say.slice(0, 87).trimEnd()}...`
          : step.say
        : '(no narration)';
      lines.push(
        `| ${n} | ${clock(step.time.start)} to ${clock(step.time.end)} | ${s.name} | ${cell(describe(step))} | ${cell(say)} |`,
      );
    }
  lines.push('');
  lines.push('## Visual design', '');
  lines.push(
    '- Frame: 1920 x 1080 at 30 fps; the browser viewport is 1280 x 720 CSS pixels at device scale 1.5, so text is large enough to read.',
    '- Theme: the application in light mode.',
    '- Opening and closing titles, and the purpose, functionality and technical chapters, are full-screen cards in the same font as the application.',
    '- During application shots, a label at the top names the chapter, a pointer shows the mouse, and a ripple marks each click.',
    '- Subtitles are burned in at the bottom; the same text is in subtitles.srt.',
    '',
  );
  return lines.join('\n');
}

function checklist(spec, timeline) {
  const lines = [...header(spec, timeline, 'recording checklist')];
  lines.push('## Before recording', '');
  for (const c of [
    'MongoDB running (`docker compose up -d --wait`) with a dedicated demo database, never production data',
    'API running with the demo environment (demo admin seeded with `npm run db:seed`)',
    'Web app running on http://localhost:5173 (`npm run dev -w @elearn/web`)',
    'Demo data seeded with `demo/tools/seed-demo-data.cjs`',
    'Demo passwords set in the environment only (`DEMO_ADMIN_PASSWORD`, `DEMO_STUDENT_PASSWORD`); they appear on screen as dots',
    'Narration engine configured (`DEMO_TTS_PYTHON`, `DEMO_TTS_MODEL`, `DEMO_TTS_VOICES`)',
    'Browser in light mode at 1280 x 720, device scale 1.5',
    'No notifications, personal accounts or real data visible',
  ])
    lines.push(`- [ ] ${c}`);
  lines.push('');
  lines.push('## Required application state', '');
  for (const c of spec.requires) lines.push(`- [ ] ${c}`);
  lines.push('');
  lines.push('## Shots to capture', '');
  for (const s of spec.sections)
    lines.push(`- [ ] ${s.name}: ${s.about ?? s.steps.map(describe).filter(Boolean).join('; ')}`);
  lines.push('');
  lines.push('## After recording', '');
  for (const c of [
    'Video plays from start to end; narration and subtitles in sync',
    'Each claim in the narration is visible on screen or in the technical card',
    'No credentials, tokens, keys or personal data readable in any frame',
    'No application errors during the recording (the recorder stops on page errors and server errors)',
    'Duration, chapters and file sizes updated in demo/README.md',
  ])
    lines.push(`- [ ] ${c}`);
  lines.push('');
  lines.push('## Production record', '');
  lines.push('| Item | Value |', '|---|---|');
  lines.push(`| Recorded | ${spec.recordedOn ?? timeline.recordedOn ?? 'see git history'} |`);
  lines.push(`| Duration | ${minutes(timeline.duration)} |`);
  lines.push(`| Captured frames | ${timeline.frames} (variable rate, encoded at 30 fps) |`);
  lines.push(
    '| Capture | Chromium screencast through the DevTools protocol, driven by Playwright (`demo/tools/run.cjs`) |',
  );
  lines.push('| Narration | Kokoro-82M text-to-speech, voice af_heart, generated offline |');
  lines.push('| Encoding | H.264 (libx264, CRF 27), AAC 96 kbit/s mono, subtitles burned in |');
  lines.push(
    `| Automated checks during recording | Every step's browser actions completed; no page errors and no 5xx responses |`,
  );
  lines.push('');
  return lines.join('\n');
}

function writeDocs(spec, timeline, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const sections = sectionsWithTimes(spec, timeline);
  fs.writeFileSync(path.join(outDir, 'explanation.md'), explanation(spec, timeline, sections));
  fs.writeFileSync(path.join(outDir, 'narration-script.md'), narration(spec, timeline, sections));
  fs.writeFileSync(path.join(outDir, 'storyboard.md'), storyboard(spec, timeline, sections));
  fs.writeFileSync(path.join(outDir, 'recording-checklist.md'), checklist(spec, timeline));
}

module.exports = { writeDocs, clock, minutes };
