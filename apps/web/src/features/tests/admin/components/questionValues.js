// Builder form values. `key` is for React and focus only and never reaches the API.
import { questionsSchema } from '@elearn/shared';

let counter = 0;
const nextKey = () => `k${++counter}`;

export const newOption = () => ({ key: nextKey(), text: '', isCorrect: false });
export const newQuestion = () => ({
  key: nextKey(),
  text: '',
  options: [newOption(), newOption()],
});

const keyed = (item) => ({ ...item, key: item.id ?? nextKey() });
export const toFormValues = (questions) => ({
  questions: questions.map((q) => ({ ...keyed(q), options: q.options.map(keyed) })),
});

const withId = (id) => (id ? { id } : {});
export const toPayload = ({ questions }) => ({
  questions: questions.map((q) => ({
    ...withId(q.id),
    text: q.text,
    options: q.options.map((o) => ({ ...withId(o.id), text: o.text, isCorrect: o.isCorrect })),
  })),
});

export const isCompleteQuestion = (question) =>
  questionsSchema.safeParse(toPayload({ questions: [question] })).success;
