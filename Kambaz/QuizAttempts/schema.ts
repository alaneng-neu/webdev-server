import mongoose from "mongoose";
// Correctness is fixed at submit time so a later quiz edit can't rewrite a student's past result
const answerSchema = new mongoose.Schema(
  { question: String, answer: String, correct: Boolean },
  { _id: false },
);
const schema = new mongoose.Schema({
  _id: String,
  quiz: { type: String, ref: "QuizModel" },
  course: String,
  user: { type: String, ref: "UserModel" },
  attempt: Number,
  submittedAt: { type: Date, default: Date.now },
  score: Number,
  total: Number,
  answers: [answerSchema],
},
{ collection: "quizAttempts" });
export default schema;
