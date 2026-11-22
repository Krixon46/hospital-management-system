import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import AddDoctorForm from "./AddDoctorForm";
import AddInventoryManagerForm from "./AddInventoryManagerForm";
import AddHospitalForm from "./AddHospitalForm";
import AddReceptionistForm from "./AddReceptionistForm";
import DoctorList from "./DoctorList";
import InventoryManagerList from "./InventoryManagerList";
import ReceptionistList from "./ReceptionistList";
import EditHospitalModal from "../components/EditHospitalModal";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function AdminDashboard({ user, onLogout }) {
    const [view, setView] = useState("overview");
    const [stats, setStats] = useState({ doctors: null, receptionists: null, inventoryManagers: null, hospitals: null, appointments: null });
    const [hospitals, setHospitals] = useState([]);
    const [editingHospital, setEditingHospital] = useState(null);
    const [scheduleRequests, setScheduleRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionMsg, setActionMsg] = useState("");

    async function refreshStats() {
        try {
            setStats(await api.getStats());
            setError("");
        } catch (e) {
            setError(e.message || "Could not load statistics.");
        }
    }

    async function loadHospitals() {
        try {
            const data = await api.getHospitals();
            setHospitals(Array.isArray(data) ? data : []);
        } catch {
            setHospitals([]);
        }
    }

    async function loadScheduleRequests() {
        try {
            const data = await api.getAdminScheduleRequests();
            setScheduleRequests(Array.isArray(data) ? data : []);
        } catch {
            setScheduleRequests([]);
        }
    }

    useEffect(() => {
        Promise.all([refreshStats(), loadHospitals(), loadScheduleRequests()]).finally(() => setLoading(false));
    }, []);

    function goTo(v) {
        setView(v);
        if (v === "overview") { refreshStats(); loadHospitals(); loadScheduleRequests(); }
        if (v === "hospitals") { loadHospitals(); }
        if (v === "schedule-requests") { loadScheduleRequests(); }
    }

    async function handleApproveRequest(id) {
        setError("");
        setActionMsg("");
        try {
            await api.approveAdminScheduleRequest(id, { adminNotes: "Approved by Admin" });
            setActionMsg("Doctor schedule change request approved successfully.");
            setTimeout(() => setActionMsg(""), 3000);
            loadScheduleRequests();
        } catch (err) {
            setError(err.message || "Failed to approve schedule request.");
        }
    }

    async function handleRejectRequest(id) {
        setError("");
        setActionMsg("");
        try {
            await api.rejectAdminScheduleRequest(id, { adminNotes: "Rejected by Admin" });
            setActionMsg("Doctor schedule change request rejected.");
            setTimeout(() => setActionMsg(""), 3000);
            loadScheduleRequests();
        } catch (err) {
            setError(err.message || "Failed to reject schedule request.");
        }
    }

    const displayName = user.user?.name || "Admin";
    const initials = displayName.charAt(0).toUpperCase();

    const navItems = [
        { key: "overview", label: "Overview", icon: "📊" },
        { key: "doctors", label: "Doctors", icon: "🩺" },
        { key: "schedule-requests", label: "Doctor Schedule Requests", icon: "🗓️" },
        { key: "receptionists", label: "Receptionists", icon: "📋" },
        { key: "inventory-managers", label: "Inventory Managers", icon: "📦" },
        { key: "hospitals", label: "Hospitals", icon: "🏥" },
    ];

    const statCards = [
        { label: "Doctors", value: stats.doctors, color: "blue" },
        { label: "Receptionists", value: stats.receptionists, color: "green" },
        { label: "Inventory Managers", value: stats.inventoryManagers, color: "purple" },
        { label: "Hospitals", value: stats.hospitals, color: "amber" },
        { label: "Appointments", value: stats.appointments, color: "blue" },
    ];

    return (
        <div className="db-layout">
            {/* Sidebar */}
            <aside className="db-sidebar">
                <div className="db-sidebar__brand">
                    <div className="db-brand-icon">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 6v12M6 12h12" />
                        </svg>
                    </div>
                    <div className="db-brand-text">
                        <div className="db-brand-title">Total<span>Care</span></div>
                        <div className="db-brand-subtitle">Admin Portal</div>
                    </div>
                </div>

                <nav className="db-sidebar__nav">
                    {navItems.map(item => (
                        <button
                            key={item.key}
                            className={`db-sidebar__nav-item ${view === item.key ? "active" : ""}`}
                            onClick={() => goTo(item.key)}
                        >
                            <span className="db-sidebar__nav-icon">{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="db-sidebar__footer">
                    <div className="db-user-pill">
                        <div className="db-user-pill__avatar">{initials}</div>
                        <div className="db-user-pill__info">
                            <div className="db-user-pill__name">{displayName}</div>
                            <div className="db-user-pill__role">System Administrator</div>
                        </div>
                    </div>
                    <button className="db-logout-btn" onClick={onLogout}>
                        <span>🚪</span>
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Area */}
            <div className="db-main">
                <header className="db-topbar">
                    <div>
                        <h1 className="db-topbar__title">
                            {view === "overview" && "Dashboard Overview"}
                            {view === "doctors" && "Manage Doctors"}
                            {view === "schedule-requests" && "Doctor Working Days & Shift Requests"}
                            {view === "receptionists" && "Manage Receptionists"}
                            {view === "inventory-managers" && "Manage Inventory Managers"}
                            {view === "hospitals" && "Manage Hospitals"}
                            {view === "add-doctor" && "Add New Doctor"}
                            {view === "add-receptionist" && "Add Receptionist"}
                            {view === "add-inventory-manager" && "Add Inventory Manager"}
                            {view === "add-hospital" && "Add New Hospital"}
                        </h1>
                        <p className="db-topbar__subtitle">Hospital Management System</p>
                    </div>
                </header>

                <div className="db-content">
                    {error && <div className="db-error">{error}</div>}
                    {actionMsg && (
                        <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", color: "#065f46", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1rem" }}>
                            {actionMsg}
                        </div>
                    )}

                    {/* Overview */}
                    {view === "overview" && (
                        <>
                            <div className="db-stats">
                                {statCards.map(s => (
                                    <div key={s.label} className={`db-stat ${s.color}`}>
                                        <div className="db-stat__label">{s.label}</div>
                                        <div className="db-stat__value">
                                            {loading || s.value === null ? "—" : s.value}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="db-card">
                                <div className="db-card__header">
                                    <h2 className="db-card__title">Quick Actions</h2>
                                </div>
                                <div className="db-quick-actions">
                                    <button className="db-quick-action" onClick={() => setView("add-doctor")}>
                                        🩺 Add Doctor
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("schedule-requests")}>
                                        🗓️ Schedule Requests ({scheduleRequests.filter(r => r.status === "PENDING").length})
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("add-receptionist")}>
                                        📋 Add Receptionist
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("add-inventory-manager")}>
                                        📦 Add Inv. Manager
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("add-hospital")}>
                                        🏥 Add Hospital
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("doctors")}>
                                        🩺 View Doctors
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("receptionists")}>
                                        📋 View Receptionists
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("inventory-managers")}>
                                        📦 View Inv. Managers
                                    </button>
                                    <button className="db-quick-action" onClick={() => goTo("hospitals")}>
                                        🏥 View Hospitals
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Doctors List */}
                    {view === "doctors" && <DoctorList onAdd={() => setView("add-doctor")} />}

                    {/* Doctor Schedule Requests */}
                    {view === "schedule-requests" && (
                        <div className="db-card">
                            <div className="db-card__header">
                                <div>
                                    <h2 className="db-card__title">Doctor Schedule &amp; Shift Change Requests</h2>
                                    <p style={{ margin: "0.25rem 0 0", color: "#64748b", fontSize: "0.82rem" }}>
                                        Doctors cannot alter working days or shift blocks directly. Review and grant requests below.
                                    </p>
                                </div>
                                <span className="db-badge primary">
                                    {scheduleRequests.filter(r => r.status === "PENDING").length} Pending
                                </span>
                            </div>

                            {scheduleRequests.length === 0 ? (
                                <div className="db-empty">No schedule change requests submitted yet.</div>
                            ) : (
                                <div className="db-table-wrap">
                                    <table className="db-table">
                                        <thead>
                                            <tr>
                                                <th>Doctor Name</th>
                                                <th>Current Schedule</th>
                                                <th>Requested Working Days</th>
                                                <th>Requested Shift Block</th>
                                                <th>Reason</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {scheduleRequests.map(r => (
                                                <tr key={r.id}>
                                                    <td style={{ fontWeight: 600 }}>{r.doctorName}</td>
                                                    <td>
                                                        <div style={{ fontSize: "0.78rem" }}>
                                                            <strong>Days:</strong> {r.currentWorkingDays || "MON-SAT"}
                                                        </div>
                                                        <div style={{ fontSize: "0.78rem", color: "#0284c7" }}>
                                                            <strong>Shift:</strong> {r.currentShiftBlock === "EVENING" ? "Evening (5PM - 8PM)" : "Morning (10AM - 2PM)"}
                                                        </div>
                                                    </td>
                                                    <td style={{ fontWeight: 600, color: "#1e293b" }}>
                                                        {r.requestedWorkingDays || "—"}
                                                    </td>
                                                    <td>
                                                        <span style={{
                                                            display: "inline-block",
                                                            padding: "3px 8px",
                                                            borderRadius: "4px",
                                                            fontSize: "0.75rem",
                                                            fontWeight: 700,
                                                            background: r.requestedShiftBlock === "EVENING" ? "#fdf4ff" : "#f0fdf4",
                                                            color: r.requestedShiftBlock === "EVENING" ? "#a21caf" : "#15803d",
                                                            border: `1px solid ${r.requestedShiftBlock === "EVENING" ? "#f0abfc" : "#86efac"}`
                                                        }}>
                                                            {r.requestedShiftBlock === "EVENING" ? "Evening (5:00 PM - 8:00 PM)" : "Morning (10:00 AM - 2:00 PM)"}
                                                        </span>
                                                    </td>
                                                    <td style={{ maxWidth: "200px", fontSize: "0.82rem", color: "#475569" }}>
                                                        {r.reason || "—"}
                                                    </td>
                                                    <td>
                                                        <span className={`db-badge ${r.status === "APPROVED" ? "completed" : r.status === "REJECTED" ? "cancelled" : "pending"}`}>
                                                            {r.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {r.status === "PENDING" ? (
                                                            <div style={{ display: "flex", gap: "0.4rem" }}>
                                                                <button
                                                                    className="db-btn sm primary"
                                                                    style={{ background: "#16a34a", borderColor: "#15803d", color: "#fff" }}
                                                                    onClick={() => handleApproveRequest(r.id)}
                                                                >
                                                                    Approve
                                                                </button>
                                                                <button
                                                                    className="db-btn sm secondary"
                                                                    style={{ color: "#dc2626", borderColor: "#fca5a5" }}
                                                                    onClick={() => handleRejectRequest(r.id)}
                                                                >
                                                                    Reject
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Resolved</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Receptionists List */}
                    {view === "receptionists" && <ReceptionistList onAdd={() => setView("add-receptionist")} />}

                    {/* Inventory Managers List */}
                    {view === "inventory-managers" && (
                        <InventoryManagerList onAdd={() => setView("add-inventory-manager")} />
                    )}

                    {/* Add Forms */}
                    {view === "add-doctor" && (
                        <AddDoctorForm onSuccess={() => { setView("doctors"); refreshStats(); }} onCancel={() => setView("doctors")} />
                    )}
                    {view === "add-receptionist" && (
                        <AddReceptionistForm onSuccess={() => { setView("receptionists"); refreshStats(); }} onCancel={() => setView("receptionists")} />
                    )}
                    {view === "add-inventory-manager" && (
                        <AddInventoryManagerForm onSuccess={() => { setView("inventory-managers"); refreshStats(); }} onCancel={() => setView("inventory-managers")} />
                    )}
                    {view === "add-hospital" && (
                        <AddHospitalForm onSuccess={() => { setView("hospitals"); loadHospitals(); refreshStats(); }} onCancel={() => setView("hospitals")} />
                    )}

                    {/* Hospitals */}
                    {view === "hospitals" && (
                        <div className="db-card">
                            <div className="db-card__header">
                                <h2 className="db-card__title">All Hospitals</h2>
                                <button className="db-btn primary" onClick={() => setView("add-hospital")}>
                                    + Add Hospital
                                </button>
                            </div>
                            {hospitals.length === 0 ? (
                                <div className="db-empty">No hospitals registered yet.</div>
                            ) : (
                                <div className="db-table-wrap">
                                    <table className="db-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>City</th>
                                                <th>Phone</th>
                                                <th>Departments</th>
                                                <th>24h</th>
                                                <th>Official Stamp</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {hospitals.map(h => (
                                                <tr key={h.id}>
                                                    <td style={{fontWeight: 600}}>{h.name}</td>
                                                    <td>{h.city}</td>
                                                    <td>{h.phone}</td>
                                                    <td>{h.departments}</td>
                                                    <td>
                                                        <span className={`db-badge ${h.is24Hours ? "completed" : "cancelled"}`}>
                                                            {h.is24Hours ? "Yes" : "No"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {h.officialStampUrl ? (
                                                            <div style={{display: "inline-flex", alignItems: "center", gap: "6px"}}>
                                                                <img
                                                                    src={`${API_BASE}${h.officialStampUrl}`}
                                                                    alt="Stamp"
                                                                    style={{width: "28px", height: "28px", borderRadius: "50%", objectFit: "contain", border: "1px solid #86efac", background: "#f0fdf4"}}
                                                                />
                                                                <span className="db-badge completed">Configured</span>
                                                            </div>
                                                        ) : (
                                                            <span className="db-badge pending" style={{color: "#94a3b8"}}>No Stamp</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <button
                                                            className="db-btn secondary"
                                                            style={{padding: "0.35rem 0.75rem", fontSize: "0.82rem"}}
                                                            onClick={() => setEditingHospital(h)}
                                                        >
                                                            Edit &amp; Stamp
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Hospital Modal */}
            {editingHospital && (
                <EditHospitalModal
                    hospital={editingHospital}
                    onClose={() => setEditingHospital(null)}
                    onSuccess={() => {
                        loadHospitals();
                        refreshStats();
                    }}
                />
            )}
        </div>
    );
}
