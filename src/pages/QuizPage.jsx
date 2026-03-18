import { useEffect, useState } from "react";
import { getAllQuestions } from "../services/questionService";
import { submitQuiz } from "../services/quizService";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";

export default function QuizPage() {
    const [questions, setQuestions] = useState([]);
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(1800);
    const [showModal, setShowModal] = useState(false);
    const [confirmMessage, setConfirmMessage] = useState("");
    const navigate = useNavigate();
    // LOAD
    useEffect(() => {
        loadData();
        loadSaved();
    }, []);

    const loadData = async () => {
        const res = await getAllQuestions();
        setQuestions(res.data.slice(0, 50));
    };

    const loadSaved = () => {
        const a = localStorage.getItem("quiz_answers");
        const t = localStorage.getItem("quiz_time");

        if (a) setAnswers(JSON.parse(a));
        if (t) setTimeLeft(parseInt(t));
    };

    // SAVE
    const saveToLocal = () => {
        localStorage.setItem("quiz_answers", JSON.stringify(answers));
        localStorage.setItem("quiz_time", timeLeft);
    };

    const handleSaveTemp = () => {
        saveToLocal();
        alert("Đã lưu tạm!");
    };

    // AUTO SAVE
    useEffect(() => {
        const interval = setInterval(saveToLocal, 5000);
        return () => clearInterval(interval);
    }, [answers, timeLeft]);

    const handleReset = () => {
        localStorage.removeItem("quiz_answers");
        localStorage.removeItem("quiz_time");

        setAnswers({});
        setTimeLeft(1800); // hoặc 2400 nếu 50 câu
        setCurrent(0);
    };

    // TIMER
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setConfirmMessage("Hết thời gian! Bài sẽ được nộp tự động.");
                    setShowModal(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatTime = (t) => {
        const m = Math.floor(t / 60);
        const s = t % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    // HANDLE
    const handleSelect = (value) => {
        const qId = String(questions[current].id);
        setAnswers((prev) => ({ ...prev, [qId]: value }));
    };

    const handleSubmit = () => {
        let message = "Bạn chắc chắn muốn nộp bài?";

        if (Object.keys(answers).length < questions.length) {
            message = "Bạn chưa làm hết, vẫn nộp bài?";
        }

        setConfirmMessage(message);
        setShowModal(true);
    };

    if (!questions[current]) return null;

    const q = questions[current];
    const answeredCount = Object.keys(answers).length;

    const progress = Math.round(
        (answeredCount / questions.length) * 100
    );

    const confirmSubmit = async () => {
        try {
            const answerList = Object.entries(answers).map(([qId, score]) => ({
                questionId: Number(qId),
                score: score
            }));

            const res = await submitQuiz(answerList);

            localStorage.setItem("quiz_time_left", timeLeft);
            localStorage.setItem("quiz_results", JSON.stringify(res.data));

            navigate("/result", {
                state: {
                    results: res.data,
                    timeLeft: timeLeft
                }
            });

        } catch {
            alert("Lỗi!");
        }
    };

    const options = [
        "Hoàn toàn không đồng ý",
        "Không đồng ý",
        "Trung bình / Phân vân",
        "Đồng ý",
        "Hoàn toàn đồng ý",
    ];

    return (
        <div className="min-h-screen bg-gray-100 pt-16">

            {/* HEADER FIXED */}
            <div className="fixed top-0 left-0 w-full z-50 bg-[#0f2c3f] text-white flex justify-between items-center px-6 py-3 shadow">
                <div>
                    <h1 className="font-bold text-lg">TGrowth</h1>
                    <p className="text-xs opacity-80">Hệ thống định hướng nghề nghiệp thông minh</p>
                </div>

                <div className="text-right">
                    <p className="text-sm">Thời gian làm bài</p>
                    <p className="text-cyan-400 font-bold">
                        {formatTime(timeLeft)}
                    </p>
                </div>
            </div>

            <div className="flex">

                {/* SIDEBAR FIXED */}
                <div className="w-64 bg-white p-4 shadow fixed top-16 left-0 h-[calc(100vh-64px)] overflow-y-auto">

                    <h3 className="font-bold mb-2">Danh sách câu hỏi</h3>

                    <div className="grid grid-cols-5 gap-2">
                        {questions.map((item, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrent(index)}
                                className={`h-9 rounded text-sm
                                    ${answers[String(item.id)] ? "bg-teal-500 text-white" : "bg-gray-200"}
                                    ${current === index ? "ring-2 ring-blue-500" : ""}
                                `}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>

                    {/* CHÚ THÍCH */}
                    <div className="mt-6 text-sm">
                        <p className="font-bold mb-2">Chú thích</p>

                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-4 h-4 bg-teal-500 rounded"></div>
                            <span>Đã làm</span>
                        </div>

                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-4 h-4 border-2 border-blue-500 rounded"></div>
                            <span>Đang làm</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-gray-300 rounded"></div>
                            <span>Chưa làm</span>
                        </div>
                    </div>

                    {/* BUTTON */}
                    <div className="mt-6 space-y-2">
                        <button
                            onClick={handleSaveTemp}
                            className="w-full bg-[#0f2c3f] text-white py-2 rounded"
                        >
                            💾 Lưu tạm thời
                        </button>

                        <button
                            onClick={handleSubmit}
                            className="w-full bg-red-500 text-white py-2 rounded"
                        >
                            🚀 Nộp bài
                        </button>

                        <button
                            onClick={() => {
                                setConfirmMessage("Bạn có chắc muốn xoá toàn bộ bài làm?");
                                setShowModal(true);
                            }}
                            className="w-full bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300"
                        >
                            🔄 Làm lại từ đầu
                        </button>
                    </div>
                </div>

                {/* MAIN */}
                <div className="flex-1 p-6 ml-64">

                    {/* PROGRESS */}
                    <div className="bg-white p-4 rounded shadow mb-6">
                        <div className="h-2 bg-gray-200 rounded">
                            <div
                                className="h-2 bg-teal-500 rounded"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-sm mt-1">
                            <strong> Tiến độ hoàn thành  {current + 1}/{questions.length} câu ({progress}%)</strong>
                        </p>
                    </div>

                    {/* QUESTION */}
                    <div className="bg-white p-6 rounded shadow">

                        <h2 className="text-xl font-bold mb-6">
                            {q.content}
                        </h2>

                        <div className="space-y-3">
                            {options.map((opt, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleSelect(index + 1)}
                                    className={`p-4 border rounded-lg cursor-pointer flex justify-between
                                        ${answers[String(q.id)] === index + 1
                                            ? "bg-green-500 text-white"
                                            : "hover:bg-gray-100"}
                                    `}
                                >
                                    {opt}
                                    <div className="w-4 h-4 border rounded-full"></div>
                                </div>
                            ))}
                        </div>

                        {/* NAV */}
                        <div className="flex justify-between mt-6">
                            <button
                                disabled={current === 0}
                                onClick={() => setCurrent((prev) => prev - 1)}
                                className="px-4 py-2 bg-gray-300 rounded"
                            >
                                ← Câu trước
                            </button>

                            <button
                                disabled={!answers[String(q.id)]}
                                onClick={() => setCurrent((prev) => prev + 1)}
                                className="px-4 py-2 bg-teal-500 text-white rounded"
                            >
                                Câu tiếp →
                            </button>
                        </div>

                    </div>
                </div>
            </div>
            <ConfirmModal
                open={showModal}
                message={confirmMessage}
                onClose={() => setShowModal(false)}
                onConfirm={
                    confirmMessage.includes("xoá")
                        ? handleReset
                        : confirmSubmit
                }
            />
        </div>
    );
}