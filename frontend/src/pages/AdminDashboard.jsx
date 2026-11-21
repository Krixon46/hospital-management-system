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
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    useEffect(() => {
        Promise.all([refreshStats(), loadHospitals()]).finally(() => setLoading(false));
    }, []);

    function goTo(v) {
        setView(v);
        if (v === "overview") { refreshStats(); loadHospitals(); }
        if (v === "hospitals") { loadHospitals(); }
    }

    const displayName = user.user?.name || "Admin";
    const initials = displayName.charAt(0).toUpperCase();

    const navItems = [
        { key: "overview", label: "Overview", icon: "📊" },
        { key: "doctors", label: "Doctors", icon: "🩺" },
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

                    {/* Overview */}
                    {view === "overview" && (
                        <>
                            <div className="db-stats">
                                {statCards.map(s => (
                                    <div key={s.label} className={`db-stat ${s.color}`}>
                                        <div className="db-stat__label">{s.label}</div>
                                        <div className="db-stat__value">
                                            {loading || s.value === null ? "\u2014" : s.value}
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