import { useState } from "react";
import { useNavigate, Link } from "react-router-dom"; // Thêm Link vào đây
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
            const token = res.data.result?.accessToken;
            const refreshToken = res.data.result?.refreshToken;
            const email = form.email;

            if (token) {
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
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header-section">
                    <h2>Login 👋</h2>
                    <p className="auth-subtitle">
                        <strong>Chào mừng bạn đến với <span className="brand-name">TGrowth</span></strong>
                    </p>
                </div>

                {/* YETI ANIMATION */}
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
                    <div className="input-group">
                        <input
                            className={`auth-input ${error ? "input-error" : ""}`}
                            type="email"
                            placeholder="Email address"
                            value={form.email}
                            required
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                    </div>

                    <div className="password-wrapper">
                        <input
                            className={`auth-input ${error ? "input-error" : ""}`}
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={form.password}
                            required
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

                    {/* LINK QUÊN MẬT KHẨU */}
                    <div className="forgot-link-container">
                        <Link to="/forgot-password">Quên mật khẩu?</Link>
                    </div>

                    {error && <p className="error-text">{error}</p>}

                    <button className="auth-button">Đăng nhập ngay</button>
                </form>

                {/* LINK ĐĂNG KÝ */}
                <div className="auth-footer">
                    <p>Bạn mới biết đến EduGuide? <Link to="/register">Đăng ký ngay</Link></p>
                </div>
            </div>
        </div>
    );
}