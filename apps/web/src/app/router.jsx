import { RedirectIfAuthed } from './guards/RedirectIfAuthed.jsx';
import { RequireRole, RootRedirect } from './guards/RequireRole.jsx';
import { ForbiddenPage } from './errors/ForbiddenPage.jsx';
import { NotFoundPage } from './errors/NotFoundPage.jsx';
import { RouteErrorBoundary } from './errors/RouteErrorBoundary.jsx';
import { SessionLoader } from './errors/SessionLoader.jsx';
import { AppLayout } from './layouts/AppLayout.jsx';
import { FocusLayout } from './layouts/FocusLayout.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';

// Each page module exports `Component` and is loaded on first visit.
const page = (path, load) => ({ path, lazy: load });

const area = (role, children) => ({
  element: <RequireRole role={role} />,
  children,
});

export const routes = [
  {
    errorElement: <RouteErrorBoundary />,
    HydrateFallback: SessionLoader,
    children: [
      { path: '/', element: <RootRedirect /> },
      {
        element: <RedirectIfAuthed />,
        children: [
          {
            element: <PublicLayout />,
            children: [
              page('/login', () => import('../features/auth/pages/Login.jsx')),
              page('/register', () => import('../features/auth/pages/Register.jsx')),
            ],
          },
        ],
      },
      area('student', [
        {
          element: <AppLayout />,
          children: [
            page('/student', () => import('../features/student/pages/StudentDashboard.jsx')),
            page('/student/courses', () => import('../features/student/pages/Catalogue.jsx')),
            page(
              '/student/courses/:courseId',
              () => import('../features/student/pages/CourseDetail.jsx'),
            ),
            page('/student/my-courses', () => import('../features/student/pages/MyCourses.jsx')),
            page(
              '/student/tests',
              () => import('../features/tests/student/pages/AvailableTests.jsx'),
            ),
            page(
              '/student/results/:attemptId',
              () => import('../features/tests/student/pages/Result.jsx'),
            ),
            page('/student/history', () => import('../features/tests/student/pages/History.jsx')),
          ],
        },
        {
          element: <FocusLayout />,
          children: [
            page(
              '/student/tests/:testId/attempt',
              () => import('../features/tests/student/pages/Attempt.jsx'),
            ),
          ],
        },
      ]),
      area('admin', [
        {
          element: <AppLayout />,
          children: [
            page('/admin', () => import('../features/dashboard/pages/AdminDashboard.jsx')),
            page('/admin/courses', () => import('../features/courses/pages/CourseList.jsx')),
            page('/admin/courses/new', () => import('../features/courses/pages/CourseCreate.jsx')),
            page(
              '/admin/courses/:courseId',
              () => import('../features/courses/pages/CourseDetail.jsx'),
            ),
            page(
              '/admin/courses/:courseId/edit',
              () => import('../features/courses/pages/CourseEdit.jsx'),
            ),
            page('/admin/tests', () => import('../features/tests/admin/pages/TestList.jsx')),
            page('/admin/tests/new', () => import('../features/tests/admin/pages/TestCreate.jsx')),
            page(
              '/admin/tests/:testId/edit',
              () => import('../features/tests/admin/pages/TestEdit.jsx'),
            ),
            page(
              '/admin/tests/:testId/questions',
              () => import('../features/tests/admin/pages/QuestionBuilder.jsx'),
            ),
          ],
        },
      ]),
      {
        element: <PublicLayout />,
        children: [
          { element: <RequireRole />, children: [{ path: '/403', element: <ForbiddenPage /> }] },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
