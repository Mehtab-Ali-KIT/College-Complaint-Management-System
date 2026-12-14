import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import { Toast } from "../components/Toast";
import { API_BASE_URL } from "../config/api";
import {
    FileText,
    Clock,
    UserCheck,
    AlertCircle,
    CheckCircle2,
    Users,
    Layers,
    Search,
    RefreshCw,
    Eye,
    Shield,
    Mail,
    Phone,
    UserPlus,
    FolderPlus,
    X,
    Pencil,
    Trash2,
    LayoutDashboard,
    LogOut,
    TrendingUp,
    Sparkles,
    AlertTriangle,
    ChevronRight
} from "lucide-react";

function AdminDashboard() {
    const navigate = useNavigate();

    // Data States
    const [complaints, setComplaints] = useState([]);
    const [staffList, setStaffList] = useState([]);
    const [categoriesList, setCategoriesList] = useState([]);

    // UI States
    const [activeSection, setActiveSection] = useState("complaints"); // "complaints" | "staff" | "categories"
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [toast, setToast] = useState(null);

    // Modal States
    const [showStaffModal, setShowStaffModal] = useState(false);
    const [showEditStaffModal, setShowEditStaffModal] = useState(false);
    const [showDeleteStaffModal, setShowDeleteStaffModal] = useState(false);
    const [showCatModal, setShowCatModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [selectedStaffId, setSelectedStaffId] = useState("");
    const [assignRemarks, setAssignRemarks] = useState("");

    // Form inputs for new Staff
    const [newStaffName, setNewStaffName] = useState("");
    const [newStaffEmail, setNewStaffEmail] = useState("");
    const [newStaffPhone, setNewStaffPhone] = useState("");
    const [newStaffPass, setNewStaffPass] = useState("");

    // Form inputs for editing / deleting Staff
    const [editingStaff, setEditingStaff] = useState(null);
    const [editStaffName, setEditStaffName] = useState("");
    const [editStaffEmail, setEditStaffEmail] = useState("");
    const [editStaffPhone, setEditStaffPhone] = useState("");
    const [editStaffPass, setEditStaffPass] = useState("");
    const [savingStaff, setSavingStaff] = useState(false);

    const [deletingStaff, setDeletingStaff] = useState(null);
    const [deletingInProgress, setDeletingInProgress] = useState(false);

    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

    // Form inputs for new Category
    const [newCatName, setNewCatName] = useState("");
    const [newCatDesc, setNewCatDesc] = useState("");

    const showToast = (type, message) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4000);
    };

    const fetchAllData = () => {
        setLoading(true);
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!token || user.role !== "admin") {
            navigate("/");
            return;
        }

        Promise.all([
            fetch(`${API_BASE_URL}/api/complaints`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(async (r) => ({ status: r.status, data: await r.json() })),
            fetch(`${API_BASE_URL}/api/staff`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(async (r) => ({ status: r.status, data: await r.json() })),
            fetch(`${API_BASE_URL}/api/categories`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(async (r) => ({ status: r.status, data: await r.json() }))
        ])
            .then(([compRes, staffRes, catRes]) => {
                if (compRes.status === 401 || staffRes.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/");
                    return;
                }

                const compData = compRes.data;
                const staffData = staffRes.data;
                const catData = catRes.data;

                if (compData.success) setComplaints(compData.complaints || []);
                if (staffData.success) setStaffList(staffData.staff || []);
                if (catData.success) setCategoriesList(catData.categories || []);

                const firstError = [compData, staffData, catData].find((d) => !d.success);
                if (firstError) {
                    showToast("error", firstError.message || "Failed to load dashboard data.");
                }
                setLoading(false);
            })
            .catch(err => {
                console.error("Admin dashboard fetch error:", err);
                showToast("error", "Failed to load dashboard data.");
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape") setSidebarOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    // Filter complaints
    const filteredComplaints = complaints.filter(c => {
        const matchesStatus = statusFilter === "All" || c.status === statusFilter;
        const matchesQuery =
            c.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.complaintId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.category?.name?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesQuery;
    });

    // Counts
    const totalComplaints = complaints.length;
    const pendingCount = complaints.filter(c => c.status === "Pending").length;
    const assignedCount = complaints.filter(c => c.status === "Assigned").length;
    const inProgressCount = complaints.filter(c => c.status === "In Progress").length;
    const resolvedCount = complaints.filter(c => c.status === "Resolved" || c.status === "Closed").length;
    const resolutionRate = totalComplaints > 0 ? Math.round((resolvedCount / totalComplaints) * 100) : 0;

    const getInitials = (name = "") => {
        const parts = name.trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return "ST";
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[1][0]).toUpperCase();
    };

    const handleStatClick = (status) => {
        setActiveSection("complaints");
        setStatusFilter(status);
    };

    const handleSidebarNavigate = (section) => {
        setActiveSection(section);
        setSidebarOpen(false);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    // Handle Create Staff
    const handleCreateStaff = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/api/staff`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: newStaffName,
                    email: newStaffEmail,
                    phone: newStaffPhone,
                    password: newStaffPass
                })
            });
            const data = await res.json();
            if (data.success) {
                showToast("success", "Staff member created successfully!");
                setShowStaffModal(false);
                setNewStaffName("");
                setNewStaffEmail("");
                setNewStaffPhone("");
                setNewStaffPass("");
                fetchAllData();
            } else {
                showToast("error", data.message || "Failed to create staff.");
            }
        } catch (err) {
            showToast("error", "Server connection error");
        }
    };

    // Open Edit Staff Modal
    const openEditStaffModal = (staff) => {
        setEditingStaff(staff);
        setEditStaffName(staff.name || "");
        setEditStaffEmail(staff.email || "");
        setEditStaffPhone(staff.phone || "");
        setEditStaffPass("");
        setShowEditStaffModal(true);
    };

    // Handle Update Staff
    const handleUpdateStaff = async (e) => {
        e.preventDefault();
        if (!editingStaff) return;
        setSavingStaff(true);
        const token = localStorage.getItem("token");
        try {
            const payload = {
                name: editStaffName,
                email: editStaffEmail,
                phone: editStaffPhone
            };
            if (editStaffPass.trim()) {
                payload.password = editStaffPass.trim();
            }
            const res = await fetch(`${API_BASE_URL}/api/staff/${editingStaff._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                showToast("success", "Staff member updated successfully!");
                setShowEditStaffModal(false);
                setEditingStaff(null);
                fetchAllData();
            } else {
                showToast("error", data.message || "Failed to update staff member.");
            }
        } catch (err) {
            showToast("error", "Server connection error");
        } finally {
            setSavingStaff(false);
        }
    };

    // Open Delete Staff Confirmation Modal
    const openDeleteStaffModal = (staff) => {
        setDeletingStaff(staff);
        setShowDeleteStaffModal(true);
    };

    // Handle Delete Staff
    const handleDeleteStaff = async () => {
        if (!deletingStaff) return;
        setDeletingInProgress(true);
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/api/staff/${deletingStaff._id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = await res.json();
            if (data.success) {
                showToast("success", "Staff member deleted successfully!");
                setShowDeleteStaffModal(false);
                setDeletingStaff(null);
                fetchAllData();
            } else {
                showToast("error", data.message || "Failed to delete staff member.");
            }
        } catch (err) {
            showToast("error", "Server connection error");
        } finally {
            setDeletingInProgress(false);
        }
    };

    // Handle Create Category
    const handleCreateCategory = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/api/categories`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: newCatName,
                    description: newCatDesc
                })
            });
            const data = await res.json();
            if (data.success) {
                showToast("success", "Category created successfully!");
                setShowCatModal(false);
                setNewCatName("");
                setNewCatDesc("");
                fetchAllData();
            } else {
                showToast("error", data.message || "Failed to create category.");
            }
        } catch (err) {
            showToast("error", "Server connection error");
        }
    };

    // Handle Quick Assign Staff
    const handleAssignStaff = async (e) => {
        e.preventDefault();
        if (!selectedStaffId || !selectedComplaint) return;
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/api/assignments`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    complaintId: selectedComplaint._id,
                    staffId: selectedStaffId,
                    remarks: assignRemarks
                })
            });
            const data = await res.json();
            if (data.success) {
                showToast("success", "Complaint assigned successfully!");
                setShowAssignModal(false);
                setSelectedComplaint(null);
                setSelectedStaffId("");
                setAssignRemarks("");
                fetchAllData();
            } else {
                showToast("error", data.message || "Failed to assign complaint.");
            }
        } catch (err) {
            showToast("error", "Server connection error");
        }
    };

    return (
        <div className="min-vh-100 pb-5" style={{ backgroundColor: "#f1f5f9" }}>
            <Navbar
                activeTab="admin-dashboard"
                onDashboardClick={() => setSidebarOpen((prev) => !prev)}
                isSidebarOpen={sidebarOpen}
            />
            <Toast toast={toast} onClose={() => setToast(null)} />

            {/* Slide-out Admin Sidebar Drawer (opens on clicking Dashboard) */}
            {sidebarOpen && (
                <div
                    className="admin-sidebar-backdrop"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}
            <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`} aria-label="Admin Dashboard Sidebar">
                <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom border-white border-opacity-10">
                    <div className="d-flex align-items-center gap-2">
                        <div className="brand-icon-box" style={{ width: "36px", height: "36px", borderRadius: "10px" }}>
                            <Shield size={18} />
                        </div>
                        <div>
                            <div className="fw-bold text-white lh-1">Admin Panel</div>
                            <span style={{ fontSize: "0.7rem", color: "#94a3b8" }}>Control Center</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-light border-opacity-25 rounded-3 p-1"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Admin Profile Card */}
                <div className="p-3 rounded-3 mb-4" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
                    <div className="d-flex align-items-center gap-2">
                        <div className="admin-avatar-circle" style={{ width: "38px", height: "38px", fontSize: "0.82rem" }}>
                            {getInitials(currentUser.name || "Admin")}
                        </div>
                        <div className="min-w-0">
                            <div className="fw-semibold text-white small text-truncate">{currentUser.name || "Administrator"}</div>
                            <div style={{ fontSize: "0.72rem", color: "#94a3b8" }} className="text-truncate">{currentUser.email || "admin@college.edu"}</div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="text-uppercase fw-semibold mb-2 px-2" style={{ fontSize: "0.68rem", letterSpacing: "0.08em", color: "#94a3b8" }}>
                    Navigation
                </div>
                <div className="d-flex flex-column gap-1 mb-4">
                    <button
                        type="button"
                        className={`admin-sidebar-nav-btn ${activeSection === "complaints" ? "active" : ""}`}
                        onClick={() => handleSidebarNavigate("complaints")}
                    >
                        <span className="d-flex align-items-center gap-2">
                            <FileText size={16} /> All Complaints
                        </span>
                        <span className="badge rounded-pill bg-white bg-opacity-10 text-white">{totalComplaints}</span>
                    </button>
                    <button
                        type="button"
                        className={`admin-sidebar-nav-btn ${activeSection === "staff" ? "active" : ""}`}
                        onClick={() => handleSidebarNavigate("staff")}
                    >
                        <span className="d-flex align-items-center gap-2">
                            <Users size={16} /> Staff Members
                        </span>
                        <span className="badge rounded-pill bg-white bg-opacity-10 text-white">{staffList.length}</span>
                    </button>
                    <button
                        type="button"
                        className={`admin-sidebar-nav-btn ${activeSection === "categories" ? "active" : ""}`}
                        onClick={() => handleSidebarNavigate("categories")}
                    >
                        <span className="d-flex align-items-center gap-2">
                            <Layers size={16} /> Categories
                        </span>
                        <span className="badge rounded-pill bg-white bg-opacity-10 text-white">{categoriesList.length}</span>
                    </button>
                </div>

                {/* Quick Actions */}
                <div className="text-uppercase fw-semibold mb-2 px-2" style={{ fontSize: "0.68rem", letterSpacing: "0.08em", color: "#94a3b8" }}>
                    Quick Actions
                </div>
                <div className="d-flex flex-column gap-1 mb-auto">
                    <button
                        type="button"
                        className="admin-sidebar-nav-btn"
                        onClick={() => {
                            setSidebarOpen(false);
                            setShowStaffModal(true);
                        }}
                    >
                        <span className="d-flex align-items-center gap-2">
                            <UserPlus size={16} className="text-info" /> Add Staff Member
                        </span>
                        <ChevronRight size={14} className="opacity-50" />
                    </button>
                    <button
                        type="button"
                        className="admin-sidebar-nav-btn"
                        onClick={() => {
                            setSidebarOpen(false);
                            setShowCatModal(true);
                        }}
                    >
                        <span className="d-flex align-items-center gap-2">
                            <FolderPlus size={16} className="text-warning" /> Add Category
                        </span>
                        <ChevronRight size={14} className="opacity-50" />
                    </button>
                    <button
                        type="button"
                        className="admin-sidebar-nav-btn"
                        onClick={() => {
                            fetchAllData();
                            setSidebarOpen(false);
                        }}
                    >
                        <span className="d-flex align-items-center gap-2">
                            <RefreshCw size={16} className={loading ? "spin text-success" : "text-success"} /> Refresh Data
                        </span>
                    </button>
                </div>

                {/* Resolution Rate Widget & Logout */}
                <div className="mt-3 pt-3 border-top border-white border-opacity-10">
                    <div className="p-3 rounded-3 mb-3" style={{ background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="small fw-semibold text-white d-flex align-items-center gap-1">
                                <TrendingUp size={14} className="text-success" /> Resolution Rate
                            </span>
                            <span className="fw-bold text-success small">{resolutionRate}%</span>
                        </div>
                        <div className="progress" style={{ height: "6px", backgroundColor: "rgba(255,255,255,0.12)" }}>
                            <div
                                className="progress-bar bg-success"
                                role="progressbar"
                                style={{ width: `${resolutionRate}%` }}
                            ></div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="btn btn-sm btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 rounded-3 py-2"
                    >
                        <LogOut size={15} /> Logout
                    </button>
                </div>
            </aside>

            <div className="container-fluid px-3 px-sm-4 mt-3 mt-sm-4 max-w-7xl mx-auto" style={{ maxWidth: "1280px" }}>
                {/* Admin Header Banner */}
                <div className="admin-hero-banner p-3 p-sm-4 p-md-5 rounded-4 text-white mb-4 position-relative overflow-hidden">
                    <div className="admin-hero-orb" style={{ width: "220px", height: "220px", top: "-80px", right: "-40px", background: "rgba(99, 102, 241, 0.25)" }} />
                    <div className="row align-items-center position-relative" style={{ zIndex: 1 }}>
                        <div className="col-lg-7">
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                                <span className="badge bg-primary bg-opacity-75 text-white fw-semibold px-3 py-2 rounded-pill shadow-sm d-inline-flex align-items-center gap-1">
                                    <Shield size={14} /> Admin Control Center
                                </span>
                                <span className="badge bg-white bg-opacity-10 text-white fw-medium px-3 py-2 rounded-pill border border-white border-opacity-10 d-inline-flex align-items-center gap-1">
                                    <Sparkles size={13} className="text-warning" /> {resolutionRate}% Resolution Rate
                                </span>
                            </div>
                            <h2 className="fs-2 fw-bold mb-2">College Complaint Management</h2>
                            <p className="mb-0 text-white-50" style={{ maxWidth: "580px" }}>
                                Oversee campus grievances, manage your staff directory, and monitor institutional resolution metrics in real time.
                            </p>
                        </div>
                        <div className="col-lg-5 text-lg-end mt-3 mt-lg-0 d-flex flex-wrap gap-2 justify-content-lg-end">
                            <button
                                type="button"
                                className="btn btn-outline-light btn-md fw-semibold shadow-sm rounded-3 px-3 d-flex align-items-center justify-content-center gap-2 flex-fill flex-sm-grow-0"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <LayoutDashboard size={16} /> Dashboard Menu
                            </button>
                            <button
                                type="button"
                                className="btn btn-light btn-md fw-bold text-dark shadow-sm rounded-3 px-3 d-flex align-items-center justify-content-center gap-2 flex-fill flex-sm-grow-0"
                                onClick={() => setShowStaffModal(true)}
                            >
                                <UserPlus size={16} /> Add Staff
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary-custom btn-md fw-bold shadow-sm rounded-3 px-3 d-flex align-items-center justify-content-center gap-2 flex-fill flex-sm-grow-0"
                                onClick={() => setShowCatModal(true)}
                            >
                                <FolderPlus size={16} /> Add Category
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="row g-2 g-sm-3 mb-4">
                    <div className="col-6 col-sm-4 col-lg">
                        <div
                            className="stat-card admin-stat-interactive h-100"
                            style={{ "--card-accent": "#4f46e5" }}
                            onClick={() => handleStatClick("All")}
                        >
                            <div className="d-flex justify-content-between align-items-center gap-2">
                                <div className="min-w-0">
                                    <p className="text-muted small fw-semibold text-uppercase mb-1">Total Logs</p>
                                    <h3 className="fw-bold text-dark mb-0">{totalComplaints}</h3>
                                </div>
                                <div className="stat-icon bg-primary-light text-primary">
                                    <FileText size={20} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-6 col-sm-4 col-lg">
                        <div
                            className="stat-card admin-stat-interactive h-100"
                            style={{ "--card-accent": "#f59e0b" }}
                            onClick={() => handleStatClick("Pending")}
                        >
                            <div className="d-flex justify-content-between align-items-center gap-2">
                                <div className="min-w-0">
                                    <p className="text-muted small fw-semibold text-uppercase mb-1">Pending</p>
                                    <h3 className="fw-bold text-warning mb-0">{pendingCount}</h3>
                                </div>
                                <div className="stat-icon" style={{ backgroundColor: "#fef3c7", color: "#d97706" }}>
                                    <Clock size={20} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-6 col-sm-4 col-lg">
                        <div
                            className="stat-card admin-stat-interactive h-100"
                            style={{ "--card-accent": "#0284c7" }}
                            onClick={() => handleStatClick("Assigned")}
                        >
                            <div className="d-flex justify-content-between align-items-center gap-2">
                                <div className="min-w-0">
                                    <p className="text-muted small fw-semibold text-uppercase mb-1">Assigned</p>
                                    <h3 className="fw-bold text-info mb-0">{assignedCount}</h3>
                                </div>
                                <div className="stat-icon" style={{ backgroundColor: "#e0f2fe", color: "#0369a1" }}>
                                    <UserCheck size={20} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-6 col-sm-6 col-lg">
                        <div
                            className="stat-card admin-stat-interactive h-100"
                            style={{ "--card-accent": "#6366f1" }}
                            onClick={() => handleStatClick("In Progress")}
                        >
                            <div className="d-flex justify-content-between align-items-center gap-2">
                                <div className="min-w-0">
                                    <p className="text-muted small fw-semibold text-uppercase mb-1">In Progress</p>
                                    <h3 className="fw-bold mb-0" style={{ color: "#4f46e5" }}>{inProgressCount}</h3>
                                </div>
                                <div className="stat-icon" style={{ backgroundColor: "#e0e7ff", color: "#4f46e5" }}>
                                    <AlertCircle size={20} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-lg">
                        <div
                            className="stat-card admin-stat-interactive h-100"
                            style={{ "--card-accent": "#10b981" }}
                            onClick={() => handleStatClick("Resolved")}
                        >
                            <div className="d-flex justify-content-between align-items-center gap-2">
                                <div className="min-w-0">
                                    <p className="text-muted small fw-semibold text-uppercase mb-1">Resolved</p>
                                    <h3 className="fw-bold text-success mb-0">{resolvedCount}</h3>
                                </div>
                                <div className="stat-icon" style={{ backgroundColor: "#d1fae5", color: "#059669" }}>
                                    <CheckCircle2 size={20} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs Header */}
                <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-2 mb-3 border-bottom pb-3">
                    <div className="filter-scroll-row">
                        <button
                            className={`btn btn-sm ${activeSection === 'complaints' ? 'btn-primary-custom' : 'btn-outline-custom'}`}
                            onClick={() => setActiveSection("complaints")}
                        >
                            <FileText size={16} /> All Complaints ({totalComplaints})
                        </button>
                        <button
                            className={`btn btn-sm ${activeSection === 'staff' ? 'btn-primary-custom' : 'btn-outline-custom'}`}
                            onClick={() => setActiveSection("staff")}
                        >
                            <Users size={16} /> Staff Members ({staffList.length})
                        </button>
                        <button
                            className={`btn btn-sm ${activeSection === 'categories' ? 'btn-primary-custom' : 'btn-outline-custom'}`}
                            onClick={() => setActiveSection("categories")}
                        >
                            <Layers size={16} /> Categories ({categoriesList.length})
                        </button>
                    </div>

                    <button
                        className="btn btn-sm btn-outline-custom d-flex align-items-center justify-content-center gap-2 align-self-start align-self-md-auto"
                        onClick={fetchAllData}
                        title="Refresh Data"
                    >
                        <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
                    </button>
                </div>

                {/* Section 1: All Complaints */}
                {activeSection === "complaints" && (
                    <>
                        {/* Search and Filters */}
                        <div className="custom-card p-3 mb-4">
                            <div className="row g-3 align-items-center">
                                <div className="col-md-5">
                                    <div className="position-relative">
                                        <input
                                            type="text"
                                            className="form-control-custom ps-5"
                                            placeholder="Search ID, title, student, or category..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                        <Search size={18} className="position-absolute text-muted" style={{ left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                                    </div>
                                </div>
                                <div className="col-md-7">
                                    <div className="filter-scroll-row justify-content-md-end">
                                        {["All", "Pending", "Assigned", "In Progress", "Resolved", "Closed"].map(status => (
                                            <button
                                                key={status}
                                                onClick={() => setStatusFilter(status)}
                                                className={`btn btn-sm ${statusFilter === status ? 'btn-primary-custom' : 'btn-outline-custom'}`}
                                                style={{ padding: "0.35rem 0.75rem", fontSize: "0.8rem" }}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Complaints Data Table */}
                        <div className="custom-card p-3 p-sm-4">
                            {loading ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border text-primary" role="status"></div>
                                    <p className="text-muted small mt-2">Loading campus complaints...</p>
                                </div>
                            ) : filteredComplaints.length === 0 ? (
                                <div className="text-center py-5 px-3 bg-light rounded-3 border">
                                    <FileText size={44} className="text-muted mb-2" />
                                    <h5>No complaints found</h5>
                                    <p className="text-muted small mb-0">Try changing your search term or filter parameters.</p>
                                </div>
                            ) : (
                                <>
                                    {/* Mobile Card List */}
                                    <div className="d-md-none d-flex flex-column gap-3">
                                        {filteredComplaints.map(complaint => (
                                            <div key={complaint._id} className="mobile-complaint-card">
                                                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                                    <span className="fw-bold text-primary small">{complaint.complaintId}</span>
                                                    <StatusBadge status={complaint.status} />
                                                </div>
                                                <div className="fw-semibold text-dark mb-1">{complaint.subject}</div>
                                                <div className="text-muted small mb-2">
                                                    By {complaint.student?.name || "Anonymous"} • {new Date(complaint.createdAt).toLocaleDateString()}
                                                </div>
                                                <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                                                    <span className="badge bg-light text-dark border">
                                                        {complaint.category?.name || "General"}
                                                    </span>
                                                    <PriorityBadge priority={complaint.priority} />
                                                </div>
                                                <div className="d-flex gap-2 pt-2 border-top">
                                                    <Link
                                                        to={`/admin/complaint/${complaint._id}`}
                                                        className="btn btn-sm btn-outline-custom flex-fill justify-content-center"
                                                    >
                                                        <Eye size={15} /> View
                                                    </Link>
                                                    <button
                                                        className="btn btn-sm btn-primary-custom flex-fill justify-content-center"
                                                        onClick={() => {
                                                            setSelectedComplaint(complaint);
                                                            setShowAssignModal(true);
                                                        }}
                                                    >
                                                        <UserCheck size={14} /> Assign
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Desktop Table */}
                                    <div className="d-none d-md-block table-responsive">
                                        <table className="table-custom">
                                            <thead>
                                                <tr>
                                                    <th>Complaint ID</th>
                                                    <th>Student</th>
                                                    <th>Category</th>
                                                    <th>Subject</th>
                                                    <th>Priority</th>
                                                    <th>Status</th>
                                                    <th>Submitted</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredComplaints.map(complaint => (
                                                    <tr key={complaint._id}>
                                                        <td>
                                                            <span className="fw-bold text-dark">{complaint.complaintId}</span>
                                                        </td>
                                                        <td>
                                                            <div className="fw-semibold text-dark">{complaint.student?.name || "Anonymous"}</div>
                                                            <div className="text-muted small">{complaint.student?.email || "N/A"}</div>
                                                        </td>
                                                        <td>
                                                            <span className="badge bg-light text-dark border px-2 py-1">
                                                                {complaint.category?.name || "General"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div className="fw-semibold text-dark text-truncate" style={{ maxWidth: "240px" }}>
                                                                {complaint.subject}
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <PriorityBadge priority={complaint.priority} />
                                                        </td>
                                                        <td>
                                                            <StatusBadge status={complaint.status} />
                                                        </td>
                                                        <td className="text-muted small">
                                                            {new Date(complaint.createdAt).toLocaleDateString()}
                                                        </td>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <Link
                                                                    to={`/admin/complaint/${complaint._id}`}
                                                                    className="btn btn-sm btn-outline-custom p-2"
                                                                    title="View Details"
                                                                >
                                                                    <Eye size={15} />
                                                                </Link>
                                                                <button
                                                                    className="btn btn-sm btn-primary-custom px-2 py-1"
                                                                    style={{ fontSize: "0.78rem" }}
                                                                    onClick={() => {
                                                                        setSelectedComplaint(complaint);
                                                                        setShowAssignModal(true);
                                                                    }}
                                                                >
                                                                    <UserCheck size={14} /> Assign
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                )}

                {/* Section 2: Staff Members */}
                {activeSection === "staff" && (
                    <div className="custom-card p-3 p-sm-4">
                        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4 pb-3 border-bottom">
                            <div>
                                <h4 className="fw-bold text-dark mb-1">College Staff Directory</h4>
                                <p className="text-muted small mb-0">Authorized maintenance supervisors and administrative officers</p>
                            </div>
                            <button
                                className="btn btn-primary-custom align-self-start align-self-sm-auto"
                                onClick={() => setShowStaffModal(true)}
                            >
                                <UserPlus size={16} /> Add New Staff Member
                            </button>
                        </div>

                        {staffList.length === 0 ? (
                            <div className="text-center py-5 px-3 bg-light rounded-3 border">
                                <Users size={44} className="text-muted mb-2" />
                                <h5>No staff members registered</h5>
                                <p className="text-muted small mb-3">Add staff accounts so complaints can be delegated.</p>
                                <button className="btn btn-sm btn-primary-custom" onClick={() => setShowStaffModal(true)}>
                                    <UserPlus size={16} /> Create First Staff
                                </button>
                            </div>
                        ) : (
                            <div className="row g-3">
                                {staffList.map(staff => (
                                    <div className="col-md-6 col-lg-4" key={staff._id}>
                                        <div className="admin-staff-card p-3 p-sm-4 h-100 d-flex flex-column justify-content-between">
                                            <div>
                                                <div className="d-flex align-items-center gap-3 mb-3">
                                                    <div className="admin-avatar-circle">
                                                        {getInitials(staff.name)}
                                                    </div>
                                                    <div className="min-w-0 flex-grow-1">
                                                        <h6 className="fw-bold text-dark mb-1 text-truncate">{staff.name}</h6>
                                                        <span className="badge bg-primary-light text-primary px-2 py-1 rounded-pill" style={{ fontSize: "0.7rem" }}>
                                                            Staff Member
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="d-flex flex-column gap-2 text-muted small mb-3 p-2 rounded-3 bg-light border">
                                                    <div className="d-flex align-items-center gap-2 min-w-0">
                                                        <Mail size={14} className="text-primary flex-shrink-0" />
                                                        <span className="text-truncate">{staff.email}</span>
                                                    </div>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <Phone size={14} className="text-success flex-shrink-0" />
                                                        <span>{staff.phone || "No phone updated"}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="d-flex gap-2 pt-2 border-top">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-soft-primary flex-fill d-flex align-items-center justify-content-center gap-1 py-2"
                                                    onClick={() => openEditStaffModal(staff)}
                                                >
                                                    <Pencil size={14} /> Edit Staff
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-soft-danger flex-fill d-flex align-items-center justify-content-center gap-1 py-2"
                                                    onClick={() => openDeleteStaffModal(staff)}
                                                >
                                                    <Trash2 size={14} /> Delete Staff
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Section 3: Categories */}
                {activeSection === "categories" && (
                    <div className="custom-card p-3 p-sm-4">
                        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4 pb-3 border-bottom">
                            <div>
                                <h4 className="fw-bold text-dark mb-1">Grievance Categories</h4>
                                <p className="text-muted small mb-0">Classifications for student issues and routing</p>
                            </div>
                            <button
                                className="btn btn-primary-custom align-self-start align-self-sm-auto"
                                onClick={() => setShowCatModal(true)}
                            >
                                <FolderPlus size={16} /> Add New Category
                            </button>
                        </div>

                        {categoriesList.length === 0 ? (
                            <div className="text-center py-5 px-3 bg-light rounded-3 border">
                                <Layers size={44} className="text-muted mb-2" />
                                <h5>No categories configured</h5>
                            </div>
                        ) : (
                            <div className="row g-3">
                                {categoriesList.map(cat => (
                                    <div className="col-md-6 col-lg-4" key={cat._id}>
                                        <div className="p-3 rounded-3 border bg-white shadow-sm h-100">
                                            <div className="d-flex align-items-center gap-2 mb-2">
                                                <div className="stat-icon p-2 bg-indigo-50 text-indigo rounded-3 flex-shrink-0" style={{ width: "36px", height: "36px", backgroundColor: "#e0e7ff", color: "#4f46e5" }}>
                                                    <Layers size={18} />
                                                </div>
                                                <h6 className="fw-bold text-dark mb-0">{cat.name}</h6>
                                            </div>
                                            <p className="text-muted small mb-0">{cat.description || "No description provided."}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Modal 1: Add Staff */}
            {showStaffModal && (
                <div className="modal d-block overflow-auto py-3" style={{ backgroundColor: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg p-2 p-sm-3">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold text-dark">Register Staff Member</h5>
                                <button className="btn-close" onClick={() => setShowStaffModal(false)}></button>
                            </div>
                            <form onSubmit={handleCreateStaff}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Full Name</label>
                                        <input
                                            type="text"
                                            className="form-control-custom"
                                            placeholder="John Miller (IT Tech)"
                                            value={newStaffName}
                                            onChange={e => setNewStaffName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Email Address</label>
                                        <input
                                            type="email"
                                            className="form-control-custom"
                                            placeholder="staff@college.edu"
                                            value={newStaffEmail}
                                            onChange={e => setNewStaffEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Phone Number</label>
                                        <input
                                            type="text"
                                            className="form-control-custom"
                                            placeholder="+1 555-0144"
                                            value={newStaffPhone}
                                            onChange={e => setNewStaffPhone(e.target.value)}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Default Password</label>
                                        <input
                                            type="password"
                                            className="form-control-custom"
                                            placeholder="staff123"
                                            value={newStaffPass}
                                            onChange={e => setNewStaffPass(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0 flex-wrap gap-2">
                                    <button type="button" className="btn btn-outline-custom" onClick={() => setShowStaffModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary-custom">
                                        Create Staff Account
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal 1b: Edit Staff */}
            {showEditStaffModal && editingStaff && (
                <div className="modal d-block overflow-auto py-3" style={{ backgroundColor: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg p-2 p-sm-3">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                                    <Pencil size={18} className="text-primary" /> Edit Staff Member
                                </h5>
                                <button className="btn-close" onClick={() => setShowEditStaffModal(false)}></button>
                            </div>
                            <form onSubmit={handleUpdateStaff}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Full Name</label>
                                        <input
                                            type="text"
                                            className="form-control-custom"
                                            value={editStaffName}
                                            onChange={e => setEditStaffName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Email Address</label>
                                        <input
                                            type="email"
                                            className="form-control-custom"
                                            value={editStaffEmail}
                                            onChange={e => setEditStaffEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Phone Number</label>
                                        <input
                                            type="text"
                                            className="form-control-custom"
                                            placeholder="+1 555-0144"
                                            value={editStaffPhone}
                                            onChange={e => setEditStaffPhone(e.target.value)}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">New Password (Optional)</label>
                                        <input
                                            type="password"
                                            className="form-control-custom"
                                            placeholder="Leave blank to keep existing password"
                                            value={editStaffPass}
                                            onChange={e => setEditStaffPass(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0 flex-wrap gap-2">
                                    <button type="button" className="btn btn-outline-custom" onClick={() => setShowEditStaffModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary-custom" disabled={savingStaff}>
                                        {savingStaff ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal 1c: Delete Staff Confirmation */}
            {showDeleteStaffModal && deletingStaff && (
                <div className="modal d-block overflow-auto py-3" style={{ backgroundColor: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg p-2 p-sm-3">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold text-danger d-flex align-items-center gap-2">
                                    <AlertTriangle size={20} /> Delete Staff Member
                                </h5>
                                <button className="btn-close" onClick={() => setShowDeleteStaffModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <p className="text-secondary mb-2">
                                    Are you sure you want to delete <strong className="text-dark">{deletingStaff.name}</strong>?
                                </p>
                                <div className="p-3 rounded-3 bg-light border small text-muted">
                                    <div><strong>Email:</strong> {deletingStaff.email}</div>
                                    <div className="mt-1">Any complaints currently in <strong>Assigned</strong> status for this staff member will be moved back to <strong>Pending</strong>.</div>
                                </div>
                            </div>
                            <div className="modal-footer border-0 pt-0 flex-wrap gap-2">
                                <button type="button" className="btn btn-outline-custom" onClick={() => setShowDeleteStaffModal(false)}>
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger fw-semibold rounded-3 px-3 d-flex align-items-center gap-2"
                                    onClick={handleDeleteStaff}
                                    disabled={deletingInProgress}
                                >
                                    <Trash2 size={15} /> {deletingInProgress ? "Deleting..." : "Delete Staff Member"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal 2: Add Category */}
            {showCatModal && (
                <div className="modal d-block overflow-auto py-3" style={{ backgroundColor: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg p-2 p-sm-3">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold text-dark">Create New Category</h5>
                                <button className="btn-close" onClick={() => setShowCatModal(false)}></button>
                            </div>
                            <form onSubmit={handleCreateCategory}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Category Name</label>
                                        <input
                                            type="text"
                                            className="form-control-custom"
                                            placeholder="e.g. Sports & Fitness Equipment"
                                            value={newCatName}
                                            onChange={e => setNewCatName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Description</label>
                                        <textarea
                                            className="form-control-custom"
                                            rows="3"
                                            placeholder="Briefly describe what kind of complaints fall under this category..."
                                            value={newCatDesc}
                                            onChange={e => setNewCatDesc(e.target.value)}
                                        ></textarea>
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0 flex-wrap gap-2">
                                    <button type="button" className="btn btn-outline-custom" onClick={() => setShowCatModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary-custom">
                                        Save Category
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal 3: Quick Assign Complaint */}
            {showAssignModal && selectedComplaint && (
                <div className="modal d-block overflow-auto py-3" style={{ backgroundColor: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg p-2 p-sm-3">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold text-dark">Assign Complaint to Staff</h5>
                                <button className="btn-close" onClick={() => setShowAssignModal(false)}></button>
                            </div>
                            <form onSubmit={handleAssignStaff}>
                                <div className="modal-body">
                                    <div className="p-3 bg-light rounded-3 mb-3 border">
                                        <div className="fw-bold text-dark small">{selectedComplaint.complaintId}: {selectedComplaint.subject}</div>
                                        <div className="text-muted small mt-1">Student: {selectedComplaint.student?.name}</div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Select Staff Member *</label>
                                        <select
                                            className="form-select-custom"
                                            value={selectedStaffId}
                                            onChange={e => setSelectedStaffId(e.target.value)}
                                            required
                                        >
                                            <option value="">-- Choose Staff --</option>
                                            {staffList.map(s => (
                                                <option key={s._id} value={s._id}>
                                                    {s.name} ({s.email})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold text-secondary">Assignment Remarks / Instructions</label>
                                        <textarea
                                            className="form-control-custom"
                                            rows="3"
                                            placeholder="Instructions for the assigned staff member..."
                                            value={assignRemarks}
                                            onChange={e => setAssignRemarks(e.target.value)}
                                        ></textarea>
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0 flex-wrap gap-2">
                                    <button type="button" className="btn btn-outline-custom" onClick={() => setShowAssignModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary-custom" disabled={!selectedStaffId}>
                                        Assign Task
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;