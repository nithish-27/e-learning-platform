// TC-INT-01: the admin builds a course and a test, a student registers, enrolls and submits,
// and the admin sees the result. Needs the dev servers, a seeded admin and ADMIN_EMAIL and
// ADMIN_PASSWORD in the environment. Names carry a timestamp, so the database need not be empty.
import { expect, test } from '@playwright/test';

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const stamp = Date.now();
const course = `Journey course ${stamp}`;
const quiz = `Journey quiz ${stamp}`;
const student = { name: `Journey Student ${stamp}`, email: `journey${stamp}@example.test` };

async function logIn(page, email, password) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/login'));
}

test.describe.configure({ mode: 'serial' });
test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'Set ADMIN_EMAIL and ADMIN_PASSWORD');

test('admin builds a course with an active test', async ({ page }) => {
  await logIn(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  await page.goto('/admin/courses/new');
  await page.getByLabel('Title').fill(course);
  await page.getByLabel('Description').fill('Created by the end-to-end journey.');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForURL((url) => !url.pathname.endsWith('/new'));
  await page.goto('/admin/courses');
  await page.getByRole('switch', { name: `Disabled: ${course}` }).click({ force: true });
  await expect(page.getByText('Course enabled.').first()).toBeVisible();

  await page.goto('/admin/tests/new');
  const select = page.getByLabel('Course');
  await select.locator('option', { hasText: course }).waitFor({ state: 'attached' });
  await select.selectOption({ label: course });
  await page.getByLabel('Title').fill(quiz);
  await page.getByLabel('Duration in minutes').fill('10');
  await page.getByRole('button', { name: 'Create and add questions' }).click();
  await page.waitForURL('**/questions');
  await page.getByRole('button', { name: 'Add question' }).click();
  await page.getByLabel('Question 1 text').fill('Which keyword declares a constant?');
  await page.getByLabel('Question 1, option 1').fill('const');
  await page.getByLabel('Question 1, option 2').fill('var');
  await page.getByLabel('Option 1 of question 1 is correct').check();
  await page.getByRole('button', { name: 'Add question' }).click();
  await page.getByLabel('Question 2 text').fill('2 + 2 = ?');
  await page.getByLabel('Question 2, option 1').fill('3');
  await page.getByLabel('Question 2, option 2').fill('4');
  await page.getByLabel('Option 2 of question 2 is correct').check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('All changes saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Activate' }).click();
  await expect(page.getByRole('button', { name: 'Deactivate' })).toBeVisible();
});

test('student registers, enrolls and submits the test', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Name').fill(student.name);
  await page.getByLabel('Email').fill(student.email);
  await page.getByRole('textbox', { name: 'Password' }).fill('password123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForURL('**/login**');
  await logIn(page, student.email, 'password123');

  await page.goto('/student/courses');
  await page.getByText(course).first().click();
  await page.getByRole('button', { name: 'Enroll' }).click();
  await expect(page.getByText('Enrolled.').first()).toBeVisible();

  await page.goto('/student/tests');
  await page.getByRole('button', { name: `Start ${quiz}` }).click();
  await page.getByRole('button', { name: 'Start test' }).click();
  await page.waitForURL('**/attempt');
  await expect(page.locator('body')).not.toContainText('isCorrect');
  await page.getByRole('radio', { name: 'const' }).check();
  await page.getByRole('radio', { name: '3' }).check();
  await page.getByRole('button', { name: 'Submit' }).first().click();
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.waitForURL('**/student/results/**');
  await expect(page.getByText('1 / 2').first()).toBeVisible();

  await page.goto('/student');
  await expect(page.getByText(quiz).first()).toBeVisible();
});

test('admin sees the enrollment and the submission', async ({ page }) => {
  await logIn(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  await page.goto('/admin');
  await expect(
    page.getByRole('table', { name: 'Recent submissions' }).getByText(student.name),
  ).toBeVisible();
  await expect(
    page.getByRole('table', { name: 'Recent enrollments' }).getByText(student.name),
  ).toBeVisible();
});
