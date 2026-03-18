import api from "./api";

export const submitQuiz = (answers) => {
  return api.post("/quiz/result", answers);
};

