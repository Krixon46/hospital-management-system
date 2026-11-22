import React, { useState } from "react";
import { api } from "../services/api";

export default function AddPatientForm({ onSuccess }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [medicalIssue, setMedicalIssue] = useState("");
    const [treatmentStartDate, setTreatmentStartDate] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function validate() {
        if (!name.trim()) return "Patient name is required.";
        if (!email.trim()) return "Email is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return "Please enter a valid email address.";
        }
        if (!medicalIssue.trim()) {
            return "Medical symptom or issue is required.";
        }
        if (!treatmentStartDate) {
            return "Treatment start date is required.";
        }
        if (new Date(treatmentStartDate) > new Date()) {
            return "Treatment start date cannot be in the future.";
        }
        return "";
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSuccess("");

        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);
        try {
            await api.addPatient({
                name: name.trim(),
                email: email.trim(),
                medicalIssue: medicalIssue.trim(),
                treatmentStartDate,
            });

            setSuccess("Patient added successfully.");
            setName("");
            setEmail("");
            setMedicalIssue("");
            setTreatmentStartDate("");

            if (onSuccess) {
                setTimeout(onSuccess, 1200);
            }
        } catch (e) {
            setError(e.message || "Could not add the patient.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="hms-card">
            <h2>Add Patient</h2>

            {error && <p className="hms-error" role="alert">{error}</p>}
            {success && <p className="hms-success" role="status">{success}</p>}

            <form className="hms-form" onSubmit={handleSubmit} noValidate>
                <label className="hms-form__field">
                    <span>Patient name</span>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. John Doe"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Email</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="patient@hospital.com"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Medical symptom or issue</span>
                    <textarea
                        value={medicalIssue}
                        onChange={(e) => setMedicalIssue(e.target.value)}
                        placeholder="Describe the medical issue"
                        rows="3"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Treatment start date</span>
                    <input
                        type="date"
                        value={treatmentStartDate}
                        onChange={(e) => setTreatmentStartDate(e.target.value)}
                        disabled={loading}
                    />
                </label>

                <button
                    type="submit"
                    className="hms-submit"
                    disabled={loading}
                >
                    {loading ? "Saving..." : "Add Patient"}
                </button>
            </form>
        </section>
    );
}