import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldAlert, LogOut, User as UserIcon, LayoutDashboard, FileText, PlusCircle, Users, CheckSquare, Menu, X } from "lucide-react";

function Navbar({ activeTab, onDashboardClick, isSidebarOpen }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const getDashboardPath = () => {
        if (user.role === "admin") return "/admin/dashboard";
        if (user.role === "staff") return "/staff/dashboard";
        return "/student/dashboard";
    };

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="custom-navbar">
            <div className="container-fluid d-flex align-items-center justify-content-between px-2 px-sm-3 px-md-4 gap-2">
                {/* Brand */}
                <Link to={getDashboardPath()} className="navbar-brand-custom min-w-0" onClick={closeMenu}>
                    <div className="brand-icon-box flex-shrink-0">
                        <ShieldAlert size={20} />
                    </div>
                    <div className="min-w-0">
                        <div className="lh-1 text-truncate">EduGrievance</div>
                        <span className="d-none d-sm-inline-block" style={{ fontSize: "0.7rem", color: "#94a3b8", fontWeight: 400 }}>
                            Campus Complaint Portal
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation links depending on role */}
                <div className="d-none d-md-flex align-items-center gap-2">
                    {onDashboardClick ? (
                        <button
                            type="button"
                            onClick={onDashboardClick}
                            className={`btn btn-sm ${isSidebarOpen ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                            aria-expanded={isSidebarOpen}
                        >
                            <LayoutDashboard size={16} />
                            Dashboard
                        </button>
                    ) : (
                        <Link
                            to={getDashboardPath()}
                            className={`btn btn-sm ${activeTab === 'dashboard' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                        >
                            <LayoutDashboard size={16} />
                            Dashboard
                        </Link>
                    )}

                    {user.role === "student" && (
                        <>
                            <Link
                                to="/student/complaints"
                                className={`btn btn-sm ${activeTab === 'my-complaints' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                            >
                                <FileText size={16} />
                                My Complaints
                            </Link>
                            <Link
                                to="/student/complaint"
                                className="btn btn-sm btn-primary-custom"
                            >
                                <PlusCircle size={16} />
                                New Complaint
                            </Link>
                        </>
                    )}

                    {user.role === "staff" && (
                        <Link
                            to="/staff/dashboard"
                            className={`btn btn-sm ${activeTab === 'staff-assigned' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                        >
                            <CheckSquare size={16} />
                            Assigned Tasks
                        </Link>
                    )}

                    {user.role === "admin" && (
                        <Link
                            to="/admin/dashboard"
                            className={`btn btn-sm ${activeTab === 'admin-dashboard' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                        >
                            <Users size={16} />
                            Control Panel
                        </Link>
                    )}
                </div>

                {/* User Menu, Logout & Mobile Toggle */}
                <div className="d-flex align-items-center gap-2 gap-sm-3 flex-shrink-0">
                    {user.name && (
                        <div className="user-badge d-none d-sm-flex">
                            <UserIcon size={16} className="text-info" />
                            <span className="text-truncate" style={{ maxWidth: "130px" }}>{user.name}</span>
                            <span className="role-pill">{user.role}</span>
                        </div>
                    )}

                    <button
                        onClick={handleLogout}
                        className="btn btn-sm btn-outline-danger d-none d-md-flex align-items-center gap-2 rounded-pill px-3"
                        title="Logout"
                    >
                        <LogOut size={16} />
                        <span>Logout</span>
                    </button>

                    <button
                        type="button"
                        className="navbar-mobile-toggle d-md-none"
                        onClick={() => setMenuOpen(prev => !prev)}
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {/* Mobile Collapsible Navigation Drawer */}
            {menuOpen && (
                <div className="navbar-mobile-menu d-md-none px-2 pb-2">
                    {user.name && (
                        <div className="user-badge justify-content-between mb-3 w-100">
                            <div className="d-flex align-items-center gap-2 min-w-0">
                                <UserIcon size={16} className="text-info flex-shrink-0" />
                                <span className="text-truncate">{user.name}</span>
                            </div>
                            <span className="role-pill flex-shrink-0">{user.role}</span>
                        </div>
                    )}

                    <div className="d-grid gap-2">
                        {onDashboardClick ? (
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    onDashboardClick();
                                }}
                                className={`btn btn-sm justify-content-start ${isSidebarOpen ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                            >
                                <LayoutDashboard size={16} />
                                Dashboard
                            </button>
                        ) : (
                            <Link
                                to={getDashboardPath()}
                                onClick={closeMenu}
                                className={`btn btn-sm justify-content-start ${activeTab === 'dashboard' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                            >
                                <LayoutDashboard size={16} />
                                Dashboard
                            </Link>
                        )}

                        {user.role === "student" && (
                            <>
                                <Link
                                    to="/student/complaints"
                                    onClick={closeMenu}
                                    className={`btn btn-sm justify-content-start ${activeTab === 'my-complaints' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                                >
                                    <FileText size={16} />
                                    My Complaints
                                </Link>
                                <Link
                                    to="/student/complaint"
                                    onClick={closeMenu}
                                    className="btn btn-sm btn-primary-custom justify-content-start"
                                >
                                    <PlusCircle size={16} />
                                    New Complaint
                                </Link>
                            </>
                        )}

                        {user.role === "staff" && (
                            <Link
                                to="/staff/dashboard"
                                onClick={closeMenu}
                                className={`btn btn-sm justify-content-start ${activeTab === 'staff-assigned' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                            >
                                <CheckSquare size={16} />
                                Assigned Tasks
                            </Link>
                        )}

                        {user.role === "admin" && (
                            <Link
                                to="/admin/dashboard"
                                onClick={closeMenu}
                                className={`btn btn-sm justify-content-start ${activeTab === 'admin-dashboard' ? 'btn-primary-custom' : 'btn-outline-custom text-white border-secondary'}`}
                            >
                                <Users size={16} />
                                Control Panel
                            </Link>
                        )}

                        <button
                            onClick={() => {
                                closeMenu();
                                handleLogout();
                            }}
                            className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center gap-2 rounded-3 mt-1 py-2"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Navbar;
