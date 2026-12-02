import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function QuizzesDao() {
  function findQuizzesForCourse(courseId) {
    return model.find({ course: courseId }).lean();
  }
  function findQuizById(quizId) {
    return model.findById(quizId).lean();
  }
  function createQuiz(quiz) {
    return model.create({ ...quiz, _id: uuidv4() });
  }
  function updateQuiz(quizId, quizUpdates) {
    return model
      .findByIdAndUpdate(quizId, { $set: quizUpdates }, { returnDocument: "after", runValidators: true })
      .lean();
  }
  function deleteQuiz(quizId) {
    return model.deleteOne({ _id: quizId });
  }
  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
  };
}
