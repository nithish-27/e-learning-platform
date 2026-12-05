// Splits enrolled courses by how far their tests are, for the summary panel.
export function progressSegments(courses) {
  const count = (match) => courses.filter((c) => match(c.progress ?? {})).length;
  const completed = count((p) => p.total > 0 && p.completed >= p.total);
  const started = count((p) => p.completed > 0 && p.completed < p.total);
  return [
    { label: 'Not started', value: courses.length - completed - started, tone: 'neutral' },
    { label: 'In progress', value: started, tone: 'primary' },
    { label: 'Completed', value: completed, tone: 'success' },
  ];
}
