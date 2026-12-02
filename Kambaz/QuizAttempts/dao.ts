import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function QuizAttemptsDao() {
  function countAttempts(quizId, userId) {
    return model.countDocuments({ quiz: quizId, user: userId });
  }
  function findLatestAttempt(quizId, userId) {
    return model.findOne({ quiz: quizId, user: userId }).sort({ attempt: -1 }).lean();
  }
  async function findLatestAttemptsInCourse(courseId, userId) {
    const attempts = await model
      .find({ course: courseId, user: userId })
      .sort({ attempt: -1 })
      .lean();
    const latest = {};
    for (const a of attempts) latest[a.quiz] ??= a;
    return latest;
  }
  function createAttempt(attempt) {
    return model.create({ ...attempt, _id: uuidv4() });
  }
  function deleteAttemptsForQuiz(quizId) {
    return model.deleteMany({ quiz: quizId });
  }
  return {
    countAttempts,
    findLatestAttempt,
    findLatestAttemptsInCourse,
    createAttempt,
    deleteAttemptsForQuiz,
  };
}
