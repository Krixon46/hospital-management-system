import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import AddDoctorForm from "./AddDoctorForm";
import AddPatientForm from "./AddPatientForm";
import DoctorList from "./DoctorList";
import PatientList from "./PatientList";

export default function AdminDashboard({ user, onLogout }) {
    const [view, setView] = useState("overview");
    const [stats, setStats] = useState({ doctors: null, patients: null });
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

    useEffect(() => {
        refreshStats().finally(() => setLoading(false));
    }, []);

    function goOverview() {
        setView("overview");
        refreshStats();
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

                {error && <p className="hms-error" role="alert">{error}</p>}

                <div className="hms-overview__actions">
                    <button onClick={() => setView("add-doctor")}>
                        + Add Doctor
                    </button>
                    <button onClick={() => setView("add-patient")}>
                        + Add Patient
                    </button>
                    <button onClick={() => setView("doctors")}>
                        View All Doctors
                    </button>
                    <button onClick={() => setView("patients")}>
                        View All Patients
                    </button>
                </div>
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
                <button className="hms-nav-button" onClick={onLogout}>
                    Log out
                </button>
            </header>

            <nav className="hms-tabs">
                <button onClick={goOverview}>Overview</button>
                <button onClick={() => setView("doctors")}>Doctors</button>
                <button onClick={() => setView("patients")}>Patients</button>
                <button onClick={() => setView("add-doctor")}>Add Doctor</button>
                <button onClick={() => setView("add-patient")}>
                    Add Patient
                </button>
            </nav>

            <main className="hms-content">
                {view === "overview" && renderOverview()}
                {view === "add-doctor" &&
                    <AddDoctorForm onSuccess={() => setView("doctors")} />}
                {view === "add-patient" &&
                    <AddPatientForm onSuccess={() => setView("patients")} />}
                {view === "doctors" &&
                    <DoctorList onAdd={() => setView("add-doctor")} />}
                {view === "patients" &&
                    <PatientList onAdd={() => setView("add-patient")} />}
            </main>
        </div>
    );
}