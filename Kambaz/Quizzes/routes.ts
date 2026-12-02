import QuizzesDao from "./dao";
import QuizAttemptsDao from "../QuizAttempts/dao";
import { isFaculty, requireFaculty } from "../auth";
import { answerKey, forStudent, gradeQuiz } from "./rules";

const summarize = (attempt) =>
  attempt && { score: attempt.score, total: attempt.total, attempt: attempt.attempt };

export default function QuizRoutes(app) {
  const dao = QuizzesDao();
  const attemptsDao = QuizAttemptsDao();

  const findQuizzesForCourse = async (req, res) => {
    const { courseId } = req.params;
    const currentUser = req.session["currentUser"];
    const quizzes = await dao.findQuizzesForCourse(courseId);
    if (isFaculty(currentUser)) {
      res.json(quizzes);
      return;
    }
    const latest = currentUser
      ? await attemptsDao.findLatestAttemptsInCourse(courseId, currentUser._id)
      : {};
    res.json(
      quizzes
        .filter((q) => q.published)
        .map((q) => ({ ...forStudent(q), lastAttempt: summarize(latest[q._id]) ?? null })),
    );
  };
  const findQuizById = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.quizId);
    const faculty = isFaculty(req.session["currentUser"]);
    if (!quiz || (!faculty && !quiz.published)) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    res.json(faculty ? quiz : forStudent(quiz));
  };
  const createQuizForCourse = async (req, res) => {
    if (!requireFaculty(req, res)) return;
    res.json(await dao.createQuiz({ ...req.body, course: req.params.courseId }));
  };
  const updateQuiz = async (req, res) => {
    if (!requireFaculty(req, res)) return;
    const { _id, course, ...updates } = req.body;
    const quiz = await dao.updateQuiz(req.params.quizId, updates);
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    res.json(quiz);
  };
  const deleteQuiz = async (req, res) => {
    if (!requireFaculty(req, res)) return;
    await attemptsDao.deleteAttemptsForQuiz(req.params.quizId);
    await dao.deleteQuiz(req.params.quizId);
    res.sendStatus(200);
  };
  // Faculty previews are graded like a real attempt but never stored
  const previewQuiz = async (req, res) => {
    if (!requireFaculty(req, res)) return;
    const quiz = await dao.findQuizById(req.params.quizId);
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    res.json({
      ...gradeQuiz(quiz, req.body.answers),
      attempt: 0,
      submittedAt: new Date(),
      key: answerKey(quiz),
    });
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuizForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
  app.post("/api/quizzes/:quizId/preview", previewQuiz);
}
