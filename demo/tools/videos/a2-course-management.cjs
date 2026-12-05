const { accounts, chapters, related, thumbnailFile } = require('./common.cjs');

const COURSE = 'Python for Beginners';
let thumb;

module.exports = {
  id: 'a2-course-management',
  folder: '01-admin-persona/02-course-management',
  title: 'Course management',
  persona: 'Administrator',
  summary: `The administrator creates the course "${COURSE}" with a thumbnail, enables it from the course list, edits its description, views the enrolled students of a course, and opens the delete confirmation.`,
  purpose:
    'Courses organise the learning content and decide what students can see. This video shows every course operation an administrator has.',
  features: [
    'Create a course with title, description, status and thumbnail',
    'Client-side validation before sending (required fields, character counter)',
    'Enable or disable a course from the list with one switch',
    'Edit a course',
    'Course detail with the list of enrolled students',
    'Delete with a confirmation that states the consequence',
  ],
  technical: [
    'The form and the API validate with the same Zod schema from `packages/shared`.',
    'Courses start disabled unless the administrator chooses Enabled; the student catalogue lists enabled courses only.',
    'The thumbnail upload accepts one JPEG, PNG or WebP of at most 2 MB. The server decodes it with sharp, rejects other formats by content, strips metadata, and stores an 800 x 450 WebP under a random name.',
    'Deleting a course is a soft delete: the record stays, and students keep their past results in their history.',
    'Every admin endpoint requires an administrator access token; a student token gets 403 Forbidden.',
  ],
  endpoints: [
    ['GET /api/v1/admin/courses', 'Lists courses, page by page, with enrolled counts'],
    ['POST /api/v1/admin/courses', 'Creates a course'],
    ['PUT /api/v1/admin/courses/:id/thumbnail', 'Uploads and converts the thumbnail'],
    ['PATCH /api/v1/admin/courses/:id', 'Changes the status or the details'],
    ['GET /api/v1/admin/courses/:id', 'Course detail'],
    ['GET /api/v1/admin/courses/:id/students', 'Enrolled students of a course'],
    ['DELETE /api/v1/admin/courses/:id', 'Soft delete'],
  ],
  data: [
    `New course "${COURSE}" created during the recording, with a generated gradient thumbnail.`,
    'Seeded course JavaScript Basics with two demo students (Asha Rao, Daniel Kim) to show the enrolled students list.',
  ],
  requires: ['Video 01 recorded', `No course named "${COURSE}" yet`],
  related: related(['api', 'schema']),
  setup: async (r) => {
    thumb = await thumbnailFile('python-for-beginners', COURSE, '#f59f00', '#ffd43b');
    const a = accounts.admin();
    await r.login(a.email, a.password);
    await r.goto('/admin/courses');
  },
  sections: chapters({
    kicker: 'Administrator persona · Module 2',
    title: 'Course management',
    intro: [
      'This video shows how the administrator creates and manages courses: from a new draft to a course that students can see.',
    ],
    purpose: {
      title: 'Courses organise the learning content',
      bullets: [
        'Courses hold the tests',
        'Only enabled courses appear in the student catalogue',
        'Administrators see who is enrolled',
      ],
      say: [
        'Courses organise the learning content. The administrator decides what each course is called, how it looks in the catalogue, and when students can see it.',
      ],
    },
    functionality: {
      bullets: [
        'Create a course with title, description and status',
        'Upload a thumbnail: JPEG, PNG or WebP up to 2 MB',
        'Enable or disable from the course list',
        'Edit the details',
        'View the enrolled students',
        'Delete after a confirmation',
      ],
      say: [
        'An administrator can create a course with a thumbnail, enable or disable it, edit it, see its enrolled students, and delete it after a confirmation.',
      ],
    },
    demo: {
      about: `Create "${COURSE}", enable it, edit it, view enrolled students, delete confirmation`,
      steps: [
        {
          shows: 'Courses page with the seeded courses',
          say: 'The Courses page lists the existing demo courses, with their image, their status, and how many students are enrolled.',
          do: async (r) => r.hover(r.page.getByRole('link', { name: 'JavaScript Basics' })),
        },
        {
          shows: 'New course form',
          say: 'To add a course, the administrator selects New course.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'New course' }).first());
            await r.page.waitForURL('**/admin/courses/new');
          },
        },
        {
          shows: `Title "${COURSE}" and a description typed; the character counter updates`,
          say: 'The title and description are required. The form counts the characters and checks them before anything is sent.',
          do: async (r) => {
            await r.type(r.page.getByLabel('Title'), COURSE, 45);
            await r.type(
              r.page.getByLabel('Description'),
              'Learn Python step by step: values, conditions, loops and functions, with short exercises.',
              18,
            );
          },
        },
        {
          shows: 'Status left at Disabled; thumbnail image chosen and previewed',
          say: 'The status starts as Disabled, so students will not see the course until it is ready. A thumbnail image is added for the catalogue.',
          do: async (r) => {
            await r.hover(r.page.getByLabel('Status'));
            await r.hover(r.page.getByText('Thumbnail', { exact: true }));
            await r.page.locator('input[type=file]').setInputFiles(thumb);
            await r.sleep(600);
            await r.scroll(300);
          },
        },
        {
          shows: 'Save; the new course detail page opens',
          say: 'Save creates the course, uploads the image, and opens the course page.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Save' }));
            await r.page.waitForURL(/\/admin\/courses\/[0-9a-f]{24}$/);
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: `Course list; the switch of "${COURSE}" turned on; toast "Course enabled."`,
          say: 'In the course list, the new course is disabled. One click on its switch enables it, and a confirmation appears.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Courses', exact: true }));
            await r.page.waitForURL('**/admin/courses');
            await r.page.waitForLoadState('networkidle');
            await r.click(r.page.getByRole('switch', { name: `Disabled: ${COURSE}` }), {
              force: true,
            });
            await r.page.getByText('Course enabled.').first().waitFor();
          },
        },
        {
          shows: 'Edit form; one sentence added to the description; Save',
          say: 'Edit changes the details. Here the description gets one more sentence.',
          do: async (r) => {
            const row = r.page.getByRole('row').filter({ hasText: COURSE });
            await r.click(row.getByRole('link', { name: 'Edit' }));
            await r.page.waitForURL('**/edit');
            const description = r.page.getByLabel('Description');
            await r.click(description);
            await description.press('End');
            await description.pressSequentially(' No experience needed.', { delay: 40 });
            await r.click(r.page.getByRole('button', { name: 'Save' }));
            await r.page.waitForURL(/\/admin\/courses\/[0-9a-f]{24}$/);
            await r.page.waitForLoadState('networkidle');
          },
        },
        {
          shows: 'JavaScript Basics detail page, scrolled to the enrolled students',
          say: 'The page of JavaScript Basics shows its enrolled students: who joined, and when.',
          do: async (r) => {
            await r.click(r.page.getByRole('link', { name: 'Courses', exact: true }));
            await r.page.waitForURL('**/admin/courses');
            await r.click(r.page.getByRole('link', { name: 'JavaScript Basics' }));
            await r.page.waitForLoadState('networkidle');
            await r.hover(r.page.getByText(/Enrolled students/));
            await r.scroll(260);
          },
        },
        {
          shows: 'Delete opens a confirmation dialog; Cancel',
          say: 'Delete asks for confirmation first and explains what happens to the course. Here the administrator cancels.',
          do: async (r) => {
            await r.click(r.page.getByRole('button', { name: 'Delete' }));
            await r.page.getByRole('dialog').waitFor();
            await r.sleep(2500);
            await r.click(r.page.getByRole('button', { name: 'Cancel' }));
          },
        },
      ],
    },
    technical: {
      about: 'Course endpoints, validation, image processing, soft delete',
      cards: [
        {
          card: {
            title: 'Course endpoints',
            rows: [
              ['POST /admin/courses', 'Create; validated with the shared Zod schema'],
              ['PUT /admin/courses/:id/thumbnail', 'Upload; decoded and converted on the server'],
              ['PATCH /admin/courses/:id', 'Status or details'],
              ['GET /admin/courses/:id/students', 'Enrolled students'],
              ['DELETE /admin/courses/:id', 'Soft delete'],
            ],
            footer: 'All paths are under /api/v1 and need an administrator token',
          },
          say: [
            'Each form calls the admin course endpoints. The server validates every field with the same Zod schema as the form, and only administrators may call them.',
          ],
        },
        {
          card: {
            title: 'Images and deletion',
            bullets: [
              'JPEG, PNG or WebP, at most 2 MB, checked by content',
              'Re-encoded to an 800 x 450 WebP without metadata',
              'Deleted courses stay in the database (soft delete)',
              'Students keep their past results',
            ],
          },
          say: [
            'Thumbnails are checked by their content, not by their file name, and converted on the server to a standard size without metadata.',
            "Deleting a course is a soft delete, so the students' past results stay in their history.",
          ],
        },
      ],
    },
    conclusion: {
      bullets: [
        `"${COURSE}" created with a thumbnail`,
        'Enabled for students with one switch',
        'Edited, and enrolled students reviewed',
        'Delete protected by a confirmation',
      ],
      say: [
        'The new course is ready and visible to students. Next, the administrator adds a test to it.',
      ],
      next: 'Test management',
    },
  }),
};
