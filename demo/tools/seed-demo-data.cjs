// Seeds safe demonstration data through the real API, for recording the demo videos.
// Run against a dedicated demo database only. Needs the API running and the demo admin seeded:
//   DEMO_API=http://localhost:4000 DEMO_ADMIN_EMAIL=... DEMO_ADMIN_PASSWORD=... DEMO_STUDENT_PASSWORD=... node demo/tools/seed-demo-data.cjs
// Every account uses a reserved example.test address. Passwords come from the environment and are never stored.
const { thumbnail } = require('./thumbnails.cjs');

const API = `${process.env.DEMO_API ?? 'http://localhost:4000'}/api/v1`;
const need = (name) => {
  if (!process.env[name]) throw new Error(`Set ${name}.`);
  return process.env[name];
};

async function call(path, { token, method = 'GET', body, form } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: form ?? (body && JSON.stringify(body)),
  });
  const json = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(`${method} ${path} ${res.status} ${JSON.stringify(json)}`);
  return json?.data;
}
const login = async (email, password) =>
  (await call('/auth/login', { method: 'POST', body: { email, password } })).accessToken;
const q = (text, options, correct) => ({
  text,
  options: options.map((o, i) => ({ text: o, isCorrect: i === correct })),
});

const COURSES = [
  {
    title: 'JavaScript Basics',
    description: 'Variables, functions, arrays and objects: the building blocks of every web page.',
    art: ['JavaScript Basics', '#1c7ed6', '#4dabf7'],
    tests: [
      [
        'Functions quiz',
        10,
        [
          q('Which keyword declares a constant?', ['const', 'var', 'let'], 0),
          q('What does typeof [] return?', ['"array"', '"object"', '"list"'], 1),
          q(
            'Which method adds an item to the end of an array?',
            ['shift()', 'push()', 'unshift()'],
            1,
          ),
        ],
      ],
      [
        'Arrays and objects',
        15,
        [
          q(
            'Which method creates a new array from each item?',
            ['map()', 'forEach()', 'find()'],
            0,
          ),
          q(
            'How do you read the property name of user?',
            ['user->name', 'user.name', 'user::name'],
            1,
          ),
        ],
      ],
    ],
  },
  {
    title: 'Web Accessibility',
    description:
      'Build pages everyone can use: semantics, keyboard support, contrast and screen readers.',
    art: ['Web Accessibility', '#0ca678', '#63e6be'],
    tests: [
      [
        'Accessibility essentials',
        10,
        [
          q('Which element marks the main content of a page?', ['<div>', '<main>', '<section>'], 1),
          q('What is the minimum contrast for body text (WCAG AA)?', ['3:1', '4.5:1', '7:1'], 1),
          q('Which attribute gives an image a text alternative?', ['title', 'alt', 'name'], 1),
        ],
      ],
    ],
  },
  {
    title: 'Node.js APIs',
    description: 'Design and build REST APIs with Express: routing, validation, errors and tests.',
    art: ['Node.js APIs', '#7048e8', '#b197fc'],
    tests: [
      [
        'Express routing',
        20,
        [
          q('Which status code means "created"?', ['200', '201', '204'], 1),
          q(
            'Where should secrets live?',
            ['In the code', 'In environment variables', 'In the README'],
            1,
          ),
        ],
      ],
    ],
  },
];

const STUDENTS = [
  ['Asha Rao', 'asha.rao@example.test'],
  ['Daniel Kim', 'daniel.kim@example.test'],
];

(async () => {
  const admin = await login(need('DEMO_ADMIN_EMAIL'), need('DEMO_ADMIN_PASSWORD'));
  const studentPassword = need('DEMO_STUDENT_PASSWORD');
  const made = [];
  for (const c of COURSES) {
    const course = await call('/admin/courses', {
      token: admin,
      method: 'POST',
      body: { title: c.title, description: c.description, status: 'enabled' },
    });
    const form = new FormData();
    form.append(
      'thumbnail',
      new Blob([await thumbnail(...c.art)], { type: 'image/png' }),
      'thumbnail.png',
    );
    await call(`/admin/courses/${course.id}/thumbnail`, { token: admin, method: 'PUT', form });
    const tests = [];
    for (const [title, durationMinutes, questions] of c.tests) {
      const test = await call('/admin/tests', {
        token: admin,
        method: 'POST',
        body: { courseId: course.id, title, durationMinutes },
      });
      await call(`/admin/tests/${test.id}/questions`, {
        token: admin,
        method: 'PUT',
        body: { questions },
      });
      await call(`/admin/tests/${test.id}`, {
        token: admin,
        method: 'PATCH',
        body: { status: 'active' },
      });
      tests.push(test);
    }
    made.push({ course, tests });
  }
  // A draft test without questions, to show the draft state.
  await call('/admin/tests', {
    token: admin,
    method: 'POST',
    body: { courseId: made[2].course.id, title: 'Error handling', durationMinutes: 15 },
  });

  const tokens = [];
  for (const [name, email] of STUDENTS) {
    await call('/auth/register', {
      method: 'POST',
      body: { name, email, password: studentPassword },
    });
    tokens.push(await login(email, studentPassword));
  }
  const [asha, daniel] = tokens;
  const enroll = (token, m) =>
    call(`/courses/${m.course.id}/enrollments`, { token, method: 'POST', body: {} });
  const take = async (token, test, picks) => {
    const attempt = await call(`/tests/${test.id}/attempts`, { token, method: 'POST', body: {} });
    const answers = attempt.questions.map((question, i) => ({
      questionId: question.id,
      optionId: question.options[picks[i]].id,
    }));
    return call(`/attempts/${attempt.attemptId}/submit`, {
      token,
      method: 'POST',
      body: { answers },
    });
  };
  await enroll(asha, made[0]);
  await enroll(daniel, made[0]);
  await enroll(daniel, made[2]);
  await take(asha, made[0].tests[0], [0, 1, 1]);
  await take(daniel, made[0].tests[0], [0, 1, 0]);
  await take(daniel, made[2].tests[0], [1, 1]);
  console.log(`Seeded ${made.length} courses and ${STUDENTS.length} students.`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
