// Page math and the list envelope: { data, meta }.
export const pageWindow = ({ page, pageSize }) => ({
  skip: (page - 1) * pageSize,
  limit: pageSize,
});

export const listBody = (data, { page, pageSize }, total) => ({
  data,
  meta: { page, pageSize, total },
});
