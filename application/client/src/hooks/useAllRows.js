// Every row of a list, for summary counts. Null unless one page holds them all, so a summary
// is never computed from part of the data.
import { LIMITS } from '@elearn/shared';
import { useQuery } from '@tanstack/react-query';

export function useAllRows(keyOf, list) {
  const params = { page: 1, pageSize: LIMITS.MAX_PAGE_SIZE };
  const { data } = useQuery({
    queryKey: keyOf(params),
    queryFn: ({ signal }) => list(params, signal),
  });
  const complete = data && data.meta.total > 0 && data.meta.total <= data.data.length;
  return complete ? data.data : null;
}
