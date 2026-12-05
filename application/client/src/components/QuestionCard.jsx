// One card, three modes. Answer mode receives options without any correctness data.
import { ReviewOption, SelectableOption } from './AnswerOption.jsx';

export function QuestionCard({ mode, number, question, selectedId, onSelect, disabled, children }) {
  const heading = <h2 className="text-muted text-sm font-semibold">Question {number}</h2>;
  // Edit mode: the builder supplies the fields.
  if (mode === 'edit') {
    return (
      <section className="surface p-5">
        {heading}
        {children}
      </section>
    );
  }
  return (
    <section className="surface p-5 sm:p-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        {heading}
        {mode === 'review' && !question.selectedOptionId && (
          <span className="text-muted text-sm font-semibold">Not answered</span>
        )}
      </div>
      <p className="prose-plain mb-4 font-medium">{question.text}</p>
      {mode === 'answer' ? (
        <div
          role="radiogroup"
          aria-label={`Question ${number}: ${question.text}`}
          className="flex flex-col gap-2"
        >
          {question.options.map((option) => (
            <SelectableOption
              key={option.id}
              name={question.id}
              option={option}
              checked={option.id === selectedId}
              disabled={disabled}
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {question.options.map((option) => (
            <ReviewOption
              key={option.id}
              option={option}
              selected={option.id === question.selectedOptionId}
            />
          ))}
        </div>
      )}
    </section>
  );
}
