import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import QuizPage from "./pages/QuizPage";
import ResultPage from "./pages/ResultPage";
import ScorePage from "./pages/ScorePage";
import UniversityPage from "./pages/UniversityPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Trang chủ */}
        <Route path="/" element={<HomePage />} />

        {/* Trang làm bài */}
        <Route path="/quiz" element={<QuizPage />} />

        {/* Trang kết quả */}
        <Route path="/result" element={<ResultPage />} />

        {/* Trang hiển thị điểm */}
        <Route path="/score" element={<ScorePage />} />

        {/* Trang gợi ý trường Đại học */}
        <Route path="/university" element={<UniversityPage />} />

        {/* Redirect mọi đường dẫn khác về Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;