// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import QuizPage from "./pages/QuizPage";
import ResultPage from "./pages/ResultPage";
import ScorePage from "./pages/ScorePage";
import UniversityPage from "./pages/UniversityPage";
import ChatPage from "./pages/ChatPage";
import Login from "./pages/Login";
import LearningStrategy from "./pages/LearningStrategy";

function App() {
  const currentUserEmail = localStorage.getItem("userEmail");
  const targetUserEmail =
    currentUserEmail === "mentor@gmail.com"
      ? "00nhudinhcan@gmail.com"
      : "mentor@gmail.com";

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/score" element={<ScorePage />} />
        <Route path="/university" element={<UniversityPage />} />
        <Route path="/strategy" element={<LearningStrategy />} />

        <Route
          path="/chat"
          element={
            <ChatPage currentUserEmail={currentUserEmail} targetUserEmail={targetUserEmail} />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;