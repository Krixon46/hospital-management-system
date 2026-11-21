import React, { useState, useEffect } from "react";
import { api } from "../services/api";

export default function AddInventoryManagerForm({ onSuccess }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [age, setAge] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [joiningDate, setJoiningDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [hospitalId, setHospitalId] = useState("");
    const [hospitals, setHospitals] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    useEffect(() => {
        api.getHospitals()
            .then((data) => {
                setHospitals(Array.isArray(data) ? data : []);
                if (data && data.length > 0) {
                    setHospitalId(String(data[0].id));
                }
            })
            .catch(() => {});
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccessMsg("");

        if (!name.trim() || !email.trim()) {
            setError("Name and Email are required.");
            return;
        }

        setSubmitting(true);
        try {
            await api.addInventoryManager({
                name: name.trim(),
                email: email.trim(),
                age: age ? parseInt(age, 10) : null,
                phoneNumber: phoneNumber.trim() || null,
                joiningDate: joiningDate || null,
                hospitalId: hospitalId ? parseInt(hospitalId, 10) : null,
            });
            setSuccessMsg("Inventory Manager created successfully! Default password is Pass@123");
            setName("");
            setEmail("");
            setAge("");
            setPhoneNumber("");
            if (onSuccess) {
                setTimeout(() => onSuccess(), 1000);
            }
        } catch (err) {
            setError(err.message || "Failed to create inventory manager.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="db-card" style={{ maxWidth: 640 }}>
            <div className="db-card__header">
                <h2 className="db-card__title">Add Inventory Manager</h2>
            </div>

            {error && <div className="db-error" style={{ marginBottom: "1rem" }}>{error}</div>}
            {successMsg && (
                <div style={{ background: "#f0fdf4", color: "#166534", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1rem" }}>
                    {successMsg}
                </div>
            )}

            <form onSubmit={handleSubmit} className="db-form">
                <div className="db-form__row">
                    <div className="db-form__group">
                        <label className="db-form__label">Full Name *</label>
                        <input
                            type="text"
                            className="db-form__input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Ramesh Chandra"
                            required
                        />
                    </div>
                    <div className="db-form__group">
                        <label className="db-form__label">Email Address *</label>
                        <input
                            type="email"
                            className="db-form__input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="e.g. ramesh@hospital.com"
                            required
                        />
                    </div>
                </div>

                <div className="db-form__row">
                    <div className="db-form__group">
                        <label className="db-form__label">Age</label>
                        <input
                            type="number"
                            className="db-form__input"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            placeholder="e.g. 35"
                            min="18"
                            max="80"
                        />
                    </div>
                    <div className="db-form__group">
                        <label className="db-form__label">Phone Number</label>
                        <input
                            type="text"
                            className="db-form__input"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="e.g. +91 98765 43210"
                        />
                    </div>
                </div>

                <div className="db-form__row">
                    <div className="db-form__group">
                        <label className="db-form__label">Joining Date</label>
                        <input
                            type="date"
                            className="db-form__input"
                            value={joiningDate}
                            onChange={(e) => setJoiningDate(e.target.value)}
                        />
                    </div>
                    <div className="db-form__group">
                        <label className="db-form__label">Assigned Campus / Hospital</label>
                        <select
                            className="db-form__input"
                            value={hospitalId}
                            onChange={(e) => setHospitalId(e.target.value)}
                        >
                            <option value="">-- Select Campus --</option>
                            {hospitals.map((h) => (
                                <option key={h.id} value={h.id}>
                                    {h.name} ({h.city})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem" }}>
                    <button type="submit" className="db-btn primary" disabled={submitting}>
                        {submitting ? "Creating..." : "Save Inventory Manager"}
                    </button>
                </div>
            </form>
        </div>
    );
}
