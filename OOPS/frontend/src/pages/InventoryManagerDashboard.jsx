import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function InventoryManagerDashboard({ user, onLogout }) {
    const [view, setView] = useState("inventory");
    const [medicines, setMedicines] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [editingMed, setEditingMed] = useState(null);
    const [editForm, setEditForm] = useState({
        name: "",
        category: "",
        description: "",
        quantity: 0,
        stockStatus: "IN_STOCK",
        expiryDate: "",
        hospitalId: "",
    });
    const [saving, setSaving] = useState(false);

    // New medicine form state
    const [newMed, setNewMed] = useState({
        name: "",
        category: "",
        description: "",
        quantity: 100,
        stockStatus: "IN_STOCK",
        expiryDate: "",
        hospitalId: "",
    });
    const [creatingMed, setCreatingMed] = useState(false);
    const [createSuccess, setCreateSuccess] = useState("");

    // Ambulance state
    const [ambulances, setAmbulances] = useState([]);
    const [editingAmb, setEditingAmb] = useState(null);
    const [ambForm, setAmbForm] = useState({ vehicleNumber: "", status: "AVAILABLE", hospitalId: "" });
    const [savingAmb, setSavingAmb] = useState(false);
    const [addingAmb, setAddingAmb] = useState(false);
    const [newAmb, setNewAmb] = useState({ vehicleNumber: "", status: "AVAILABLE", hospitalId: "" });

    async function loadData() {
        setLoading(true);
        setError("");
        try {
            const [meds, prof, hosps, ambs] = await Promise.all([
                api.getMedicines(),
                api.getInventoryProfile().catch(() => null),
                api.getInventoryHospitals().catch(() => []),
                api.getAmbulances().catch(() => []),
            ]);
            setMedicines(Array.isArray(meds) ? meds : []);
            setProfile(prof);
            setHospitals(Array.isArray(hosps) ? hosps : []);
            setAmbulances(Array.isArray(ambs) ? ambs : []);
            if (hosps && hosps.length > 0 && !newMed.hospitalId) {
                setNewMed((prev) => ({ ...prev, hospitalId: String(hosps[0].id) }));
            }
        } catch (err) {
            setError(err.message || "Failed to load inventory data.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    function startEdit(med) {
        setEditingMed(med);
        setEditForm({
            name: med.name || "",
            category: med.category || "",
            description: med.description || "",
            quantity: med.quantity !== null && med.quantity !== undefined ? med.quantity : 0,
            stockStatus: med.stockStatus || "IN_STOCK",
            expiryDate: med.expiryDate || "",
            hospitalId: med.hospitalId ? String(med.hospitalId) : "",
        });
    }

    async function handleSaveEdit(e) {
        e.preventDefault();
        if (!editingMed) return;
        setSaving(true);
        try {
            await api.updateMedicine(editingMed.id, {
                name: editForm.name.trim(),
                category: editForm.category.trim() || null,
                description: editForm.description.trim() || null,
                quantity: parseInt(editForm.quantity, 10) || 0,
                stockStatus: editForm.stockStatus,
                expiryDate: editForm.expiryDate || null,
                hospitalId: editForm.hospitalId ? parseInt(editForm.hospitalId, 10) : null,
            });
            setEditingMed(null);
            loadData();
        } catch (err) {
            alert(err.message || "Failed to update medicine.");
        } finally {
            setSaving(false);
        }
    }

    async function handleCreateMedicine(e) {
        e.preventDefault();
        setError("");
        setCreateSuccess("");
        if (!newMed.name.trim()) {
            setError("Medicine name is required.");
            return;
        }
        setCreatingMed(true);
        try {
            await api.addMedicine({
                name: newMed.name.trim(),
                category: newMed.category.trim() || null,
                description: newMed.description.trim() || null,
                quantity: parseInt(newMed.quantity, 10) || 0,
                stockStatus: newMed.stockStatus,
                expiryDate: newMed.expiryDate || null,
                hospitalId: newMed.hospitalId ? parseInt(newMed.hospitalId, 10) : null,
            });
            setCreateSuccess("Medicine added to inventory successfully!");
            setNewMed({
                name: "",
                category: "",
                description: "",
                quantity: 100,
                stockStatus: "IN_STOCK",
                expiryDate: "",
                hospitalId: hospitals[0]?.id ? String(hospitals[0].id) : "",
            });
            loadData();
            setTimeout(() => {
                setView("inventory");
                setCreateSuccess("");
            }, 1200);
        } catch (err) {
            setError(err.message || "Failed to add medicine.");
        } finally {
            setCreatingMed(false);
        }
    }

    const filteredMedicines = medicines.filter((m) => {
        const matchesSearch =
            m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (m.category && m.category.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus =
            statusFilter === "ALL" || m.stockStatus === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalMedicines = medicines.length;
    const inStockCount = medicines.filter((m) => m.stockStatus === "IN_STOCK").length;
    const lowStockCount = medicines.filter((m) => m.stockStatus === "LOW_STOCK").length;
    const outOfStockCount = medicines.filter((m) => m.stockStatus === "OUT_OF_STOCK").length;

    const displayName = profile?.name || user.user?.name || "Inventory Manager";
    const initials = displayName.charAt(0).toUpperCase();

    const navItems = [
        { key: "inventory", label: "Medicines Inventory", icon: "💊" },
        { key: "add-medicine", label: "Add Medicine", icon: "➕" },
        { key: "ambulances", label: "Ambulance Fleet", icon: "🚑" },
        { key: "profile", label: "My Profile", icon: "👤" },
    ];

    function isExpired(dateStr) {
        if (!dateStr) return false;
        return new Date(dateStr) < new Date(new Date().toDateString());
    }

    function getStockBadge(status, expiryDate) {
        if (isExpired(expiryDate)) {
            return <span className="db-badge expired">⚠️ EXPIRED</span>;
        }
        if (status === "IN_STOCK") {
            return <span className="db-badge completed" style={{ background: "#dcfce7", color: "#166534" }}>In Stock</span>;
        }
        if (status === "LOW_STOCK") {
            return <span className="db-badge pending" style={{ background: "#fef3c7", color: "#92400e" }}>Low Stock</span>;
        }
        return <span className="db-badge cancelled" style={{ background: "#fee2e2", color: "#991b1b" }}>Out of Stock</span>;
    }

    return (
        <div className="db-layout">
            {/* Sidebar */}
            <aside className="db-sidebar">
                <div className="db-sidebar__brand">
                    <div className="db-brand-icon">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 6v12M6 12h12" />
                        </svg>
                    </div>
                    <div className="db-brand-text">
                        <div className="db-brand-title">Total<span>Care</span></div>
                        <div className="db-brand-subtitle">Inventory Portal</div>
                    </div>
                </div>

                <nav className="db-nav">
                    {navItems.map((item) => (
                        <button
                            key={item.key}
                            className={`db-nav__item ${view === item.key ? "active" : ""}`}
                            onClick={() => { setView(item.key); setError(""); }}
                        >
                            <span className="db-nav__icon">{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="db-sidebar__footer">
                    <div className="db-user-pill">
                        <div className="db-user-pill__avatar">{initials}</div>
                        <div className="db-user-pill__info">
                            <div className="db-user-pill__name">{displayName}</div>
                            <div className="db-user-pill__role">Inventory Manager</div>
                        </div>
                    </div>
                    <button className="db-nav__item db-logout-btn" onClick={onLogout}>
                        <span className="db-nav__icon">🚪</span>
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="db-main">
                <header className="db-topbar">
                    <div>
                        <h1 className="db-topbar__title">
                            {view === "inventory" && "Medicine Inventory & Stock"}
                            {view === "add-medicine" && "Add New Medicine"}
                            {view === "ambulances" && "Ambulance Fleet Management"}
                            {view === "profile" && "Manager Profile"}
                        </h1>
                        <p className="db-topbar__subtitle">
                            {view === "inventory" && "Track stock status, quantities, and update catalog"}
                            {view === "add-medicine" && "Register new pharmaceutical stock into the system"}
                            {view === "ambulances" && "Manage ambulance units, dispatch status and availability"}
                            {view === "profile" && "Personal and campus details"}
                        </p>
                    </div>
                </header>

                <div className="db-content">
                    {error && <div className="db-error" style={{ marginBottom: "1rem" }}>{error}</div>}

                    {/* Inventory View */}
                    {view === "inventory" && (
                        <>
                            {/* Summary KPI Cards */}
                            <div className="db-stats" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                                <div className="db-stat blue">
                                    <div className="db-stat__label">Total Medicines</div>
                                    <div className="db-stat__value">{loading ? "..." : totalMedicines}</div>
                                </div>
                                <div className="db-stat green">
                                    <div className="db-stat__label">In Stock</div>
                                    <div className="db-stat__value">{loading ? "..." : inStockCount}</div>
                                </div>
                                <div className="db-stat amber">
                                    <div className="db-stat__label">Low Stock</div>
                                    <div className="db-stat__value">{loading ? "..." : lowStockCount}</div>
                                </div>
                                <div className="db-stat" style={{ borderLeft: "4px solid #ef4444" }}>
                                    <div className="db-stat__label">Out of Stock</div>
                                    <div className="db-stat__value" style={{ color: "#ef4444" }}>
                                        {loading ? "..." : outOfStockCount}
                                    </div>
                                </div>
                            </div>

                            {/* Table Card */}
                            <div className="db-card">
                                <div className="db-card__header" style={{ flexWrap: "wrap", gap: "1rem" }}>
                                    <div>
                                        <h2 className="db-card__title">Medicine Stock List</h2>
                                        <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                            Edit quantity and stock status directly
                                        </p>
                                    </div>
                                    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                                        <input
                                            type="text"
                                            className="db-form__input"
                                            placeholder="Search medicine or category..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            style={{ maxWidth: 220, padding: "0.4rem 0.75rem" }}
                                        />
                                        <select
                                            className="db-form__input"
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                            style={{ maxWidth: 160, padding: "0.4rem 0.75rem" }}
                                        >
                                            <option value="ALL">All Statuses</option>
                                            <option value="IN_STOCK">In Stock</option>
                                            <option value="LOW_STOCK">Low Stock</option>
                                            <option value="OUT_OF_STOCK">Out of Stock</option>
                                        </select>
                                        <button className="db-btn primary" onClick={() => setView("add-medicine")}>
                                            + Add Medicine
                                        </button>
                                    </div>
                                </div>

                                {filteredMedicines.length === 0 ? (
                                    <div className="db-empty">
                                        No medicines found matching the current search/filter.
                                    </div>
                                ) : (
                                    <div className="db-table-wrap">
                                        <table className="db-table">
                                            <thead>
                                                <tr>
                                                    <th>Medicine Name</th>
                                                    <th>Category</th>
                                                    <th>Quantity Available</th>
                                                    <th>Stock Status</th>
                                                    <th>Expiry Date</th>
                                                    <th>Campus</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredMedicines.map((med) => (
                                                    <tr key={med.id}>
                                                        <td>
                                                            <div style={{ fontWeight: 600, color: "#0f172a" }}>
                                                                {med.name}
                                                            </div>
                                                            {med.description && (
                                                                <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                                                                    {med.description}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <span className="db-badge" style={{ background: "#f1f5f9", color: "#475569" }}>
                                                                {med.category || "General"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <strong style={{ fontSize: "1rem" }}>{med.quantity}</strong> units
                                                        </td>
                                                        <td>{getStockBadge(med.stockStatus, med.expiryDate)}</td>
                                                        <td style={{ color: isExpired(med.expiryDate) ? "#dc2626" : "inherit", fontWeight: isExpired(med.expiryDate) ? 600 : "normal" }}>
                                                            {med.expiryDate || "—"}
                                                            {isExpired(med.expiryDate) && (
                                                                <span style={{ display: "block", fontSize: "0.7rem", color: "#dc2626" }}>⚠️ Expired</span>
                                                            )}
                                                        </td>
                                                        <td>{med.hospitalName || "Central Campus"}</td>
                                                        <td>
                                                            <button
                                                                className="db-btn secondary"
                                                                style={{ padding: "0.35rem 0.75rem", fontSize: "0.82rem" }}
                                                                onClick={() => startEdit(med)}
                                                            >
                                                                Edit Stock
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {/* Add Medicine View */}
                    {view === "add-medicine" && (
                        <div className="db-card" style={{ maxWidth: 640 }}>
                            <div className="db-card__header">
                                <h2 className="db-card__title">Add Medicine to Catalog</h2>
                            </div>

                            {createSuccess && (
                                <div style={{ background: "#f0fdf4", color: "#166534", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1rem" }}>
                                    {createSuccess}
                                </div>
                            )}

                            <form onSubmit={handleCreateMedicine} className="db-form">
                                <div className="db-form__row">
                                    <div className="db-form__group">
                                        <label className="db-form__label">Medicine Name *</label>
                                        <input
                                            type="text"
                                            className="db-form__input"
                                            value={newMed.name}
                                            onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                                            placeholder="e.g. Paracetamol 500mg"
                                            required
                                        />
                                    </div>
                                    <div className="db-form__group">
                                        <label className="db-form__label">Category</label>
                                        <input
                                            type="text"
                                            className="db-form__input"
                                            value={newMed.category}
                                            onChange={(e) => setNewMed({ ...newMed, category: e.target.value })}
                                            placeholder="e.g. Analgesic, Antibiotic, Antacid"
                                        />
                                    </div>
                                </div>

                                <div className="db-form__group" style={{ marginBottom: "1rem" }}>
                                    <label className="db-form__label">Description</label>
                                    <input
                                        type="text"
                                        className="db-form__input"
                                        value={newMed.description}
                                        onChange={(e) => setNewMed({ ...newMed, description: e.target.value })}
                                        placeholder="e.g. For pain relief and fever reduction"
                                    />
                                </div>

                                <div className="db-form__row">
                                    <div className="db-form__group">
                                        <label className="db-form__label">Quantity Present *</label>
                                        <input
                                            type="number"
                                            className="db-form__input"
                                            value={newMed.quantity}
                                            onChange={(e) => setNewMed({ ...newMed, quantity: e.target.value })}
                                            min="0"
                                            required
                                        />
                                    </div>
                                    <div className="db-form__group">
                                        <label className="db-form__label">Stock Status *</label>
                                        <select
                                            className="db-form__input"
                                            value={newMed.stockStatus}
                                            onChange={(e) => setNewMed({ ...newMed, stockStatus: e.target.value })}
                                        >
                                            <option value="IN_STOCK">IN_STOCK (Available)</option>
                                            <option value="LOW_STOCK">LOW_STOCK (Running Low)</option>
                                            <option value="OUT_OF_STOCK">OUT_OF_STOCK (Depleted)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="db-form__row">
                                    <div className="db-form__group">
                                        <label className="db-form__label">Expiry Date</label>
                                        <input
                                            type="date"
                                            className="db-form__input"
                                            value={newMed.expiryDate}
                                            onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="db-form__group">
                                        <label className="db-form__label">Campus / Hospital</label>
                                        <select
                                            className="db-form__input"
                                            value={newMed.hospitalId}
                                            onChange={(e) => setNewMed({ ...newMed, hospitalId: e.target.value })}
                                        >
                                            <option value="">-- Central Campus --</option>
                                            {hospitals.map((h) => (
                                                <option key={h.id} value={h.id}>
                                                    {h.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem" }}>
                                    <button type="submit" className="db-btn primary" disabled={creatingMed}>
                                        {creatingMed ? "Adding..." : "Add Medicine to Catalog"}
                                    </button>
                                    <button
                                        type="button"
                                        className="db-btn secondary"
                                        onClick={() => setView("inventory")}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                                        {/* Ambulance Fleet View */}
                    {view === "ambulances" && (() => {
                        const availableCount = ambulances.filter(a => a.status === "AVAILABLE").length;
                        const dispatchedCount = ambulances.filter(a => a.status === "DISPATCHED").length;
                        const maintenanceCount = ambulances.filter(a => a.status === "MAINTENANCE").length;

                        const ambStatusBadge = (status) => {
                            if (status === "AVAILABLE") return <span className="db-badge completed" style={{ background: "#dcfce7", color: "#166534" }}>Available</span>;
                            if (status === "DISPATCHED") return <span className="db-badge cancelled" style={{ background: "#fee2e2", color: "#991b1b" }}>Dispatched</span>;
                            return <span className="db-badge pending" style={{ background: "#fef3c7", color: "#92400e" }}>Maintenance</span>;
                        };

                        return (
                            <>
                                <div className="db-stats" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", marginBottom: "1.5rem" }}>
                                    <div className="db-stat blue"><div className="db-stat__label">Total Fleet</div><div className="db-stat__value">{ambulances.length}</div></div>
                                    <div className="db-stat green"><div className="db-stat__label">Available</div><div className="db-stat__value">{availableCount}</div></div>
                                    <div className="db-stat" style={{ borderLeft: "4px solid #ef4444" }}><div className="db-stat__label">Dispatched</div><div className="db-stat__value" style={{ color: "#ef4444" }}>{dispatchedCount}</div></div>
                                    <div className="db-stat amber"><div className="db-stat__label">Maintenance</div><div className="db-stat__value">{maintenanceCount}</div></div>
                                </div>

                                <div className="db-card">
                                    <div className="db-card__header" style={{ flexWrap: "wrap", gap: "1rem" }}>
                                        <div>
                                            <h2 className="db-card__title">Ambulance Units</h2>
                                            <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                                Update status to AVAILABLE when a unit returns from dispatch
                                            </p>
                                        </div>
                                        <button className="db-btn primary" onClick={() => setAddingAmb(true)}>+ Add Ambulance</button>
                                    </div>

                                    {ambulances.length === 0 ? (
                                        <div className="db-empty">No ambulances registered yet. Add units to manage the fleet.</div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>Vehicle Number</th>
                                                        <th>Status</th>
                                                        <th>Campus</th>
                                                        <th>Last Updated</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {ambulances.map(amb => (
                                                        <tr key={amb.id}>
                                                            <td><strong style={{ fontFamily: "monospace", fontSize: "1rem" }}>{amb.vehicleNumber}</strong></td>
                                                            <td>{ambStatusBadge(amb.status)}</td>
                                                            <td>{amb.hospitalName || "Central Campus"}</td>
                                                            <td style={{ fontSize: "0.82rem", color: "#64748b" }}>{amb.lastUpdated ? new Date(amb.lastUpdated).toLocaleString() : "\u2014"}</td>
                                                            <td>
                                                                <button className="db-btn secondary" style={{ padding: "0.35rem 0.75rem", fontSize: "0.82rem" }}
                                                                    onClick={() => { setEditingAmb(amb); setAmbForm({ vehicleNumber: amb.vehicleNumber, status: amb.status, hospitalId: amb.hospitalId ? String(amb.hospitalId) : "" }); }}
                                                                >Edit Status</button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                {/* Add Ambulance Modal */}
                                {addingAmb && (
                                    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                                        <div className="db-card" style={{ width: "100%", maxWidth: 480, margin: 0 }}>
                                            <div className="db-card__header">
                                                <h2 className="db-card__title">Add New Ambulance</h2>
                                                <button type="button" onClick={() => setAddingAmb(false)} style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}>{"\u2715"}</button>
                                            </div>
                                            <div className="db-form" style={{ marginTop: "1rem" }}>
                                                <div className="db-form__group" style={{ marginBottom: "1rem" }}>
                                                    <label className="db-form__label">Vehicle Number *</label>
                                                    <input type="text" className="db-form__input" placeholder="e.g. AMB-001" value={newAmb.vehicleNumber} onChange={e => setNewAmb({ ...newAmb, vehicleNumber: e.target.value })} />
                                                </div>
                                                <div className="db-form__row">
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Status</label>
                                                        <select className="db-form__input" value={newAmb.status} onChange={e => setNewAmb({ ...newAmb, status: e.target.value })}>
                                                            <option value="AVAILABLE">Available</option>
                                                            <option value="DISPATCHED">Dispatched</option>
                                                            <option value="MAINTENANCE">Maintenance</option>
                                                        </select>
                                                    </div>
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Campus</label>
                                                        <select className="db-form__input" value={newAmb.hospitalId} onChange={e => setNewAmb({ ...newAmb, hospitalId: e.target.value })}>
                                                            <option value="">-- Central Campus --</option>
                                                            {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                                                        </select>
                                                    </div>
                                                </div>
                                                <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                                                    <button className="db-btn primary" disabled={savingAmb || !newAmb.vehicleNumber.trim()} onClick={async () => {
                                                        setSavingAmb(true);
                                                        try {
                                                            await api.addAmbulance({ vehicleNumber: newAmb.vehicleNumber.trim(), status: newAmb.status, hospitalId: newAmb.hospitalId ? parseInt(newAmb.hospitalId) : null });
                                                            setAddingAmb(false); setNewAmb({ vehicleNumber: "", status: "AVAILABLE", hospitalId: "" }); loadData();
                                                        } catch (e) { setError(e.message || "Failed to add ambulance."); }
                                                        finally { setSavingAmb(false); }
                                                    }}>{savingAmb ? "Adding..." : "Add Ambulance"}</button>
                                                    <button className="db-btn secondary" onClick={() => setAddingAmb(false)}>Cancel</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Edit Ambulance Modal */}
                                {editingAmb && (
                                    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
                                        <div className="db-card" style={{ width: "100%", maxWidth: 480, margin: 0 }}>
                                            <div className="db-card__header">
                                                <h2 className="db-card__title">Update Ambulance</h2>
                                                <button type="button" onClick={() => setEditingAmb(null)} style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}>{"\u2715"}</button>
                                            </div>
                                            <div className="db-form" style={{ marginTop: "1rem" }}>
                                                <div className="db-form__group" style={{ marginBottom: "1rem" }}>
                                                    <label className="db-form__label">Vehicle Number</label>
                                                    <input type="text" className="db-form__input" value={ambForm.vehicleNumber} onChange={e => setAmbForm({ ...ambForm, vehicleNumber: e.target.value })} />
                                                </div>
                                                <div className="db-form__row">
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Status</label>
                                                        <select className="db-form__input" value={ambForm.status} onChange={e => setAmbForm({ ...ambForm, status: e.target.value })}>
                                                            <option value="AVAILABLE">Available</option>
                                                            <option value="DISPATCHED">Dispatched</option>
                                                            <option value="MAINTENANCE">Maintenance</option>
                                                        </select>
                                                    </div>
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Campus</label>
                                                        <select className="db-form__input" value={ambForm.hospitalId} onChange={e => setAmbForm({ ...ambForm, hospitalId: e.target.value })}>
                                                            <option value="">-- Central Campus --</option>
                                                            {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                                                        </select>
                                                    </div>
                                                </div>
                                                <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                                                    <button className="db-btn primary" disabled={savingAmb} onClick={async () => {
                                                        setSavingAmb(true);
                                                        try {
                                                            await api.updateAmbulance(editingAmb.id, { vehicleNumber: ambForm.vehicleNumber.trim(), status: ambForm.status, hospitalId: ambForm.hospitalId ? parseInt(ambForm.hospitalId) : null });
                                                            setEditingAmb(null); loadData();
                                                        } catch (e) { setError(e.message || "Failed to update ambulance."); }
                                                        finally { setSavingAmb(false); }
                                                    }}>{savingAmb ? "Saving..." : "Save Changes"}</button>
                                                    <button className="db-btn secondary" onClick={() => setEditingAmb(null)}>Cancel</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        );
                    })()}

                    {/* Profile View */}
                    {view === "profile" && (
                        <div className="db-card" style={{ maxWidth: 600 }}>
                            <div className="db-card__header">
                                <h2 className="db-card__title">Inventory Manager Profile</h2>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", margin: "1.5rem 0", paddingBottom: "1.5rem", borderBottom: "1px solid #e2e8f0" }}>
                                <div style={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: "50%",
                                    background: "linear-gradient(135deg, #0ea5e9, #0284c7)",
                                    color: "#fff",
                                    fontSize: "2rem",
                                    fontWeight: 700,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center"
                                }}>
                                    {initials}
                                </div>
                                <div>
                                    <h3 style={{ fontSize: "1.3rem", fontWeight: 700, margin: 0, color: "#0f172a" }}>
                                        {displayName}
                                    </h3>
                                    <p style={{ color: "#64748b", margin: "2px 0 6px" }}>{profile?.email || user.user?.email}</p>
                                    <span className="db-badge" style={{ background: "#dbeafe", color: "#1e40af" }}>
                                        Role: Inventory Manager
                                    </span>
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
                                <div>
                                    <div style={{ fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>
                                        Age
                                    </div>
                                    <div style={{ fontSize: "1.05rem", fontWeight: 500, color: "#1e293b", marginTop: "4px" }}>
                                        {profile?.age ? `${profile.age} years` : "Not specified"}
                                    </div>
                                </div>

                                <div>
                                    <div style={{ fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>
                                        Phone Number
                                    </div>
                                    <div style={{ fontSize: "1.05rem", fontWeight: 500, color: "#1e293b", marginTop: "4px" }}>
                                        {profile?.phoneNumber || "Not specified"}
                                    </div>
                                </div>

                                <div>
                                    <div style={{ fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>
                                        Joining Date
                                    </div>
                                    <div style={{ fontSize: "1.05rem", fontWeight: 500, color: "#1e293b", marginTop: "4px" }}>
                                        {profile?.joiningDate || "Not specified"}
                                    </div>
                                </div>

                                <div>
                                    <div style={{ fontSize: "0.82rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>
                                        Assigned Campus
                                    </div>
                                    <div style={{ fontSize: "1.05rem", fontWeight: 500, color: "#1e293b", marginTop: "4px" }}>
                                        {profile?.hospitalName || "Total Care Central Hospital"}
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: "2rem", padding: "1rem", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                                <p style={{ fontSize: "0.85rem", color: "#64748b", margin: 0 }}>
                                    ℹ️ Need to update your profile or change campus? Please contact the Hospital Administrator.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Medicine Modal */}
            {editingMed && (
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
                            <div>
                                <h2 className="db-card__title">Edit Medicine &amp; Stock</h2>
                                <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                    Update stock status and current quantity
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingMed(null)}
                                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit} className="db-form" style={{ marginTop: "1rem" }}>
                            <div className="db-form__row">
                                <div className="db-form__group">
                                    <label className="db-form__label">Medicine Name</label>
                                    <input
                                        type="text"
                                        className="db-form__input"
                                        value={editForm.name}
                                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Category</label>
                                    <input
                                        type="text"
                                        className="db-form__input"
                                        value={editForm.category}
                                        onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="db-form__group" style={{ marginBottom: "1rem" }}>
                                <label className="db-form__label">Description</label>
                                <input
                                    type="text"
                                    className="db-form__input"
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                />
                            </div>

                            <div className="db-form__row">
                                <div className="db-form__group">
                                    <label className="db-form__label">Quantity Present</label>
                                    <input
                                        type="number"
                                        className="db-form__input"
                                        value={editForm.quantity}
                                        onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                                        min="0"
                                        required
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Stock Status</label>
                                    <select
                                        className="db-form__input"
                                        value={editForm.stockStatus}
                                        onChange={(e) => setEditForm({ ...editForm, stockStatus: e.target.value })}
                                    >
                                        <option value="IN_STOCK">IN_STOCK (Available)</option>
                                        <option value="LOW_STOCK">LOW_STOCK (Running Low)</option>
                                        <option value="OUT_OF_STOCK">OUT_OF_STOCK (Depleted)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="db-form__row">
                                <div className="db-form__group">
                                    <label className="db-form__label">Expiry Date</label>
                                    <input
                                        type="date"
                                        className="db-form__input"
                                        value={editForm.expiryDate}
                                        onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Campus</label>
                                    <select
                                        className="db-form__input"
                                        value={editForm.hospitalId}
                                        onChange={(e) => setEditForm({ ...editForm, hospitalId: e.target.value })}
                                    >
                                        <option value="">-- Central Campus --</option>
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
                                    onClick={() => setEditingMed(null)}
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
