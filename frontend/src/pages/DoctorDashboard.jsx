import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function DoctorDashboard({ user, onLogout }) {
    const [profile, setProfile] = useState(null);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            setError("");
            try {
                const me = await api.getDoctorMe();
                const list = await api.getDoctorPatients();
                setProfile(me);
                setPatients(list);
            } catch (e) {
                setError(e.message || "Could not load your dashboard data.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    return (
        <div className="hms-page hms-doctor">
            <header className="hms-header">
                <div className="hms-header__title">
                    <h1>Doctor Dashboard</h1>
                    <p>
                        Welcome, {profile?.name || user.user?.name || "Doctor"}
                    </p>
                </div>
                <button className="hms-nav-button" onClick={onLogout}>
                    Log out
                </button>
            </header>

            <main className="hms-content">
                {error && <p className="hms-error" role="alert">{error}</p>}

                {loading ? (
                    <p className="hms-muted">Loading dashboard...</p>
                ) : error ? null : (
                    <>
                        {profile && (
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

                        <section className="hms-card">
                            <h2>Patients</h2>
                            {patients.length === 0 ? (
                                <p className="hms-muted">
                                    No patients are currently registered.
                                </p>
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
                    </>
                ) }
            </main>
        </div>
    );
}