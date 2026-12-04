// Demo data for the mock API only. These accounts exist nowhere else.
export const DEMO_ACCOUNTS = {
  admin: { email: 'admin@example.test', password: 'demo-admin-pass' },
  student: { email: 'student@example.test', password: 'demo-student-pass' },
};

export const mockId = (n) => n.toString(16).padStart(24, '0');

const daysAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString();

const question = (n, text, options, correct) => ({
  id: mockId(n),
  text,
  options: options.map((option, i) => ({
    id: mockId(n * 100 + i),
    text: option,
    isCorrect: i === correct,
  })),
});

const course = (n, title, description, status, age) => ({
  id: mockId(n),
  title,
  description,
  status,
  thumbnailUrl: null,
  createdAt: daysAgo(age),
  updatedAt: daysAgo(age),
  deletedAt: null,
});

const test = (n, courseId, title, durationMinutes, status, questions, age) => ({
  id: mockId(n),
  courseId,
  title,
  durationMinutes,
  status,
  questions,
  hasAttempts: false,
  createdAt: daysAgo(age),
  deletedAt: null,
});

export function seed() {
  const admin = { id: mockId(1), name: 'Platform Admin', role: 'admin', ...DEMO_ACCOUNTS.admin };
  const student = { id: mockId(2), name: 'Asha Rao', role: 'student', ...DEMO_ACCOUNTS.student };
  const quiz = test(
    30,
    mockId(10),
    'Functions quiz',
    15,
    'active',
    [
      question(40, 'Which keyword declares a constant?', ['const', 'var', 'let'], 0),
      question(41, 'What does an arrow function not have?', ['A body', 'Its own this'], 1),
    ],
    5,
  );
  quiz.hasAttempts = true;
  return {
    nextId: 5000,
    users: [admin, student],
    courses: [
      course(
        10,
        'JavaScript Basics',
        'Variables, functions and arrays.\nStart here if you are new to programming.',
        'enabled',
        9,
      ),
      course(11, 'React Fundamentals', 'Components, props, state and effects.', 'enabled', 6),
      course(12, 'Database Design', 'Documents, indexes and relationships.', 'disabled', 3),
    ],
    enrollments: [{ studentId: student.id, courseId: mockId(10), enrolledAt: daysAgo(5) }],
    tests: [
      quiz,
      test(
        31,
        mockId(10),
        'Arrays check',
        10,
        'active',
        [
          question(42, 'Which method adds an item at the end?', ['push', 'shift', 'map'], 0),
          question(43, 'What does filter return?', ['One item', 'A new array', 'Nothing'], 1),
          question(44, 'What is the index of the first item?', ['0', '1'], 0),
        ],
        4,
      ),
      test(32, mockId(11), 'Hooks quiz', 20, 'inactive', [], 2),
    ],
    attempts: [
      {
        id: mockId(50),
        testId: quiz.id,
        studentId: student.id,
        status: 'submitted',
        startedAt: daysAgo(4),
        deadlineAt: daysAgo(4),
        submittedAt: daysAgo(4),
        score: 1,
        totalQuestions: 2,
        answers: [
          { questionId: mockId(40), optionId: mockId(4000) },
          { questionId: mockId(41), optionId: mockId(4100) },
        ],
      },
    ],
  };
}
