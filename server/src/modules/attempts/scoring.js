// One mark per correct option; unanswered questions score 0.
// Returns null when an answer does not belong to the test.
export function scoreAnswers(questions, answers) {
  const byId = new Map(questions.map((question) => [String(question._id), question]));
  let score = 0;
  for (const { questionId, optionId } of answers) {
    const option = byId.get(questionId)?.options.find((item) => String(item._id) === optionId);
    if (!option) return null;
    if (option.isCorrect) score += 1;
  }
  return score;
}

export const percentOf = (score, total) => (total ? Math.round((score / total) * 100) : 0);
