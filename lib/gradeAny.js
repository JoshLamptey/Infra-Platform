// One entry point for every question type, so the submit and re-grade routes
// stay identical. Takes a questions-table row (snake_case), as the routes have.
import { gradeObjective, gradeOpenEnded } from "./grading.js";
import { gradeCode } from "./gradeCode.js";

export async function gradeAny(question, answerText) {
  const shape = {
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    rubric: question.rubric,
    maxScore: question.max_score,
  };
  if (question.type === "mcq") return gradeObjective(shape, answerText, question.correct_answer);
  if (question.type === "code") return gradeCode({ question, answerText });
  return gradeOpenEnded(shape, answerText);
}
