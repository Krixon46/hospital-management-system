import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import AddDoctorForm from "./AddDoctorForm";
import AddPatientForm from "./AddPatientForm";
import AddHospitalForm from "./AddHospitalForm";
import DoctorList from "./DoctorList";
import PatientList from "./PatientList";

export default function AdminDashboard({ user, onLogout }) {
    const [view, setView] = useState("overview");
    const [stats, setStats] = useState({ doctors: null, patients: null, hospitals: null, appointments: null });
    const [hospitals, setHospitals] = useState([]);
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
        { key: "patients", label: "Patients", icon: "👥" },
        { key: "hospitals", label: "Hospitals", icon: "🏥" },
        { key: "add-doctor", label: "Add Doctor", icon: "➕" },
        { key: "add-patient", label: "Add Patient", icon: "➕" },
        { key: "add-hospital", label: "Add Hospital", icon: "➕" },
    ];

    const statCards = [
        { label: "Doctors", value: stats.doctors, color: "blue" },
        { label: "Patients", value: stats.patients, color: "green" },
        { label: "Hospitals", value: stats.hospitals, color: "purple" },
        { label: "Appointments", value: stats.appointments, color: "amber" },
    ];

    return (
        <div className="db-layout">
            {/* Sidebar */}
            <aside className="db-sidebar">
                <div className="db-sidebar__profile">
                    <div className="db-sidebar__avatar-wrap">
                        <div className="db-sidebar__avatar-placeholder">{initials}</div>
                    </div>
                    <p className="db-sidebar__name">{displayName}</p>
                    <p className="db-sidebar__role">Administrator</p>
                </div>

                <nav className="db-sidebar__nav">
                    {navItems.map(item => (
                        <button
                            key={item.key}
                            className={`db-sidebar__nav-item ${view === item.key ? "active" : ""}`}
                            onClick={() => goTo(item.key)}
                        >
                            <span className="db-sidebar__nav-icon">{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="db-sidebar__logout">
                    <button onClick={onLogout}>🚪 Log out</button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="db-main">
                <header className="db-topbar">
                    <div>
                        <h1 className="db-topbar__title">
                            {view === "overview" && "Dashboard Overview"}
                            {view === "doctors" && "Manage Doctors"}
                            {view === "patients" && "Manage Patients"}
                            {view === "hospitals" && "Manage Hospitals"}
                            {view === "add-doctor" && "Add New Doctor"}
                            {view === "add-patient" && "Add New Patient"}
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
                                    <button className="db-quick-action" onClick={() => setView("add-patient")}>
                                        👤 Add Patient
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("add-hospital")}>
                                        🏥 Add Hospital
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("doctors")}>
                                        📋 View Doctors
                                    </button>
                                    <button className="db-quick-action" onClick={() => setView("patients")}>
                                        📋 View Patients
                                    </button>
                                    <button className="db-quick-action" onClick={() => goTo("hospitals")}>
                                        📋 View Hospitals
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Doctors List */}
                    {view === "doctors" && <DoctorList onAdd={() => setView("add-doctor")} />}

                    {/* Patients List */}
                    {view === "patients" && <PatientList onAdd={() => setView("add-patient")} />}

                    {/* Add Forms */}
                    {view === "add-doctor" && <AddDoctorForm onSuccess={() => setView("doctors")} />}
                    {view === "add-patient" && <AddPatientForm onSuccess={() => setView("patients")} />}
                    {view === "add-hospital" && (
                        <AddHospitalForm onSuccess={() => { setView("hospitals"); loadHospitals(); }} />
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
        </div>
    );
}