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

    function goOverview() {
        setView("overview");
        refreshStats();
        loadHospitals();
    }

    function renderOverview() {
        return (
            <section className="hms-overview">
                <div className="hms-stat-card">
                    <span className="hms-stat-card__label">Doctors</span>
                    <span className="hms-stat-card__value">
                        {loading || stats.doctors === null ? "—" : stats.doctors}
                    </span>
                </div>

                <div className="hms-stat-card">
                    <span className="hms-stat-card__label">Patients</span>
                    <span className="hms-stat-card__value">
                        {loading || stats.patients === null ? "—" : stats.patients}
                    </span>
                </div>

                <div className="hms-stat-card">
                    <span className="hms-stat-card__label">Hospitals</span>
                    <span className="hms-stat-card__value">
                        {loading || stats.hospitals === null ? "—" : stats.hospitals}
                    </span>
                </div>

                <div className="hms-stat-card">
                    <span className="hms-stat-card__label">Appointments</span>
                    <span className="hms-stat-card__value">
                        {loading || stats.appointments === null ? "—" : stats.appointments}
                    </span>
                </div>

                {error && <p className="hms-error" role="alert">{error}</p>}

                <div className="hms-overview__actions">
                    <button onClick={() => setView("add-doctor")}>+ Add Doctor</button>
                    <button onClick={() => setView("add-patient")}>+ Add Patient</button>
                    <button onClick={() => setView("add-hospital")}>+ Add Hospital</button>
                    <button onClick={() => setView("doctors")}>View Doctors</button>
                    <button onClick={() => setView("patients")}>View Patients</button>
                    <button onClick={() => setView("hospitals")}>View Hospitals</button>
                </div>
            </section>
        );
    }

    function renderHospitals() {
        return (
            <section className="hms-card">
                <div className="hms-card__header">
                    <h2>All Hospitals</h2>
                    <button className="hms-submit" onClick={() => setView("add-hospital")}>
                        + Add Hospital
                    </button>
                </div>
                {hospitals.length === 0 ? (
                    <p className="hms-muted">No hospitals registered yet.</p>
                ) : (
                    <table className="hms-table">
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
                            {hospitals.map((h) => (
                                <tr key={h.id}>
                                    <td>{h.name}</td>
                                    <td>{h.city}</td>
                                    <td>{h.phone}</td>
                                    <td>{h.departments}</td>
                                    <td>{h.is24Hours ? "Yes" : "No"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        );
    }

    return (
        <div className="hms-page hms-admin">
            <header className="hms-header">
                <div className="hms-header__title">
                    <h1>Admin Dashboard</h1>
                    <p>Welcome, {user.user?.name || "Admin"}</p>
                </div>
                <button className="hms-nav-button" onClick={onLogout}>Log out</button>
            </header>

            <nav className="hms-tabs">
                <button onClick={goOverview}>Overview</button>
                <button onClick={() => setView("doctors")}>Doctors</button>
                <button onClick={() => setView("patients")}>Patients</button>
                <button onClick={() => { setView("hospitals"); loadHospitals(); }}>Hospitals</button>
                <button onClick={() => setView("add-doctor")}>Add Doctor</button>
                <button onClick={() => setView("add-patient")}>Add Patient</button>
                <button onClick={() => setView("add-hospital")}>Add Hospital</button>
            </nav>

            <main className="hms-content">
                {view === "overview" && renderOverview()}
                {view === "add-doctor" && <AddDoctorForm onSuccess={() => setView("doctors")} />}
                {view === "add-patient" && <AddPatientForm onSuccess={() => setView("patients")} />}
                {view === "add-hospital" && <AddHospitalForm onSuccess={() => { setView("hospitals"); loadHospitals(); }} />}
                {view === "doctors" && <DoctorList onAdd={() => setView("add-doctor")} />}
                {view === "patients" && <PatientList onAdd={() => setView("add-patient")} />}
                {view === "hospitals" && renderHospitals()}
            </main>
        </div>
    );
}