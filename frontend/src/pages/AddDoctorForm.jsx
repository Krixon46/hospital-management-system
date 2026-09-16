import React, { useState } from "react";
import { api } from "../services/api";

const DEPARTMENTS = ["Cardiologist", "Neurologist"];

export default function AddDoctorForm({ onSuccess }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [department, setDepartment] = useState("");
    const [degree, setDegree] = useState("");
    const [yearsOfExperience, setYearsOfExperience] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function validate() {
        if (!name.trim()) return "Doctor name is required.";
        if (!email.trim()) return "Email is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return "Please enter a valid email address.";
        }
        if (!department) return "Please select a department.";
        if (!degree.trim()) return "Degree is required.";
        if (yearsOfExperience === "" || yearsOfExperience === null) {
            return "Years of experience is required.";
        }
        if (Number.isNaN(Number(yearsOfExperience)) ||
            Number(yearsOfExperience) < 0) {
            return "Years of experience cannot be negative.";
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
            await api.addDoctor({
                name: name.trim(),
                email: email.trim(),
                department,
                degree: degree.trim(),
                yearsOfExperience: Number(yearsOfExperience),
            });

            setSuccess("Doctor added successfully.");
            setName("");
            setEmail("");
            setDepartment("");
            setDegree("");
            setYearsOfExperience("");

            if (onSuccess) {
                setTimeout(onSuccess, 1200);
            }
        } catch (e) {
            setError(e.message || "Could not add the doctor.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="hms-card">
            <h2>Add Doctor</h2>

            {error && <p className="hms-error" role="alert">{error}</p>}
            {success && <p className="hms-success" role="status">{success}</p>}

            <form className="hms-form" onSubmit={handleSubmit} noValidate>
                <label className="hms-form__field">
                    <span>Doctor name</span>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dr. Meera"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Email</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="doctor@hospital.com"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Department</span>
                    <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        disabled={loading}
                    >
                        <option value="">Select department</option>
                        {DEPARTMENTS.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="hms-form__field">
                    <span>Degree</span>
                    <input
                        type="text"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        placeholder="e.g. MD, MBBS"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Years of experience</span>
                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={yearsOfExperience}
                        onChange={(e) => setYearsOfExperience(e.target.value)}
                        placeholder="e.g. 8"
                        disabled={loading}
                    />
                </label>

                <button
                    type="submit"
                    className="hms-submit"
                    disabled={loading}
                >
                    {loading ? "Saving..." : "Add Doctor"}
                </button>
            </form>
        </section>
    );
}