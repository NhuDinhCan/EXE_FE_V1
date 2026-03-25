// Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../services/authService";
import "../styles/auth.css";

export default function Login() {
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isPasswordFocus, setIsPasswordFocus] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await loginApi(form);

            // 🔥 ĐÚNG: Truy cập vào res.data.result
            const token = res.data.result?.accessToken;
            const refreshToken = res.data.result?.refreshToken;
            const email = form.email; // Hoặc lấy từ sub của token nếu backend trả về

            if (token) {
                // Lưu CHỈ chuỗi token, không Stringify, không cộng chuỗi
                localStorage.setItem("accessToken", token);
                localStorage.setItem("refreshToken", refreshToken);
                localStorage.setItem("userEmail", email);

                console.log("✅ Đã lưu token sạch vào LocalStorage");
                navigate("/");
            } else {
                setError("Server không trả về accessToken trong 'result'");
            }
        } catch (err) {
            setError("Sai tài khoản hoặc mật khẩu");
        }
    }; //

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Login 👋</h2>

                <div className={`yeti ${isPasswordFocus ? "cover-eyes" : ""}`}>
                    <div className="face">
                        <div className="eyes">
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                    <div className="hands">
                        <div className="hand left"></div>
                        <div className="hand right"></div>
                    </div>
                </div>

                <form onSubmit={handleLogin}>
                    <input
                        className={`auth-input ${error ? "input-error" : ""}`}
                        placeholder="Email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />

                    <div className="password-wrapper">
                        <input
                            className={`auth-input ${error ? "input-error" : ""}`}
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            onFocus={() => setIsPasswordFocus(true)}
                            onBlur={() => setIsPasswordFocus(false)}
                        />
                        <button
                            type="button"
                            className="toggle-password"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? "🙈" : "👁"}
                        </button>
                    </div>

                    {error && <p className="error-text">{error}</p>}

                    <button className="auth-button">Login</button>
                </form>
            </div>
        </div>
    );
}