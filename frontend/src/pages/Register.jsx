import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert, User, Mail, Lock, Phone, UserPlus, ArrowLeft, Shield, Clock, CheckCircle2 } from "lucide-react";
import { Toast } from "../components/Toast";
import { API_BASE_URL } from "../config/api";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [toast, setToast] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const showToast = (type, message) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4000);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    phone,
                    role: "student"
                })
            });

            const data = await response.json();

            if (data.success) {
                showToast("success", "Registration successful! You can now login.");
                setTimeout(() => navigate("/"), 1500);
            } else {
                showToast("error", data.message || "Registration failed");
            }
        } catch (error) {
            console.error(error);
            showToast("error", "Server connection failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <Toast toast={toast} onClose={() => setToast(null)} />

            <div className="auth-shell animate-fade-in">
                <aside className="auth-showcase">
                    <div>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="brand-icon-box" style={{ width: "42px", height: "42px", borderRadius: "12px" }}>
                                <ShieldAlert size={22} />
                            </div>
                            <div>
                                <div className="fw-bold fs-5 lh-1 text-white">EduGrievance</div>
                                <span style={{ fontSize: "0.75rem", color: "#cbd5e1" }}>Student Grievance Portal</span>
                            </div>
                        </div>

                        <h2 className="fw-bold mb-2" style={{ fontSize: "clamp(1.45rem, 2.2vw, 1.75rem)", lineHeight: 1.2 }}>
                            Create Your Student Portal Account
                        </h2>
                        <p className="mb-3" style={{ color: "#cbd5e1", fontSize: "0.88rem" }}>
                            Register once to log hostel, IT, lab, or campus facility issues and follow updates directly from your dashboard.
                        </p>
                    </div>

                    <div className="d-flex flex-column gap-2">
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Shield size={18} />
                            </div>
                            <div>
                                <div className="fw-semibold text-white small">Verified Student Access</div>
                                <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                                    Securely submit grievances with priority levels.
                                </div>
                            </div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <Clock size={18} />
                            </div>
                            <div>
                                <div className="fw-semibold text-white small">Real-Time Progress</div>
                                <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                                    View assigned staff details and timeline updates.
                                </div>
                            </div>
                        </div>
                        <div className="auth-feature-item">
                            <div className="auth-feature-icon">
                                <CheckCircle2 size={18} />
                            </div>
                            <div>
                                <div className="fw-semibold text-white small">Resolution Feedback</div>
                                <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                                    Rate resolved tasks to help improve campus services.
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                <div className="auth-card">
                    {/* Header */}
                    <div className="text-center mb-3">
                        <div className="d-inline-flex d-lg-none align-items-center justify-content-center brand-icon-box mb-2" style={{ width: "44px", height: "44px", borderRadius: "12px" }}>
                            <ShieldAlert size={22} />
                        </div>
                        <h3 className="fw-bold text-dark mb-1" style={{ fontSize: "clamp(1.3rem, 2.5vw, 1.55rem)" }}>Student Registration</h3>
                        <p className="text-muted small mb-0">Create your account to submit and track college complaints</p>
                    </div>

                    <form onSubmit={handleRegister}>
                        {/* Full Name */}
                        <div className="mb-2 text-start">
                            <label className="form-label small fw-semibold text-secondary mb-1">Full Name</label>
                            <div className="position-relative">
                                <input
                                    type="text"
                                    className="form-control-custom ps-5"
                                    placeholder="Alex Johnson"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                                <User size={18} className="position-absolute text-muted" style={{ left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="mb-2 text-start">
                            <label className="form-label small fw-semibold text-secondary mb-1">College Email</label>
                            <div className="position-relative">
                                <input
                                    type="email"
                                    className="form-control-custom ps-5"
                                    placeholder="student@college.edu"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                                <Mail size={18} className="position-absolute text-muted" style={{ left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="mb-2 text-start">
                            <label className="form-label small fw-semibold text-secondary mb-1">Phone Number (Optional)</label>
                            <div className="position-relative">
                                <input
                                    type="tel"
                                    className="form-control-custom ps-5"
                                    placeholder="+1 555-0199"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                                <Phone size={18} className="position-absolute text-muted" style={{ left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="mb-3 text-start">
                            <label className="form-label small fw-semibold text-secondary mb-1">Password</label>
                            <div className="position-relative">
                                <input
                                    type="password"
                                    className="form-control-custom ps-5"
                                    placeholder="Create password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <Lock size={18} className="position-absolute text-muted" style={{ left: "14px", top: "50%", transform: "translateY(-50%)" }} />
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
                                    <UserPlus size={18} /> Register Account
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center small text-muted mb-0">
                        Already registered?{" "}
                        <Link to="/" className="fw-semibold text-primary text-decoration-none d-inline-flex align-items-center gap-1">
                            <ArrowLeft size={14} /> Back to Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;