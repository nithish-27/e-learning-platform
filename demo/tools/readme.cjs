// Writes demo/README.md and the persona READMEs from the specs, the saved timelines and the
// video files themselves (duration and size measured with ffprobe).
//   node demo/tools/readme.cjs
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { VIDEOS } = require('./videos/index.cjs');
const { minutes } = require('./docs.cjs');

const DEMO = path.join(__dirname, '..');

function probe(file) {
  if (!fs.existsSync(file)) return null;
  const out = execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration,size:stream=width,height',
    '-of',
    'json',
    file,
  ]);
  const j = JSON.parse(out);
  const v = j.streams.find((s) => s.width);
  return {
    seconds: Number(j.format.duration),
    mb: Number(j.format.size) / 1e6,
    width: v.width,
    height: v.height,
  };
}

const info = Object.fromEntries(
  VIDEOS.map((spec) => [
    spec.id,
    { spec, probe: probe(path.join(DEMO, spec.folder, 'video.mp4')) },
  ]),
);
const row = (id, base = '') => {
  const { spec, probe: p } = info[id];
  const link = `${base}${spec.folder.split('/').pop()}/`;
  return `| [${spec.title}](${link}) | ${p ? minutes(p.seconds) : 'not recorded'} | ${spec.summary} |`;
};
const byFolder = (prefix) => VIDEOS.filter((v) => v.folder.startsWith(prefix)).map((v) => v.id);
const total = Object.values(info).reduce((n, i) => n + (i.probe?.seconds ?? 0), 0);
const size = Object.values(info).reduce((n, i) => n + (i.probe?.mb ?? 0), 0);

const FILES = `| File | Contents |
|---|---|
| \`video.mp4\` | The recorded video: 1920 x 1080, H.264, 30 fps, narrated, subtitles burned in |
| \`subtitles.srt\` | The narration as timed subtitles, generated from the same timings as the audio |
| \`explanation.md\` | What the video shows, why, the chapters, the technical explanation and the API endpoints used |
| \`narration-script.md\` | The narration with its time codes and what is on screen |
| \`storyboard.md\` | Every shot with its time range, screen and action |
| \`recording-checklist.md\` | What to prepare and check before and after recording, and the production record |`;

