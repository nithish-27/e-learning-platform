// Catalogue and my-courses card. The whole card is one link.
import { Link } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { StatusBadge } from '../../../components/StatusBadge.jsx';
import { Reveal } from '../../../components/ui/motion.jsx';

export function CourseCard({ course, badge, order, children }) {
  return (
    <Reveal order={order} className="flex">
      <Link
        to={`/student/courses/${course.id}`}
        className="surface group hover:shadow-raised flex w-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 active:translate-y-0"
      >
        <div className="overflow-hidden">
          <CourseThumbnail
            src={course.thumbnailUrl}
            title={course.title}
            className="w-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="line-clamp-2 min-w-0 text-base font-bold tracking-tight [overflow-wrap:anywhere]">
              {course.title}
            </h2>
            {badge && <StatusBadge status={badge} />}
          </div>
          {course.description && (
            <p className="text-muted line-clamp-2 text-sm">{course.description}</p>
          )}
          {children && <div className="mt-auto pt-2">{children}</div>}
        </div>
      </Link>
    </Reveal>
  );
}
