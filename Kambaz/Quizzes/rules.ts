const normalize = (text) => String(text ?? "").trim().toLowerCase();

const isCorrect = (question, answer) => {
  if (answer === undefined || answer === null || answer === "") return false;
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return (question.choices ?? []).some((c) => c.correct && c._id === answer);
    case "TRUE_FALSE":
      return answer === String(question.correctAnswer);
    case "FILL_IN_BLANK":
      return (question.possibleAnswers ?? []).some((p) => normalize(p) === normalize(answer));
    default:
      return false;
  }
};

export const quizPoints = (quiz) =>
  (quiz.questions ?? []).reduce((sum, q) => sum + (Number(q.points) || 0), 0);

export const gradeQuiz = (quiz, answers = {}) => {
  const graded = (quiz.questions ?? []).map((q) => ({
    question: q._id,
    answer: String(answers[q._id] ?? ""),
    correct: isCorrect(q, answers[q._id]),
  }));
  const score = (quiz.questions ?? []).reduce(
    (sum, q, i) => sum + (graded[i].correct ? Number(q.points) || 0 : 0),
    0,
  );
  return { answers: graded, score, total: quizPoints(quiz) };
};

// Accepted answers per question id, in the same string form a submission uses
export const answerKey = (quiz) =>
  Object.fromEntries(
    (quiz.questions ?? []).map((q) => {
      if (q.type === "MULTIPLE_CHOICE")
        return [q._id, (q.choices ?? []).filter((c) => c.correct).map((c) => c._id)];
      if (q.type === "TRUE_FALSE") return [q._id, [String(q.correctAnswer)]];
      return [q._id, q.possibleAnswers ?? []];
    }),
  );

export const canSeeAnswerKey = (quiz, now = new Date()) =>
  quiz.showCorrectAnswers === "IMMEDIATELY" ||
  (quiz.showCorrectAnswers === "AFTER_DUE_DATE" && !!quiz.due && new Date(quiz.due) <= now);

export const isAvailable = (quiz, now = new Date()) =>
  (!quiz.available || new Date(quiz.available) <= now) &&
  (!quiz.until || now <= new Date(quiz.until));

export const allowedAttempts = (quiz) =>
  quiz.multipleAttempts ? Math.max(1, Number(quiz.howManyAttempts) || 1) : 1;

export const forStudent = (quiz) => {
  const { accessCode, ...rest } = quiz;
  return {
    ...rest,
    requiresAccessCode: !!accessCode,
    questions: (quiz.questions ?? []).map(({ correctAnswer, possibleAnswers, ...q }) => ({
      ...q,
      choices: (q.choices ?? []).map(({ correct, ...c }) => c),
    })),
  };
};