function master() {
  const lines = [
    '# E-Learning Platform: demo videos',
    '',
    `Narrated demo videos of the E-Learning Platform, recorded from the real running application in light mode at 1920 x 1080. ${VIDEOS.length} videos, ${minutes(total)} in total (${size.toFixed(1)} MB).`,
    '',
    'Every video follows the same sequence: introduction (opening title), purpose, functionality, live demonstration, technical explanation, and conclusion (closing title). A label at the top of each application shot names the current chapter.',
    '',
    '## Videos',
    '',
    '| Video | Duration | Description |',
    '|---|---|---|',
    row('00-overview'),
    '',
    '### Administrator persona',
    '',
    'See [01-admin-persona/](01-admin-persona/).',
    '',
    '| Video | Duration | Description |',
    '|---|---|---|',
    ...byFolder('01-admin-persona').map((id) => row(id, '01-admin-persona/')),
    '',
    '### Student persona',
    '',
    'See [02-student-persona/](02-student-persona/).',
    '',
    '| Video | Duration | Description |',
    '|---|---|---|',
    ...byFolder('02-student-persona').map((id) => row(id, '02-student-persona/')),
    '',
    '### Workflow and technical',
    '',
    '| Video | Duration | Description |',
    '|---|---|---|',
    row('e2e-end-to-end-workflow'),
    row('t1-technical-demonstration'),
    '',
    '## Suggested viewing order',
    '',
    '1. Application overview',
    '2. Administrator: authentication, course management, test management, dashboard',
    '3. Student: authentication, course browsing and enrollment, test taking, results and history',
    '4. End-to-end workflow',
    '5. Technical demonstration',
    '',
    'The videos were recorded as one story on one demo database: the course and test the administrator creates are the ones the student enrolls in and takes, and the dashboard video shows the resulting activity. The admin dashboard video was recorded after the student videos for that reason.',
    '',
    '## Files in each video folder',
    '',
    FILES,
    '',
    '## How the videos were produced',
    '',
    '- **Application:** the API and web app from this repository, running locally against a dedicated demo database (`elearn_demo`) seeded by [tools/seed-demo-data.cjs](tools/seed-demo-data.cjs). Nothing is mocked, and no screen is a static mockup.',
    '- **Recording:** Playwright drives Chromium (viewport 1280 x 720 at device scale 1.5) and the screen is captured through the Chrome DevTools screencast. The recorder stops on any page error or server error, so each video shows steps that worked.',
    '- **Narration:** synthesised offline with the Kokoro-82M text-to-speech model (Apache-2.0), voice af_heart. It is a synthetic voice, not a human narrator.',
    '- **Subtitles:** generated from the narration text and timed from the length of each spoken line; burned into the video and also provided as `subtitles.srt`.',
    '- **Overlays:** the opening and closing titles, the purpose, functionality, technical and conclusion cards, the pointer, the click ripple and the chapter label are added for viewers. All application screens are real.',
    '- **Reproducing:** see [tools/README.md](tools/README.md).',
    '',
    '## Demo accounts and data',
    '',
    '| Account | Role | Notes |',
    '|---|---|---|',
    '| admin@demo.example.test | Administrator | Created by `npm run db:seed` on the demo database |',
    '| asha.rao@example.test, daniel.kim@example.test | Student | Seeded with enrollments and results |',
    '| priya.shah@example.test | Student | Registers in the student authentication video |',
    '| maya.patel@example.test | Student | Registers in the end-to-end video |',
    '',
    'All addresses use the reserved `example.test` domain. Passwords were generated for the recording, kept in environment variables, and typed only into password fields (shown as dots); they are not in this repository. Course names, questions and student names are invented demonstration data.',
    '',
    '## Limitations',
    '',
    '- The narration is synthetic speech. Re-record with a human narrator by reading `narration-script.md` over the video, keeping the time codes.',
    '- In the recording environment the network blocks cdn.jsdelivr.net, where the API reference page loads its Scalar script. For the technical demonstration the recorder served the identical script from the `@scalar/api-reference` npm package. The page, the API and the OpenAPI document are otherwise unchanged.',
    '- The videos show the application as of the recording date in each `recording-checklist.md`. Re-record after interface changes.',
    '',
  ];
  return lines.join('\n');
}

function persona(prefix, name, intro, account) {
  const ids = byFolder(prefix);
  const sum = ids.reduce((n, id) => n + (info[id].probe?.seconds ?? 0), 0);
  return [
    `# ${name} persona`,
    '',
    intro,
    '',
    `Demo account: ${account}`,
    '',
    `${ids.length} videos, ${minutes(sum)} in total. Watch them in order: each one continues from the state the previous one left.`,
    '',
    '| # | Video | Duration | Description |',
    '|---:|---|---|---|',
    ...ids.map((id, i) => {
      const { spec, probe: p } = info[id];
      return `| ${i + 1} | [${spec.title}](${spec.folder.split('/').pop()}/) | ${p ? minutes(p.seconds) : 'not recorded'} | ${spec.summary} |`;
    }),
    '',
    'Each folder holds the video, its subtitles, an explanation, the narration script, the storyboard and the recording checklist. See the [demo README](../README.md) for how the videos were produced.',
    '',
  ].join('\n');
}

fs.writeFileSync(path.join(DEMO, 'README.md'), master());
fs.writeFileSync(
  path.join(DEMO, '01-admin-persona', 'README.md'),
  persona(
    '01-admin-persona',
    'Administrator',
    'The administrator runs the platform: they sign in to the admin area, create and publish courses, write and activate timed tests, and follow the activity on the dashboard. Administrators cannot register themselves; the first admin account is created with `npm run db:seed`.',
    '`admin@demo.example.test` (password from the environment, shown as dots).',
  ),
);
fs.writeFileSync(
  path.join(DEMO, '02-student-persona', 'README.md'),
  persona(
    '02-student-persona',
    'Student',
    'The student learns on the platform: they create their own account, browse the course catalogue, enroll, take timed tests, and review their results and progress. The videos follow one new student, Priya Shah, from registration to her first result.',
    '`priya.shah@example.test`, registered in the first video (password from the environment, shown as dots).',
  ),
);
console.log(`${VIDEOS.length} videos, ${minutes(total)}, ${size.toFixed(1)} MB`);
