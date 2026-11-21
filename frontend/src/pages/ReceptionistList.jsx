import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function ReceptionistList({ onAdd }) {
    const [receptionists, setReceptionists] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingRec, setEditingRec] = useState(null);
    const [editForm, setEditForm] = useState({
        name: "",
        age: "",
        phoneNumber: "",
        joiningDate: "",
        hospitalId: "",
    });
    const [saving, setSaving] = useState(false);

    async function loadData() {
        setLoading(true);
        setError("");
        try {
            const [rList, hList] = await Promise.all([
                api.getReceptionists(),
                api.getHospitals(),
            ]);
            setReceptionists(Array.isArray(rList) ? rList : []);
            setHospitals(Array.isArray(hList) ? hList : []);
        } catch (e) {
            setError(e.message || "Could not load receptionists.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    function startEdit(rec) {
        setEditingRec(rec);
        setEditForm({
            name: rec.name || "",
            age: rec.age !== null && rec.age !== undefined ? String(rec.age) : "",
            phoneNumber: rec.phoneNumber || "",
            joiningDate: rec.joiningDate || "",
            hospitalId: rec.campusId ? String(rec.campusId) : "",
        });
    }

    async function handleSaveEdit(e) {
        e.preventDefault();
        if (!editingRec) return;
        setSaving(true);
        try {
            await api.updateReceptionist(editingRec.id, {
                name: editForm.name.trim(),
                age: editForm.age ? parseInt(editForm.age, 10) : null,
                phoneNumber: editForm.phoneNumber.trim() || null,
                joiningDate: editForm.joiningDate || null,
                hospitalId: editForm.hospitalId ? parseInt(editForm.hospitalId, 10) : null,
            });
            setEditingRec(null);
            loadData();
        } catch (err) {
            alert(err.message || "Failed to update receptionist.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="hms-card">
                <p className="hms-muted">Loading receptionists...</p>
            </div>
        );
    }

    return (
        <section className="hms-card">
            <div className="hms-card__header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h2>Receptionists</h2>
                    <p className="hms-muted" style={{ margin: "0.25rem 0 0", fontSize: "0.85rem" }}>
                        Staff members assigned to front desk and appointment coordination.
                    </p>
                </div>
                {onAdd && (
                    <button className="hms-nav-button" onClick={onAdd} style={{ background: "#2563eb", color: "#fff" }}>
                        + Add Receptionist
                    </button>
                )}
            </div>

            {error && <p className="hms-error" role="alert">{error}</p>}

            {!error && receptionists.length === 0 && (
                <div style={{ textAlign: "center", padding: "2.5rem 1rem", color: "#64748b" }}>
                    <p>No receptionists registered yet.</p>
                </div>
            )}

            {receptionists.length > 0 && (
                <div style={{ overflowX: "auto", marginTop: "1rem" }}>
                    <table className="hms-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Age</th>
                                <th>Phone Number</th>
                                <th>Joining Date</th>
                                <th>Assigned Campus</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {receptionists.map((rec) => (
                                <tr key={rec.id}>
                                    <td style={{ fontWeight: 600 }}>{rec.name}</td>
                                    <td>{rec.email}</td>
                                    <td>{rec.age !== null && rec.age !== undefined ? rec.age : "—"}</td>
                                    <td>{rec.phoneNumber || "—"}</td>
                                    <td>{rec.joiningDate || "—"}</td>
                                    <td>
                                        {rec.campusName ? (
                                            <span style={{
                                                display: "inline-block",
                                                background: "#eff6ff",
                                                color: "#1d4ed8",
                                                borderRadius: "4px",
                                                padding: "2px 8px",
                                                fontSize: "0.8rem",
                                                fontWeight: 500
                                            }}>
                                                🏥 {rec.campusName}
                                            </span>
                                        ) : (
                                            <span style={{ color: "#94a3b8" }}>Unassigned</span>
                                        )}
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                        <button
                                            onClick={() => startEdit(rec)}
                                            style={{
                                                padding: "4px 10px",
                                                fontSize: "0.8rem",
                                                fontWeight: 500,
                                                background: "#f1f5f9",
                                                border: "1px solid #cbd5e1",
                                                borderRadius: "4px",
                                                cursor: "pointer",
                                            }}
                                        >
                                            Edit Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit Modal */}
            {editingRec && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(15, 23, 42, 0.6)",
                    backdropFilter: "blur(4px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1000,
                    padding: "1rem"
                }}>
                    <div style={{
                        background: "#ffffff",
                        borderRadius: "12px",
                        maxWidth: "500px",
                        width: "100%",
                        padding: "1.75rem",
                        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                            <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, color: "#0f172a" }}>
                                Edit Receptionist Details
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditingRec(null)}
                                style={{ background: "none", border: "none", fontSize: "1.25rem", cursor: "pointer", color: "#64748b" }}
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit}>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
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
                                        value={editForm.age}
                                        onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.phoneNumber}
                                        onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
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
                                    value={editForm.joiningDate}
                                    onChange={(e) => setEditForm({ ...editForm, joiningDate: e.target.value })}
                                    style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                                />
                            </div>

                            <div style={{ marginBottom: "1.5rem" }}>
                                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#334155", marginBottom: "0.3rem" }}>
                                    Assigned Hospital Campus
                                </label>
                                <select
                                    value={editForm.hospitalId}
                                    onChange={(e) => setEditForm({ ...editForm, hospitalId: e.target.value })}
                                    style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                                >
                                    <option value="">-- Select Campus --</option>
                                    {hospitals.map((h) => (
                                        <option key={h.id} value={h.id}>
                                            {h.name} ({h.city})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                                <button
                                    type="button"
                                    onClick={() => setEditingRec(null)}
                                    style={{
                                        padding: "0.6rem 1rem",
                                        borderRadius: "6px",
                                        border: "1px solid #cbd5e1",
                                        background: "#fff",
                                        fontWeight: 500,
                                        cursor: "pointer"
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    style={{
                                        padding: "0.6rem 1.25rem",
                                        borderRadius: "6px",
                                        border: "none",
                                        background: "#2563eb",
                                        color: "#fff",
                                        fontWeight: 600,
                                        cursor: saving ? "not-allowed" : "pointer"
                                    }}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}
