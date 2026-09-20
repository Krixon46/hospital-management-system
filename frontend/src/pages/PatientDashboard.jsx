import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import BookAppointmentForm from "./BookAppointmentForm";

export default function PatientDashboard({ user, onLogout }) {
    const [view, setView] = useState("profile");
    const [profile, setProfile] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        setError("");
        try {
            const me = await api.getPatientMe();
            setProfile(me);
            const appts = await api.getMyAppointments();
            setAppointments(Array.isArray(appts) ? appts : []);
        } catch (e) {
            setError(e.message || "Could not load your information.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, []);

    function goTo(v) { setView(v); if (v !== "book") load(); }

    return (
        <div className="hms-page hms-patient">
            <header className="hms-header">
                <div className="hms-header__title">
                    <h1>Patient Dashboard</h1>
                    <p>Welcome, {profile?.name || user.user?.name || "Patient"}</p>
                </div>
                <button className="hms-nav-button" onClick={onLogout}>Log out</button>
            </header>

            <nav className="hms-tabs">
                <button onClick={() => goTo("profile")}>My Info</button>
                <button onClick={() => goTo("appointments")}>My Appointments</button>
                <button onClick={() => goTo("book")}>Book Appointment</button>
            </nav>

            <main className="hms-content">
                {error && <p className="hms-error" role="alert">{error}</p>}

                {loading ? (
                    <p className="hms-muted">Loading your information...</p>
                ) : error ? null : (
                    <>
                        {view === "profile" && profile && (
                            <section className="hms-card">
                                <h2>My Medical Information</h2>
                                <div className="hms-profile-grid">
                                    <div><strong>Name</strong><span>{profile.name}</span></div>
                                    <div><strong>Email</strong><span>{profile.email}</span></div>
                                    <div>
                                        <strong>Medical symptom / issue</strong>
                                        <span>{profile.medicalIssue}</span>
                                    </div>
                                    <div>
                                        <strong>Treatment start date</strong>
                                        <span>{profile.treatmentStartDate}</span>
                                    </div>
                                </div>
                            </section>
                        )}

                        {view === "appointments" && (
                            <section className="hms-card">
                                <div className="hms-card__header">
                                    <h2>My Appointments</h2>
                                    <button className="hms-submit" onClick={() => setView("book")}>
                                        + Book New
                                    </button>
                                </div>
                                {appointments.length === 0 ? (
                                    <p className="hms-muted">No appointments yet. Book one to get started!</p>
                                ) : (
                                    <table className="hms-table">
                                        <thead>
                                            <tr>
                                                <th>Doctor</th>
                                                <th>Department</th>
                                                <th>Date</th>
                                                <th>Time</th>
                                                <th>Type</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {appointments.map((a) => (
                                                <tr key={a.id}>
                                                    <td>{a.doctorName}</td>
                                                    <td>{a.doctorDepartment}</td>
                                                    <td>{a.appointmentDate}</td>
                                                    <td>{a.appointmentTime || "—"}</td>
                                                    <td>{a.type}</td>
                                                    <td>{a.status}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </section>
                        )}

                        {view === "book" && (
                            <BookAppointmentForm onSuccess={() => goTo("appointments")} />
                        )}
                    </>
                )}
            </main>
        </div>
    );
}