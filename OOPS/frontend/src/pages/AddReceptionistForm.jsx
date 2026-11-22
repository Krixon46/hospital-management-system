import React, { useState, useEffect } from "react";
import { api } from "../services/api";

export default function AddReceptionistForm({ onSuccess, onCancel }) {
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
            await api.addReceptionist({
                name: name.trim(),
                email: email.trim(),
                age: age ? parseInt(age, 10) : null,
                phoneNumber: phoneNumber.trim() || null,
                joiningDate: joiningDate || null,
                hospitalId: hospitalId ? parseInt(hospitalId, 10) : null,
            });
            setSuccessMsg("Receptionist created successfully! Default password is Pass@123");
            setName("");
            setEmail("");
            setAge("");
            setPhoneNumber("");
            if (onSuccess) {
                setTimeout(() => onSuccess(), 1000);
            }
        } catch (err) {
            setError(err.message || "Failed to create receptionist.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="hms-card">
            <div className="hms-card__header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h2>Register New Receptionist</h2>
                    <p className="hms-muted" style={{ margin: "0.25rem 0 0", fontSize: "0.85rem" }}>
                        Creates an account with front desk booking and patient management privileges.
                    </p>
                </div>
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        style={{
                            padding: "0.5rem 1rem",
                            borderRadius: "6px",
                            border: "1px solid #cbd5e1",
                            background: "#f8fafc",
                            cursor: "pointer",
                            fontSize: "0.85rem"
                        }}
                    >
                        &larr; Back to List
                    </button>
                )}
            </div>

            {error && <p className="hms-error" role="alert" style={{ marginTop: "1rem" }}>{error}</p>}
            {successMsg && <p className="hms-success" role="status" style={{ marginTop: "1rem" }}>{successMsg}</p>}

            <form onSubmit={handleSubmit} style={{ marginTop: "1.25rem", maxWidth: "600px" }}>
                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                        Full Name *
                    </label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ananya Sen"
                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                    />
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                        Email Address *
                    </label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="receptionist@hospital.com"
                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                    />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                    <div>
                        <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                            Age
                        </label>
                        <input
                            type="number"
                            min="18"
                            max="100"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            placeholder="e.g. 28"
                            style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                        />
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                            Phone Number
                        </label>
                        <input
                            type="text"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="+91 98765 43210"
                            style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                        />
                    </div>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                        Joining Date
                    </label>
                    <input
                        type="date"
                        value={joiningDate}
                        onChange={(e) => setJoiningDate(e.target.value)}
                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                    />
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                        Assigned Hospital Campus
                    </label>
                    <select
                        value={hospitalId}
                        onChange={(e) => setHospitalId(e.target.value)}
                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                    >
                        <option value="">-- Unassigned / General --</option>
                        {hospitals.map((h) => (
                            <option key={h.id} value={h.id}>
                                {h.name} ({h.city})
                            </option>
                        ))}
                    </select>
                </div>

                <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            padding: "0.65rem 1.5rem",
                            borderRadius: "6px",
                            border: "none",
                            background: "#2563eb",
                            color: "#fff",
                            fontWeight: 600,
                            cursor: submitting ? "not-allowed" : "pointer"
                        }}
                    >
                        {submitting ? "Registering..." : "Add Receptionist"}
                    </button>
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            style={{
                                padding: "0.65rem 1.25rem",
                                borderRadius: "6px",
                                border: "1px solid #cbd5e1",
                                background: "#fff",
                                fontWeight: 500,
                                cursor: "pointer"
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </section>
    );
}
