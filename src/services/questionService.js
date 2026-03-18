import api from "./api";

export const getAllQuestions = () => api.get("/question");

export const submitAnswers = (data) =>
  api.post("/quiz/submit", data);