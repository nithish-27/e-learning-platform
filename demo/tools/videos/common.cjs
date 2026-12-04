// Shared pieces of the video specs: accounts, demo data names and the six-chapter structure
// (introduction, purpose, functionality, live demonstration, technical explanation, conclusion).
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const { thumbnail } = require('../thumbnails.cjs');

const env = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined) throw new Error(`Set ${name} (see demo/tools/README.md).`);
  return value;
};

// Demo accounts. Every address is under the reserved example.test domain; passwords come from the environment.
const accounts = {
  admin: () => ({
    email: env('DEMO_ADMIN_EMAIL', 'admin@demo.example.test'),
    password: env('DEMO_ADMIN_PASSWORD'),
  }),
  asha: () => ({
    name: 'Asha Rao',
    email: 'asha.rao@example.test',
    password: env('DEMO_STUDENT_PASSWORD'),
  }),
  priya: () => ({
    name: 'Priya Shah',
    email: 'priya.shah@example.test',
    password: env('DEMO_STUDENT_PASSWORD'),
  }),
  maya: () => ({
    name: 'Maya Patel',
    email: 'maya.patel@example.test',
    password: env('DEMO_STUDENT_PASSWORD'),
  }),
};

async function thumbnailFile(name, label, from, to) {
  const file = path.join(os.tmpdir(), `${name}.png`);
  fs.writeFileSync(file, await thumbnail(label, from, to));
  return file;
}

const SERIES = 'E-Learning Platform demo series';

// Builds the six chapters. Card chapters repeat their card for every narrated line.
function chapters({ kicker, title, intro, purpose, functionality, demo, technical, conclusion }) {
  const cardSteps = (card, lines) => lines.map((say) => ({ card, say }));
  const technicalSteps = technical.cards.flatMap((c) =>
    cardSteps({ kicker: 'Technical explanation', ...c.card }, c.say),
  );
  return [
    {
      name: 'Introduction',
      about: 'Opening title and what the video covers',
      steps: cardSteps(
        { kicker, title, big: true, subtitle: 'E-Learning Platform', footer: SERIES },
        intro,
      ),
    },
    {
      name: 'Purpose',
      about: purpose.title,
      steps: cardSteps(
        { kicker: 'Purpose', title: purpose.title, bullets: purpose.bullets },
        purpose.say,
      ),
    },
    {
      name: 'Functionality',
      about: functionality.title ?? 'What the module does',
      steps: cardSteps(
        {
          kicker: 'Functionality',
          title: functionality.title ?? 'What this module does',
          bullets: functionality.bullets,
        },
        functionality.say,
      ),
    },
    { name: 'Live demonstration', about: demo.about, steps: demo.steps },
    { name: 'Technical explanation', about: technical.about, steps: technicalSteps },
    {
      name: 'Conclusion',
      about: 'Summary and closing title',
      steps: [
        ...cardSteps(
          { kicker: 'Conclusion', title: 'Summary', bullets: conclusion.bullets },
          conclusion.say,
        ),
        {
          card: {
            title: 'Thank you for watching',
            big: true,
            subtitle: conclusion.next ? `Next: ${conclusion.next}` : 'E-Learning Platform',
            footer: SERIES,
          },
          say: conclusion.closing ?? 'Thank you for watching.',
        },
      ],
    },
  ];
}

const RELATED = {
  api: ['API documentation', '../../../docs/api-documentation.md'],
  schema: ['Database schema', '../../../docs/database-schema.md'],
  architecture: ['System architecture', '../../../docs/system-architecture.md'],
  readme: ['Project README', '../../../README.md'],
  postman: ['Postman testing guide', '../../../docs/postman-testing-guide.md'],
  testing: ['Testing guide', '../../../docs/testing.md'],
};
// Top-level folders sit one level higher.
const relatedTop = (keys) =>
  keys.map((k) => [RELATED[k][0], RELATED[k][1].replace('../../../', '../../')]);
const related = (keys) => keys.map((k) => RELATED[k]);

module.exports = { accounts, thumbnailFile, chapters, related, relatedTop, SERIES };
