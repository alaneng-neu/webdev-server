import QuizAttemptsDao from "./dao";
import QuizzesDao from "../Quizzes/dao";
import { requireUser } from "../auth";
import {
  allowedAttempts,
  answerKey,
  canSeeAnswerKey,
  gradeQuiz,
  isAvailable,
} from "../Quizzes/rules";

export default function QuizAttemptRoutes(app) {
  const dao = QuizAttemptsDao();
  const quizzesDao = QuizzesDao();

  const findLatestAttempt = async (req, res) => {
    if (!requireUser(req, res)) return;
    const userId = req.session["currentUser"]._id;
    const { quizId } = req.params;
    const quiz = await quizzesDao.findQuizById(quizId);
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    const attempt = await dao.findLatestAttempt(quizId, userId);
    const count = await dao.countAttempts(quizId, userId);
    res.json({
      attempt: attempt && { ...attempt, key: canSeeAnswerKey(quiz) ? answerKey(quiz) : null },
      count,
    });
  };
  const submitAttempt = async (req, res) => {
    if (!requireUser(req, res)) return;
    const user = req.session["currentUser"];
    const { quizId } = req.params;
    const quiz = await quizzesDao.findQuizById(quizId);
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    const reject = (message) => res.status(403).json({ message });
    if (!isAvailable(quiz)) return reject("This quiz is not available");
    if (quiz.accessCode && req.body.accessCode !== quiz.accessCode)
      return reject("Incorrect access code");
    const count = await dao.countAttempts(quizId, user._id);
    if (count >= allowedAttempts(quiz)) return reject("No attempts remaining");
    const attempt = await dao.createAttempt({
      ...gradeQuiz(quiz, req.body.answers),
      quiz: quizId,
      course: quiz.course,
      user: user._id,
      attempt: count + 1,
    });
    res.json({
      ...attempt.toObject(),
      key: canSeeAnswerKey(quiz) ? answerKey(quiz) : null,
    });
  };

  // Lets a student find out the code is wrong before answering, not at submit
  const checkAccessCode = async (req, res) => {
    if (!requireUser(req, res)) return;
    const quiz = await quizzesDao.findQuizById(req.params.quizId);
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }
    if (quiz.accessCode && req.body.accessCode !== quiz.accessCode) {
      res.status(403).json({ message: "Incorrect access code" });
      return;
    }
    res.sendStatus(200);
  };

  app.get("/api/quizzes/:quizId/attempts/latest", findLatestAttempt);
  app.post("/api/quizzes/:quizId/access", checkAccessCode);
  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
}
