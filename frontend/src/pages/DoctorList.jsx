import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function DoctorList({ onAdd }) {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function load() {
        setLoading(true);
        setError("");
        try {
            setDoctors(await api.getDoctors());
        } catch (e) {
            setError(e.message || "Could not load doctors.");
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
                <p className="hms-muted">Loading doctors...</p>
            </div>
        );
    }

    return (
        <section className="hms-card">
            <div className="hms-card__header">
                <h2>Doctors</h2>
                <button className="hms-nav-button" onClick={onAdd}>
                    + Add Doctor
                </button>
            </div>

            {error && <p className="hms-error" role="alert">{error}</p>}

            {!error && doctors.length === 0 && (
                <p className="hms-muted">
                    No doctors yet. Use "Add Doctor" to register one.
                </p>
            )}

            {doctors.length > 0 && (
                <table className="hms-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Degree</th>
                            <th>Experience (yrs)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {doctors.map((doctor) => (
                            <tr key={doctor.id}>
                                <td>{doctor.name}</td>
                                <td>{doctor.email}</td>
                                <td>{doctor.department}</td>
                                <td>{doctor.degree}</td>
                                <td>{doctor.yearsOfExperience}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}