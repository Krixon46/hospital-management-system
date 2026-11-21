import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function InventoryManagerList({ onAdd }) {
    const [managers, setManagers] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingManager, setEditingManager] = useState(null);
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
            const [mList, hList] = await Promise.all([
                api.getInventoryManagers(),
                api.getHospitals(),
            ]);
            setManagers(Array.isArray(mList) ? mList : []);
            setHospitals(Array.isArray(hList) ? hList : []);
        } catch (e) {
            setError(e.message || "Could not load inventory managers.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    function startEdit(mgr) {
        setEditingManager(mgr);
        setEditForm({
            name: mgr.name || "",
            age: mgr.age !== null && mgr.age !== undefined ? String(mgr.age) : "",
            phoneNumber: mgr.phoneNumber || "",
            joiningDate: mgr.joiningDate || "",
            hospitalId: mgr.hospitalId ? String(mgr.hospitalId) : "",
        });
    }

    async function handleSaveEdit(e) {
        e.preventDefault();
        if (!editingManager) return;
        setSaving(true);
        try {
            await api.updateInventoryManager(editingManager.id, {
                name: editForm.name.trim(),
                age: editForm.age ? parseInt(editForm.age, 10) : null,
                phoneNumber: editForm.phoneNumber.trim() || null,
                joiningDate: editForm.joiningDate || null,
                hospitalId: editForm.hospitalId ? parseInt(editForm.hospitalId, 10) : null,
            });
            setEditingManager(null);
            loadData();
        } catch (err) {
            alert(err.message || "Failed to update inventory manager.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="db-card">
                <p className="db-empty">Loading inventory managers...</p>
            </div>
        );
    }

    return (
        <div className="db-card">
            <div className="db-card__header">
                <div>
                    <h2 className="db-card__title">Inventory Managers</h2>
                    <p style={{ color: "#64748b", fontSize: "0.88rem", marginTop: "2px" }}>
                        Staff members responsible for medicine inventory &amp; stock management
                    </p>
                </div>
                {onAdd && (
                    <button className="db-btn primary" onClick={onAdd}>
                        + Add Inventory Manager
                    </button>
                )}
            </div>

            {error && <div className="db-error" style={{ margin: "1rem 0" }}>{error}</div>}

            {!error && managers.length === 0 && (
                <div className="db-empty">
                    No inventory managers registered yet. Click "+ Add Inventory Manager" to create one.
                </div>
            )}

            {managers.length > 0 && (
                <div className="db-table-wrap">
                    <table className="db-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Age</th>
                                <th>Phone</th>
                                <th>Joining Date</th>
                                <th>Assigned Campus</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {managers.map((mgr) => (
                                <tr key={mgr.id}>
                                    <td style={{ fontWeight: 600 }}>{mgr.name}</td>
                                    <td>{mgr.email}</td>
                                    <td>{mgr.age ?? "\u2014"}</td>
                                    <td>{mgr.phoneNumber || "\u2014"}</td>
                                    <td>{mgr.joiningDate || "\u2014"}</td>
                                    <td>
                                        <span className="db-badge" style={{ background: "#e0f2fe", color: "#0369a1" }}>
                                            {mgr.hospitalName || "Not Assigned"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="db-btn secondary"
                                            style={{ padding: "0.3rem 0.65rem", fontSize: "0.82rem" }}
                                            onClick={() => startEdit(mgr)}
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
            {editingManager && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1000,
                    padding: "1rem"
                }}>
                    <div className="db-card" style={{ width: "100%", maxWidth: 540, margin: 0 }}>
                        <div className="db-card__header">
                            <h2 className="db-card__title">Edit Inventory Manager</h2>
                            <button
                                type="button"
                                onClick={() => setEditingManager(null)}
                                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit} className="db-form" style={{ marginTop: "1rem" }}>
                            <div className="db-form__group" style={{ marginBottom: "1rem" }}>
                                <label className="db-form__label">Full Name</label>
                                <input
                                    type="text"
                                    className="db-form__input"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="db-form__row">
                                <div className="db-form__group">
                                    <label className="db-form__label">Age</label>
                                    <input
                                        type="number"
                                        className="db-form__input"
                                        value={editForm.age}
                                        onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                                        min="18"
                                        max="80"
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Phone Number</label>
                                    <input
                                        type="text"
                                        className="db-form__input"
                                        value={editForm.phoneNumber}
                                        onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="db-form__row">
                                <div className="db-form__group">
                                    <label className="db-form__label">Joining Date</label>
                                    <input
                                        type="date"
                                        className="db-form__input"
                                        value={editForm.joiningDate}
                                        onChange={(e) => setEditForm({ ...editForm, joiningDate: e.target.value })}
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Assigned Campus</label>
                                    <select
                                        className="db-form__input"
                                        value={editForm.hospitalId}
                                        onChange={(e) => setEditForm({ ...editForm, hospitalId: e.target.value })}
                                    >
                                        <option value="">-- Select Campus --</option>
                                        {hospitals.map((h) => (
                                            <option key={h.id} value={h.id}>
                                                {h.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
                                <button
                                    type="button"
                                    className="db-btn secondary"
                                    onClick={() => setEditingManager(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="db-btn primary"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
