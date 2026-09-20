import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function DoctorDashboard({ user, onLogout }) {
    const [view, setView] = useState("profile");
    const [profile, setProfile] = useState(null);
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        setError("");
        try {
            const me = await api.getDoctorMe();
            const list = await api.getDoctorPatients();
            const appts = await api.getDoctorAppointments();
            setProfile(me);
            setPatients(list);
            setAppointments(Array.isArray(appts) ? appts : []);
        } catch (e) {
            setError(e.message || "Could not load your dashboard data.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, []);

    return (
        <div className="hms-page hms-doctor">
            <header className="hms-header">
                <div className="hms-header__title">
                    <h1>Doctor Dashboard</h1>
                    <p>Welcome, {profile?.name || user.user?.name || "Doctor"}</p>
                </div>
                <button className="hms-nav-button" onClick={onLogout}>Log out</button>
            </header>

            <nav className="hms-tabs">
                <button onClick={() => setView("profile")}>Profile</button>
                <button onClick={() => setView("patients")}>Patients</button>
                <button onClick={() => setView("appointments")}>Appointments</button>
            </nav>

            <main className="hms-content">
                {error && <p className="hms-error" role="alert">{error}</p>}

                {loading ? (
                    <p className="hms-muted">Loading dashboard...</p>
                ) : error ? null : (
                    <>
                        {view === "profile" && profile && (
                            <section className="hms-card">
                                <h2>My Professional Profile</h2>
                                <div className="hms-profile-grid">
                                    <div><strong>Name</strong><span>{profile.name}</span></div>
                                    <div><strong>Email</strong><span>{profile.email}</span></div>
                                    <div><strong>Department</strong><span>{profile.department}</span></div>
                                    <div><strong>Degree</strong><span>{profile.degree}</span></div>
                                    <div>
                                        <strong>Years of experience</strong>
                                        <span>{profile.yearsOfExperience}</span>
                                    </div>
                                </div>
                            </section>
                        )}

                        {view === "patients" && (
                            <section className="hms-card">
                                <h2>Patients</h2>
                                {patients.length === 0 ? (
                                    <p className="hms-muted">No patients are currently registered.</p>
                                ) : (
                                    <table className="hms-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Medical Issue / Symptom</th>
                                                <th>Treatment Start</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {patients.map((patient) => (
                                                <tr key={patient.id}>
                                                    <td>{patient.name}</td>
                                                    <td>{patient.medicalIssue}</td>
                                                    <td>{patient.treatmentStartDate}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </section>
                        )}

                        {view === "appointments" && (
                            <section className="hms-card">
                                <h2>My Appointments</h2>
                                {appointments.length === 0 ? (
                                    <p className="hms-muted">No appointments scheduled yet.</p>
                                ) : (
                                    <table className="hms-table">
                                        <thead>
                                            <tr>
                                                <th>Patient</th>
                                                <th>Date</th>
                                                <th>Time</th>
                                                <th>Type</th>
                                                <th>Status</th>
                                                <th>Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {appointments.map((a) => (
                                                <tr key={a.id}>
                                                    <td>{a.patientName}</td>
                                                    <td>{a.appointmentDate}</td>
                                                    <td>{a.appointmentTime || "—"}</td>
                                                    <td>{a.type}</td>
                                                    <td>{a.status}</td>
                                                    <td>{a.notes || "—"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}