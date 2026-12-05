// Captures docs/screenshots from the running application on freshly seeded demo data.
//   DEMO_ADMIN_PASSWORD=... DEMO_STUDENT_PASSWORD=... node demo/tools/screenshots.cjs
// Desktop shots are 1280 CSS pixels wide, phone shots 360, both at device scale 2.
const path = require('node:path');
const { chromium } = require('playwright');
const { accounts } = require('./videos/common.cjs');

const BASE = process.env.DEMO_WEB ?? 'http://localhost:5173';
const OUT = path.join(__dirname, '../../docs/screenshots');
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 360, height: 800 };
const COURSE = 'JavaScript Basics';
const TAKEN = 'Functions quiz';
const OPEN = 'Arrays and objects';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
  });
  const errors = [];

  async function session() {
    const context = await browser.newContext({
      viewport: DESKTOP,
      deviceScaleFactor: 2,
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.url().includes('/api/') && r.status() >= 500) errors.push(`${r.status()} ${r.url()}`);
    });
    return { context, page };
  }

  const settle = async (page) => {
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
  };
  const go = async (page, url) => {
    await page.goto(BASE + url);
    await settle(page);
  };
  const shot = async (page, name, fullPage = true) => {
    await settle(page);
    await page.mouse.move(0, 0);
    // Grow the viewport instead of using Playwright's fullPage: the fixed sidebar and the
    // sticky bars then lay out against the whole page.
    const size = page.viewportSize();
    if (fullPage) {
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: size.width, height: Math.max(size.height, height) });
      await page.waitForTimeout(300);
    }
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    await page.setViewportSize(size);
    console.log(name);
  };
  const login = async (page, who) => {
    await page.getByLabel('Email').fill(who.email);
    await page.getByRole('textbox', { name: 'Password' }).fill(who.password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.waitForURL((u) => !u.pathname.startsWith('/login'));
    await settle(page);
  };
  const hrefIn = (page, row, link) =>
    page.getByRole('row', { name: row }).getByRole('link', { name: link }).getAttribute('href');

  const admin = await session();
  let { page } = admin;
  await go(page, '/login');
  await shot(page, '01-login', false);
  await login(page, accounts.admin());
  await shot(page, '02-admin-dashboard');
  await go(page, '/admin/courses');
  await shot(page, '03-admin-courses');
  const course = await hrefIn(page, new RegExp(COURSE), 'View');
  await go(page, course);
  await shot(page, '04-admin-course-detail');
  await go(page, `${course}/edit`);
  await shot(page, '05-admin-course-edit');
  await go(page, '/admin/tests');
  await shot(page, '06-admin-tests');
  const questions = await hrefIn(page, new RegExp(OPEN), 'Questions');
  await go(page, questions);
  await shot(page, '07-admin-question-builder');
  await page.setViewportSize(PHONE);
  await go(page, '/admin');
  await shot(page, '18-mobile-admin-dashboard');
  await admin.context.close();

  const student = await session();
  page = student.page;
  await go(page, '/login');
  await login(page, accounts.asha());
  await shot(page, '08-student-dashboard');
  await page.setViewportSize(PHONE);
  await go(page, '/student');
  await shot(page, '16-mobile-student-dashboard');
  await page.setViewportSize(DESKTOP);
  await go(page, '/student/courses');
  await shot(page, '09-student-catalogue');
  await page.getByRole('link', { name: /Web Accessibility/ }).click();
  await shot(page, '10-student-course-detail');
  await go(page, '/student/my-courses');
  await shot(page, '15-student-my-courses');
  await go(page, '/student/history');
  await shot(page, '14-student-history');
  await page.getByRole('link', { name: `View result of ${TAKEN}` }).click();
  await shot(page, '13-student-result');
  await go(page, '/student/tests');
  await page.getByRole('button', { name: `Start ${OPEN}` }).click();
  await page.getByRole('dialog').or(page.getByRole('alertdialog')).waitFor();
  await shot(page, '11-student-start-dialog', false);
  await page.getByRole('button', { name: 'Start test' }).click();
  await page.waitForURL('**/attempt');
  await settle(page);
  await page.getByRole('radio').first().check();
  await shot(page, '12-student-attempt', false);
  await page.setViewportSize(PHONE);
  await shot(page, '17-mobile-attempt');
  await student.context.close();

  await browser.close();
  if (errors.length) throw new Error(`Errors in the application:\n${errors.join('\n')}`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
