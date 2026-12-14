import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert, Mail, Lock, LogIn, Sparkles, UserCheck, ShieldCheck, Wrench, Eye, EyeOff, Clock, CheckCircle2 } from "lucide-react";
import { Toast } from "../components/Toast";
import { API_BASE_URL } from "../config/api";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [toast, setToast] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const showToast = (type, message) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4000);
    };

    const handleLogin = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));

                showToast("success", "Login successful! Redirecting...");

                setTimeout(() => {
                    if (data.user.role === "admin") {
                        navigate("/admin/dashboard");
                    } else if (data.user.role === "student") {
                        navigate("/student/dashboard");
                    } else if (data.user.role === "staff") {
                        navigate("/staff/dashboard");
                    }
                }, 800);
            } else {
                showToast("error", data.message || "Invalid credentials");
            }
        } catch (error) {
            console.error(error);
            showToast("error", "Server connection failed. Make sure backend is running.");
        } finally {
            setLoading(false);
        }
    };

    const quickFill = (demoEmail, demoPass) => {
        setEmail(demoEmail);
        setPassword(demoPass);
    };

    return (
        <div className="auth-wrapper">
            <Toast toast={toast} onClose={() => setToast(null)} />

            <div className="auth-shell animate-fade-in">
                {/* Laptop / Desktop Showcase Panel (hidden on mobile/tablet) */}
                <aside className="auth-showcase">
                    <div>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="brand-icon-box" style={{ width: "42px", height: "42px", borderRadius: "12px" }}>
                                <ShieldAlert size={22} />
                            </div>
                            <div>
                                <div className="fw-bold fs-5 lh-1 text-white">EduGrievance</div>
                                <span style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>Campus Complaint Management</span>
                            </div>
                        </div>

                        <h2 className="fw-bold mb-2" style={{ fontSize: "clamp(1.45rem, 2.2vw, 1.75rem)", lineHeight: 1.2 }}>
                            Resolve Campus Issues Faster &amp; Transparently
                        </h2>
                        <p className="mb-3" style={{ color: "#cbd5e1", fontSize: "0.88rem" }}>
                            One unified portal for students, maintenance staff, and college administrators to report, assign, and track grievances in real time.
                        </p>
                    </div>

                    <div className="d-flex flex-column gap-2">
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Clock size={18} />
                            </div>
                            <div>
                                <div className="fw-semibold text-white small">Live Status Tracking</div>
                                <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                                    Monitor every step from submission to staff resolution.
                                </div>
                            </div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <UserCheck size={18} />
                            </div>
                            <div>
                                <div className="fw-semibold text-white small">Smart Role Dashboards</div>
                                <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                                    Dedicated workflows for Students, Technicians, and Admins.
                                </div>
                            </div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <CheckCircle2 size={18} />
                            </div>
                            <div>
                                <div className="fw-semibold text-white small">Verified Feedback Loop</div>
                                <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                                    Rate completed resolutions to keep campus service quality high.
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Sign In Card (adapts cleanly on mobile, tablet, and laptop) */}
                <div className="auth-card">
                    {/* Header */}
                    <div className="text-center mb-3">
                        <div className="d-inline-flex d-lg-none align-items-center justify-content-center brand-icon-box mb-2" style={{ width: "44px", height: "44px", borderRadius: "12px" }}>
                            <ShieldAlert size={22} />
                        </div>
                        <h3 className="fw-bold text-dark mb-1" style={{ fontSize: "clamp(1.3rem, 2.5vw, 1.55rem)" }}>Welcome Back</h3>
                        <p className="text-muted small mb-0">Sign in to College Complaint Management Portal</p>
                    </div>

                    {/* Quick Demo Fill Buttons */}
                    <div className="p-2 p-sm-3 mb-3 rounded-3 border bg-light">
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <span className="small fw-semibold text-secondary d-flex align-items-center gap-1">
                                <Sparkles size={14} className="text-warning flex-shrink-0" /> Demo Accounts
                            </span>
                            <span className="badge bg-secondary" style={{ fontSize: "0.65rem" }}>1-Click Fill</span>
                        </div>
                        <div className="auth-demo-grid">
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-primary auth-demo-btn d-flex align-items-center justify-content-center gap-1"
                                onClick={() => quickFill("student1@college.edu", "student123")}
                            >
                                <UserCheck size={13} /> Student
                            </button>
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-info auth-demo-btn d-flex align-items-center justify-content-center gap-1"
                                onClick={() => quickFill("staff1@college.edu", "staff123")}
                            >
                                <Wrench size={13} /> Staff
                            </button>
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-dark auth-demo-btn d-flex align-items-center justify-content-center gap-1"
                                onClick={() => quickFill("admin@college.edu", "admin123")}
                            >
                                <ShieldCheck size={13} /> Admin
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleLogin}>
                        <div className="mb-2 mb-sm-3 text-start">
                            <label htmlFor="login-email" className="form-label small fw-semibold text-secondary mb-1">College Email</label>
                            <div className="position-relative">
                                <input
                                    id="login-email"
                                    type="email"
                                    autoComplete="email"
                                    className="form-control-custom ps-5"
                                    placeholder="name@college.edu"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                                <Mail size={18} className="position-absolute text-muted" style={{ left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                            </div>
                        </div>

                        <div className="mb-3 text-start">
                            <label htmlFor="login-password" className="form-label small fw-semibold text-secondary mb-1">Password</label>
                            <div className="position-relative">
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    className="form-control-custom ps-5 pe-5"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <Lock size={18} className="position-absolute text-muted" style={{ left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                                <button
                                    type="button"
                                    className="auth-password-toggle"
                                    onClick={() => setShowPassword(prev => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary-custom auth-submit-btn w-100 justify-content-center mb-3"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="spinner-border spinner-border-sm" role="status"></span>
                            ) : (
                                <>
                                    <LogIn size={18} /> Sign In
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center small text-muted mb-0">
                        Don't have an account?{" "}
                        <Link to="/register" className="fw-semibold text-primary text-decoration-none d-inline-block">
                            Register Student Account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;