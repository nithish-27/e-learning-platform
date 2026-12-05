// Records demo videos and writes their documents.
//   node demo/tools/run.cjs [video-id ...]     (all videos when none is given)
//   node demo/tools/run.cjs --docs-only [id]    (rewrite the documents from saved timelines)
const fs = require('node:fs');
const path = require('node:path');
const { record } = require('./recorder.cjs');
const { writeDocs } = require('./docs.cjs');
const { VIDEOS } = require('./videos/index.cjs');

const DEMO = path.join(__dirname, '..');
const BUILD =
  process.env.DEMO_BUILD_DIR ?? path.join(require('node:os').tmpdir(), 'elearn-demo-build');
const BASE_URL = process.env.DEMO_WEB ?? 'http://localhost:5173';

(async () => {
  const args = process.argv.slice(2);
  const docsOnly = args.includes('--docs-only');
  const ids = args.filter((a) => !a.startsWith('--'));
  const selected = ids.length
    ? ids.map(
        (id) => VIDEOS.find((v) => v.id === id) ?? Promise.reject(new Error(`Unknown video ${id}`)),
      )
    : VIDEOS;
  for (const spec of selected) {
    const outDir = path.join(DEMO, spec.folder);
    const timelineFile = path.join(__dirname, 'timelines', `${spec.id}.json`);
    if (!docsOnly) {
      const buildDir = path.join(BUILD, spec.id);
      fs.mkdirSync(buildDir, { recursive: true });
      console.log(`Recording ${spec.id}: ${spec.title}`);
      const result = await record(spec, { outDir, buildDir, baseUrl: BASE_URL });
      fs.mkdirSync(path.dirname(timelineFile), { recursive: true });
      const saved = { ...result };
      delete saved.cues;
      fs.writeFileSync(
        timelineFile,
        `${JSON.stringify({ ...saved, recordedOn: new Date().toISOString().slice(0, 10) }, null, 2)}\n`,
      );
      console.log(`  ${result.duration.toFixed(1)} s, ${result.frames} frames`);
    }
    writeDocs(spec, JSON.parse(fs.readFileSync(timelineFile, 'utf8')), outDir);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
