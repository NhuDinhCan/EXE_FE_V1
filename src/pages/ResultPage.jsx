import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ResultPage() {

    const [results, setResults] = useState([]);
    const [timeLeft, setTimeLeft] = useState(0);

    const location = useLocation();
    const navigate = useNavigate();

    const TOTAL_TIME = 1800; // 30 phút

    useEffect(() => {
        try {
            // lấy data
            const savedResults = localStorage.getItem("quiz_results");
            const savedTime = localStorage.getItem("quiz_time_left");

            const data =
                location.state?.results ||
                (savedResults ? JSON.parse(savedResults) : []);

            const time =
                location.state?.timeLeft ??
                (savedTime ? parseInt(savedTime) : 0);

            if (data && data.length > 0) {
                setResults(data.slice(0, 5));
            }

            setTimeLeft(time);

        } catch (e) {
            console.error("Lỗi load result:", e);
        }
    }, []);

    const formatTime = (t) => {
        if (!t || t < 0) return "0 phút 0 giây";

        const m = Math.floor(t / 60);
        const s = t % 60;
        return `${m} phút ${s} giây`;
    };

    const handleSelectMajor = (career) => {
        navigate("/score", {
            state: {
                careerId: career.careerId,
                careerName: career.careerName,
                score: career.score
            }
        });
    };

    // ❌ không có data
    if (!results || results.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center text-gray-500">
                Không có dữ liệu 😢 (F5 thì nhớ làm quiz lại nha)
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">

            {/* HEADER */}
            <div className="sticky top-0 z-50 bg-[#1a3a52] text-white px-6 py-4 flex justify-between items-center shadow">
                <div className="flex items-center gap-3">
                    <div className="bg-teal-500 p-2 rounded-lg">🎓</div>
                    <div>
                        <h1 className="font-bold text-lg">EduGuide Pro</h1>
                        <p className="text-xs text-slate-300">
                            Hệ thống định hướng nghề nghiệp thông minh
                        </p>
                    </div>
                </div>

                <div className="text-right">
                    <p className="text-xs text-slate-300">Trạng thái</p>
                    <p className="text-teal-400 font-bold">Hoàn tất</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold">Nguyễn Văn A</p>
                        <p className="text-xs text-slate-300 italic">Học sinh lớp 12A1</p>
                    </div>

                    <img
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=A"
                        alt="avatar"
                        className="w-10 h-10 rounded-full border-2 border-teal-400 bg-white"
                    />
                </div>
            </div>

            <div className="flex flex-1">

                {/* SIDEBAR */}
                <div className="w-80 bg-white border-r hidden lg:flex flex-col">
                    <div className="p-6 overflow-y-auto">

                        <h2 className="font-semibold mb-4">Tổng quan bài làm</h2>

                        {/* 40 câu */}
                        <div className="grid grid-cols-5 gap-2">
                            {[...Array(40)].map((_, i) => (
                                <div
                                    key={i}
                                    className="aspect-square flex items-center justify-center bg-teal-500 text-white rounded text-xs font-bold"
                                >
                                    {i + 1}
                                </div>
                            ))}
                        </div>

                        {/* INFO */}
                        <div className="mt-6 space-y-4">
                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-xs text-gray-500">Thời gian làm</p>
                                <p className="font-bold">
                                    {formatTime(TOTAL_TIME - timeLeft)}
                                </p>
                            </div>

                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-xs text-gray-500">Năng lực nổi trội</p>
                                <p className="font-bold">
                                    {results[0]?.careerName || "Chưa xác định"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border-t space-y-2">

                        <button
                            onClick={() => navigate("/quiz")}
                            className="w-full py-2 bg-gray-100 rounded"
                        >
                            Làm lại
                        </button>

                        <button className="w-full py-2 bg-[#1a3a52] text-white rounded">
                            Tải PDF
                        </button>

                    </div>
                </div>

                {/* MAIN */}
                <div className="flex-1 overflow-y-auto px-6 py-8">

                    <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
                        ⭐ Top 5 Ngành Học Gợi Ý
                    </h2>

                    <div className="space-y-8">

                        {results.map((item, index) => {

                            const percent = Math.round(item.score / 10);

                            return (
                                <div
                                    key={item.careerId}
                                    className="bg-white rounded-3xl p-6 shadow hover:shadow-lg transition flex gap-6"
                                >

                                    {/* ICON */}
                                    <div className={`
                                        w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl
                                        ${index === 0
                                            ? "bg-gradient-to-br from-green-500 to-green-700"
                                            : "bg-gradient-to-br from-cyan-500 to-blue-900"}
                                    `}>
                                        💻
                                    </div>

                                    {/* CONTENT */}
                                    <div className="flex-1">

                                        <div className="flex justify-between items-center mb-2">
                                            <h3 className="text-xl font-bold">
                                                {item.careerName}
                                            </h3>

                                            <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm">
                                                {percent}% phù hợp
                                            </span>
                                        </div>

                                        <p className="text-gray-500 mb-4">
                                            Ngành này phù hợp với năng lực và xu hướng phát triển của bạn.
                                        </p>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleSelectMajor(item)}
                                                className="px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
                                            >
                                                Chọn ngành này →
                                            </button>

                                            {index === 0 && (
                                                <button className="px-4 py-2 bg-gray-100 rounded">
                                                    Chi tiết
                                                </button>
                                            )}
                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    {/* FOOTER */}
                    <div className="text-center text-gray-400 mt-10 text-sm border-t pt-6">
                        © TGrowth Pro - AI định hướng nghề nghiệp
                    </div>

                </div>
            </div>
        </div>
    );
}