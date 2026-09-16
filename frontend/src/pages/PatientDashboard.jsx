import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function PatientDashboard({ user, onLogout }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            setError("");
            try {
                setProfile(await api.getPatientMe());
            } catch (e) {
                setError(e.message || "Could not load your medical information.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    return (
        <div className="hms-page hms-patient">
            <header className="hms-header">
                <div className="hms-header__title">
                    <h1>Patient Dashboard</h1>
                    <p>
                        Welcome, {profile?.name || user.user?.name || "Patient"}
                    </p>
                </div>
                <button className="hms-nav-button" onClick={onLogout}>
                    Log out
                </button>
            </header>

            <main className="hms-content">
                {error && <p className="hms-error" role="alert">{error}</p>}

                {loading ? (
                    <p className="hms-muted">Loading your information...</p>
                ) : error ? null : (
                    profile && (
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
                    )
                )}
            </main>
        </div>
    );
}