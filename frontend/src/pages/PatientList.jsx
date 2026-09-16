import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function PatientList({ onAdd }) {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        setLoading(true);
        setError("");
        try {
            setPatients(await api.getPatients());
        } catch (e) {
            setError(e.message || "Could not load patients.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    if (loading) {
        return (
            <div className="hms-card">
                <p className="hms-muted">Loading patients...</p>
            </div>
        );
    }

    return (
        <section className="hms-card">
            <div className="hms-card__header">
                <h2>Patients</h2>
                <button className="hms-nav-button" onClick={onAdd}>
                    + Add Patient
                </button>
            </div>

            {error && <p className="hms-error" role="alert">{error}</p>}

            {!error && patients.length === 0 && (
                <p className="hms-muted">
                    No patients yet. Use "Add Patient" to register one.
                </p>
            )}

            {patients.length > 0 && (
                <table className="hms-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Medical Issue / Symptom</th>
                            <th>Treatment Start</th>
                        </tr>
                    </thead>
                    <tbody>
                        {patients.map((patient) => (
                            <tr key={patient.id}>
                                <td>{patient.name}</td>
                                <td>{patient.email}</td>
                                <td>{patient.medicalIssue}</td>
                                <td>{patient.treatmentStartDate}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}