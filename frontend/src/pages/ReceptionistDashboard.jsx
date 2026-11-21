import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import OfficialReportModal from "../components/OfficialReportModal";

export default function ReceptionistDashboard({ user, onLogout }) {
    const [view, setView] = useState("appointments");
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [ambulances, setAmbulances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    // Search and filter for appointments
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    // Booking form state
    const [patientMode, setPatientMode] = useState("existing"); // "existing" | "new"
    const [bookingForm, setBookingForm] = useState({
        patientId: "",
        patientEmail: "",
        doctorId: "",
        hospitalId: "",
        appointmentDate: new Date().toISOString().split("T")[0],
        appointmentTime: "10:00",
        type: "GENERAL",
        notes: "",
    });

    const [newPatientForm, setNewPatientForm] = useState({
        name: "",
        email: "",
        age: "",
        gender: "Male",
    });

    const [bookingSubmitting, setBookingSubmitting] = useState(false);

    // Patient Timeline state
    const [timelineData, setTimelineData] = useState(null);
    const [timelineLoading, setTimelineLoading] = useState(false);

    // Report modal preview state
    const [previewReport, setPreviewReport] = useState(null);

    // Patient edit / upgrade from emergency state
    const [editingPatient, setEditingPatient] = useState(null);
    const [patientEditForm, setPatientEditForm] = useState({
        name: "",
        email: "",
        age: "",
        gender: "Male",
        medicalIssue: "",
    });
    const [savingPatient, setSavingPatient] = useState(false);

    // Appointment edit / assign doctor & ambulance state
    const [editingAppt, setEditingAppt] = useState(null);
    const [editApptForm, setEditApptForm] = useState({
        doctorId: "",
        ambulanceNumber: "NONE",
        hospitalId: "",
        status: "CONFIRMED",
        appointmentDate: "",
        appointmentTime: "",
        notes: "",
        patientEmail: "",
        patientName: "",
    });
    const [savingAppt, setSavingAppt] = useState(false);

    // Emergency alert prompt dismissed tracking
    const [dismissedEmergencyIds, setDismissedEmergencyIds] = useState([]);

    async function loadData() {
        setError("");
        try {
            const [appts, pts, docs, hosps, ambs] = await Promise.all([
                api.getReceptionistAppointments(),
                api.getReceptionistPatients(),
                api.getReceptionistDoctors(),
                api.getReceptionistHospitals(),
                api.getReceptionistAmbulances().catch(() => []),
            ]);
            setAppointments(Array.isArray(appts) ? appts : []);
            setPatients(Array.isArray(pts) ? pts : []);
            setDoctors(Array.isArray(docs) ? docs : []);
            setHospitals(Array.isArray(hosps) ? hosps : []);
            setAmbulances(Array.isArray(ambs) ? ambs : []);
        } catch (e) {
            setError(e.message || "Failed to load receptionist data.");
        } finally {
            setLoading(false);
        }
    }

    // Initial load + Auto-polling every 5 seconds for real-time emergency notifications
    useEffect(() => {
        loadData();
        const pollTimer = setInterval(() => {
            Promise.all([
                api.getReceptionistAppointments(),
                api.getReceptionistAmbulances().catch(() => []),
            ]).then(([latestAppts, latestAmbs]) => {
                if (Array.isArray(latestAppts)) setAppointments(latestAppts);
                if (Array.isArray(latestAmbs)) setAmbulances(latestAmbs);
            }).catch(() => {});
        }, 5000);
        return () => clearInterval(pollTimer);
    }, []);

    // Filter appointments
    const filteredAppts = appointments.filter((a) => {
        const matchesStatus =
            statusFilter === "ALL" ||
            (statusFilter === "EMERGENCY" ? a.type === "EMERGENCY" : a.status === statusFilter);
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
            !q ||
            (a.bookingId && a.bookingId.toLowerCase().includes(q)) ||
            (a.patientName && a.patientName.toLowerCase().includes(q)) ||
            (a.doctorName && a.doctorName.toLowerCase().includes(q)) ||
            (a.ambulanceNumber && a.ambulanceNumber.toLowerCase().includes(q)) ||
            (a.hospitalName && a.hospitalName.toLowerCase().includes(q));
        return matchesStatus && matchesQuery;
    });

    // Active emergencies that need doctor or ambulance attention
    const activeEmergencies = appointments.filter(
        (a) => a.type === "EMERGENCY" && a.status !== "CANCELLED" && a.status !== "COMPLETED"
    );

    const pendingPromptEmergencies = activeEmergencies.filter(
        (a) => !dismissedEmergencyIds.includes(a.id)
    );

    // Auto-select hospital when doctor is selected
    const handleDoctorSelect = (doctorId) => {
        setBookingForm((prev) => {
            const doc = doctors.find((d) => String(d.id) === String(doctorId));
            return {
                ...prev,
                doctorId,
                hospitalId: doc && doc.hospitalId ? String(doc.hospitalId) : prev.hospitalId,
            };
        });
    };

    const handleBookSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccessMsg("");

        if (!bookingForm.doctorId) {
            setError("Please select a practicing doctor.");
            return;
        }

        if (patientMode === "existing" && !bookingForm.patientId) {
            setError("Please select an existing patient.");
            return;
        }

        if (patientMode === "new") {
            if (!newPatientForm.name.trim() || !newPatientForm.email.trim()) {
                setError("Please provide patient name and email.");
                return;
            }
        }

        setBookingSubmitting(true);
        try {
            const payload = {
                doctorId: parseInt(bookingForm.doctorId, 10),
                hospitalId: bookingForm.hospitalId ? parseInt(bookingForm.hospitalId, 10) : null,
                appointmentDate: bookingForm.appointmentDate,
                appointmentTime: bookingForm.appointmentTime,
                type: bookingForm.type,
                notes: bookingForm.notes.trim() || null,
            };

            if (patientMode === "existing") {
                const selectedPatient = patients.find((p) => String(p.id) === String(bookingForm.patientId));
                payload.patientId = parseInt(bookingForm.patientId, 10);
                if (selectedPatient && selectedPatient.email) {
                    payload.patientEmail = selectedPatient.email;
                }
            } else {
                payload.newPatientName = newPatientForm.name.trim();
                payload.newPatientEmail = newPatientForm.email.trim();
                payload.newPatientAge = newPatientForm.age ? parseInt(newPatientForm.age, 10) : null;
                payload.newPatientGender = newPatientForm.gender;
            }

            const res = await api.bookReceptionistAppointment(payload);
            setSuccessMsg(`Appointment booked successfully! Booking Reference: ${res.bookingId || `#${res.id}`}`);
            setBookingForm({
                patientId: "",
                patientEmail: "",
                doctorId: "",
                hospitalId: "",
                appointmentDate: new Date().toISOString().split("T")[0],
                appointmentTime: "10:00",
                type: "GENERAL",
                notes: "",
            });
            setNewPatientForm({ name: "", email: "", age: "", gender: "Male" });
            loadData();
            setTimeout(() => {
                setView("appointments");
                setSuccessMsg("");
            }, 1800);
        } catch (err) {
            setError(err.message || "Failed to book appointment.");
        } finally {
            setBookingSubmitting(false);
        }
    };

    const handleUpdateStatus = async (apptId, nextStatus) => {
        try {
            await api.updateReceptionistAppointmentStatus(apptId, nextStatus);
            setSuccessMsg(`Appointment status updated to ${nextStatus}.`);
            setTimeout(() => setSuccessMsg(""), 3000);
            loadData();
        } catch (err) {
            setError(err.message || "Failed to update appointment status.");
        }
    };

    // Open Edit & Assign Appointment modal
    const handleOpenEditAppt = (appt) => {
        setEditingAppt(appt);
        // Normalize time to HH:mm string
        let formattedTime = "10:00";
        if (appt.appointmentTime) {
            if (typeof appt.appointmentTime === "string") {
                formattedTime = appt.appointmentTime.substring(0, 5);
            } else if (Array.isArray(appt.appointmentTime)) {
                const hh = String(appt.appointmentTime[0]).padStart(2, "0");
                const mm = String(appt.appointmentTime[1] || 0).padStart(2, "0");
                formattedTime = `${hh}:${mm}`;
            }
        }
        setEditApptForm({
            doctorId: appt.doctorId ? String(appt.doctorId) : (doctors[0] ? String(doctors[0].id) : ""),
            ambulanceNumber: appt.ambulanceNumber || "NONE",
            hospitalId: appt.hospitalId ? String(appt.hospitalId) : "",
            status: appt.status || "CONFIRMED",
            appointmentDate: appt.appointmentDate || new Date().toISOString().split("T")[0],
            appointmentTime: formattedTime,
            notes: appt.notes || "",
            patientEmail: appt.patientEmail && !appt.patientEmail.includes("@pending-gmail.local") && !appt.patientEmail.includes("@emergency.local")
                ? appt.patientEmail
                : "",
            patientName: appt.patientName || "",
        });
    };

    // Save Edit & Assign Appointment changes
    const handleSaveAppt = async (e) => {
        e.preventDefault();
        if (!editingAppt) return;
        setSavingAppt(true);
        setError("");
        try {
            const payload = {
                doctorId: editApptForm.doctorId ? parseInt(editApptForm.doctorId, 10) : null,
                ambulanceNumber: editApptForm.ambulanceNumber,
                hospitalId: editApptForm.hospitalId ? parseInt(editApptForm.hospitalId, 10) : null,
                status: editApptForm.status,
                appointmentDate: editApptForm.appointmentDate,
                appointmentTime: editApptForm.appointmentTime,
                notes: editApptForm.notes,
                patientEmail: editApptForm.patientEmail ? editApptForm.patientEmail.trim() : null,
                patientName: editApptForm.patientName ? editApptForm.patientName.trim() : null,
            };
            await api.updateReceptionistAppointment(editingAppt.id, payload);
            setSuccessMsg(
                editingAppt.type === "EMERGENCY"
                    ? `Emergency response assignments for #${editingAppt.bookingId || editingAppt.id} saved!`
                    : `Appointment #${editingAppt.bookingId || editingAppt.id} updated successfully!`
            );
            setTimeout(() => setSuccessMsg(""), 3500);
            setEditingAppt(null);
            await loadData();
        } catch (err) {
            setError(err.message || "Failed to update appointment assignments.");
        } finally {
            setSavingAppt(false);
        }
    };

    // Open Timeline modal
    const handleOpenTimeline = async (patientId) => {
        setTimelineLoading(true);
        setError("");
        try {
            const data = await api.getPatientTimeline(patientId);
            setTimelineData(data);
        } catch (err) {
            setError(err.message || "Failed to load patient history timeline.");
        } finally {
            setTimelineLoading(false);
        }
    };

    const handleViewReport = async (apptId) => {
        try {
            const r = await api.getReceptionistReportForAppointment(apptId);
            setPreviewReport(r);
        } catch (err) {
            setError(err.message || "Could not retrieve medical report.");
        }
    };

    const handleStartEditPatient = (p) => {
        setEditingPatient(p);
        setPatientEditForm({
            name: p.name || "",
            email: p.email || "",
            age: p.age ? String(p.age) : "",
            gender: p.gender || "Male",
            medicalIssue: p.medicalIssue || "",
        });
    };

    const handleSavePatient = async (e) => {
        e.preventDefault();
        if (!editingPatient) return;
        setSavingPatient(true);
        setError("");
        try {
            const wasEmergency = editingPatient.isEmergency;
            await api.updateReceptionistPatient(editingPatient.id, {
                name: patientEditForm.name.trim(),
                email: patientEditForm.email.trim(),
                age: patientEditForm.age ? parseInt(patientEditForm.age, 10) : 0,
                gender: patientEditForm.gender,
                medicalIssue: patientEditForm.medicalIssue.trim(),
            });
            setEditingPatient(null);
            setSuccessMsg(
                wasEmergency
                    ? "Emergency patient successfully registered as a formal patient!"
                    : "Patient profile updated successfully!"
            );
            setTimeout(() => setSuccessMsg(""), 3500);
            loadData();
        } catch (err) {
            setError(err.message || "Failed to update patient.");
        } finally {
            setSavingPatient(false);
        }
    };

    const formatDisplayTime = (t) => {
        if (!t) return "Morning";
        if (typeof t === "string") {
            const parts = t.split(":");
            if (parts.length >= 2) {
                let hour = parseInt(parts[0], 10);
                const min = parts[1];
                const ampm = hour >= 12 ? "PM" : "AM";
                hour = hour % 12 || 12;
                return `${String(hour).padStart(2, "0")}:${min} ${ampm}`;
            }
            return t;
        }
        if (Array.isArray(t) && t.length >= 2) {
            let hour = t[0];
            const min = String(t[1]).padStart(2, "0");
            const ampm = hour >= 12 ? "PM" : "AM";
            hour = hour % 12 || 12;
            return `${String(hour).padStart(2, "0")}:${min} ${ampm}`;
        }
        return "Morning";
    };

    const displayName = user?.user?.name || "Front-Desk Receptionist";
    const initials = displayName.charAt(0).toUpperCase();

    const stats = {
        total: appointments.length,
        emergencies: appointments.filter((a) => a.type === "EMERGENCY").length,
        scheduled: appointments.filter((a) => a.status === "SCHEDULED" || a.status === "CONFIRMED").length,
        completed: appointments.filter((a) => a.status === "COMPLETED").length,
        cancelled: appointments.filter((a) => a.status === "CANCELLED").length,
        availableAmbulances: ambulances.filter((amb) => amb.status === "AVAILABLE").length,
    };

    const navItems = [
        { key: "appointments", label: "Appointments Registry", icon: "📅" },
        { key: "book", label: "Book Appointment", icon: "➕" },
        { key: "patients", label: "Patient Directory", icon: "🏥" },
        { key: "doctors", label: "Doctors & Campuses", icon: "👨‍⚕️" },
    ];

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
                        <div className="db-brand-subtitle">Reception Portal</div>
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
                            <div className="db-user-pill__role">Receptionist Desk</div>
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
                            {view === "appointments" && "Appointments Registry & Scheduling"}
                            {view === "book" && "Schedule Patient Appointment"}
                            {view === "patients" && "Registered Patient Directory"}
                            {view === "doctors" && "Medical Staff & Campus Directory"}
                        </h1>
                        <p className="db-topbar__subtitle">Centralized front-desk appointment administration</p>
                    </div>
                    {view === "appointments" && (
                        <button className="db-btn primary" onClick={() => setView("book")}>
                            + Book New Appointment
                        </button>
                    )}
                </header>

                <div className="db-content">
                    {error && <div className="db-error" style={{ marginBottom: "1rem" }}>{error}</div>}
                    {successMsg && <div className="db-success-msg" style={{ marginBottom: "1rem" }}>{successMsg}</div>}

                    {/* LIVE EMERGENCY ALERT PROMPT MESSAGE (Visible when active emergencies arrive) */}
                    {pendingPromptEmergencies.length > 0 && (
                        <div
                            style={{
                                background: "linear-gradient(135deg, #fff1f2 0%, #fee2e2 100%)",
                                border: "2px solid #ef4444",
                                borderRadius: "12px",
                                padding: "1.1rem 1.4rem",
                                marginBottom: "1.5rem",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "1rem",
                                boxShadow: "0 6px 16px rgba(239, 68, 68, 0.18)",
                                animation: "pulse 2s infinite"
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                                <div style={{ fontSize: "2.2rem" }}>🚨</div>
                                <div>
                                    <div style={{ fontWeight: 800, color: "#991b1b", fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                        NEW EMERGENCY BOOKING RECEIVED
                                        <span className="db-badge danger" style={{ fontSize: "0.75rem", padding: "2px 8px" }}>
                                            {pendingPromptEmergencies.length} PENDING
                                        </span>
                                    </div>
                                    <div style={{ color: "#7f1d1d", fontSize: "0.9rem", marginTop: "3px" }}>
                                        Caller: <strong>{pendingPromptEmergencies[0].patientName}</strong> ({pendingPromptEmergencies[0].patientEmail}) &bull; {pendingPromptEmergencies[0].notes || "Immediate triage and ambulance required"}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
                                <button
                                    className="db-btn primary"
                                    style={{ background: "#dc2626", borderColor: "#b91c1c", color: "#fff", fontWeight: 700, padding: "0.6rem 1.1rem" }}
                                    onClick={() => handleOpenEditAppt(pendingPromptEmergencies[0])}
                                >
                                    🚑 Assign Doctor & Ambulance Now
                                </button>
                                <button
                                    className="db-btn secondary"
                                    style={{ fontSize: "0.85rem" }}
                                    onClick={() => setDismissedEmergencyIds((prev) => [...prev, pendingPromptEmergencies[0].id])}
                                    title="Dismiss this notification prompt"
                                >
                                    Dismiss Prompt
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Stats Summary for Appointments */}
                    {view === "appointments" && (
                        <div className="db-stats" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", marginBottom: "1.5rem" }}>
                            <div className="db-stat blue">
                                <div className="db-stat__label">Total Appointments</div>
                                <div className="db-stat__value">{stats.total}</div>
                            </div>
                            <div
                                className="db-stat"
                                style={{
                                    borderLeft: "4px solid #dc2626",
                                    background: stats.emergencies > 0 ? "#fff1f2" : undefined,
                                    cursor: "pointer"
                                }}
                                onClick={() => setStatusFilter("EMERGENCY")}
                                title="Click to view emergency appointments"
                            >
                                <div className="db-stat__label" style={{ color: "#dc2626", fontWeight: 700 }}>🚨 Emergency Queue</div>
                                <div className="db-stat__value" style={{ color: "#dc2626" }}>{stats.emergencies}</div>
                            </div>
                            <div className="db-stat" style={{ borderLeft: "4px solid #0284c7" }}>
                                <div className="db-stat__label">Available Ambulances</div>
                                <div className="db-stat__value" style={{ color: "#0284c7" }}>
                                    {stats.availableAmbulances} <small style={{ fontSize: "0.8rem", color: "#64748b" }}>/ {ambulances.length}</small>
                                </div>
                            </div>
                            <div className="db-stat amber">
                                <div className="db-stat__label">Scheduled / Confirmed</div>
                                <div className="db-stat__value">{stats.scheduled}</div>
                            </div>
                            <div className="db-stat green">
                                <div className="db-stat__label">Completed</div>
                                <div className="db-stat__value">{stats.completed}</div>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="db-loading">Loading front-desk portal...</div>
                    ) : (
                        <>
                            {/* Appointments View */}
                            {view === "appointments" && (
                                <div className="db-card">
                                    <div className="db-card__header" style={{ flexWrap: "wrap", gap: "1rem" }}>
                                        <div>
                                            <h2 className="db-card__title">All Patient Bookings</h2>
                                            <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                                Manage and update scheduled appointments, triage emergencies, and assign medical staff.
                                            </p>
                                        </div>
                                        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                                            <input
                                                type="text"
                                                className="db-form__input"
                                                placeholder="Search booking ID, patient, doctor, ambulance..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                style={{ maxWidth: 260, padding: "0.4rem 0.75rem" }}
                                            />
                                            <select
                                                className="db-form__input"
                                                value={statusFilter}
                                                onChange={(e) => setStatusFilter(e.target.value)}
                                                style={{ maxWidth: 190, padding: "0.4rem 0.75rem" }}
                                            >
                                                <option value="ALL">All Statuses</option>
                                                <option value="EMERGENCY">🚨 Emergencies Only</option>
                                                <option value="SCHEDULED">Scheduled</option>
                                                <option value="CONFIRMED">Confirmed</option>
                                                <option value="COMPLETED">Completed</option>
                                                <option value="CANCELLED">Cancelled</option>
                                            </select>
                                        </div>
                                    </div>

                                    {filteredAppts.length === 0 ? (
                                        <div className="db-empty">No appointments found matching your search.</div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>Booking ID</th>
                                                        <th>Patient</th>
                                                        <th>Doctor &amp; Specialty</th>
                                                        <th>Ambulance</th>
                                                        <th>Campus</th>
                                                        <th>Date &amp; Time</th>
                                                        <th>Status</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredAppts.map((a) => (
                                                        <tr key={a.id} style={a.type === "EMERGENCY" ? { background: "#fff5f5", borderLeft: "4px solid #ef4444" } : undefined}>
                                                            <td>
                                                                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                                                                    <code style={{ fontWeight: 700, color: a.type === "EMERGENCY" ? "#dc2626" : "var(--db-primary)" }}>
                                                                        {a.bookingId || `#${a.id}`}
                                                                    </code>
                                                                    {a.type === "EMERGENCY" && (
                                                                        <span className="db-badge danger" style={{ fontSize: "0.68rem", padding: "1px 6px", alignSelf: "flex-start", fontWeight: 700 }}>
                                                                            🚨 EMERGENCY
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div style={{ fontWeight: 600 }}>{a.patientName}</div>
                                                                {a.patientEmail && !a.patientEmail.includes("@pending-gmail.local") && !a.patientEmail.includes("@emergency.local") ? (
                                                                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>{a.patientEmail}</div>
                                                                ) : (
                                                                    <span className="db-badge" style={{ background: "#fef3c7", color: "#92400e", fontSize: "0.7rem", padding: "1px 6px" }}>
                                                                        ⚠️ Gmail Pending
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td>
                                                                {a.doctorName ? (
                                                                    <>
                                                                        <div style={{ fontWeight: 600 }}>{a.doctorName}</div>
                                                                        <span className="db-badge" style={{ background: "#f1f5f9", color: "#475569", fontSize: "0.72rem" }}>
                                                                            {a.doctorDepartment}
                                                                        </span>
                                                                    </>
                                                                ) : (
                                                                    <span style={{ color: "#ef4444", fontWeight: 600, fontSize: "0.82rem" }}>⚠️ Doctor Required</span>
                                                                )}
                                                            </td>
                                                            <td>
                                                                {a.ambulanceNumber ? (
                                                                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                                                        <span style={{ fontSize: "1.05rem" }}>🚑</span>
                                                                        <strong style={{ color: "#0284c7" }}>{a.ambulanceNumber}</strong>
                                                                    </div>
                                                                ) : a.type === "EMERGENCY" ? (
                                                                    <span style={{ color: "#dc2626", fontWeight: 600, fontSize: "0.76rem", background: "#fee2e2", padding: "2px 6px", borderRadius: "4px" }}>
                                                                        ⚠️ Needs Ambulance
                                                                    </span>
                                                                ) : (
                                                                    <span style={{ color: "#94a3b8" }}>—</span>
                                                                )}
                                                            </td>
                                                            <td>{a.hospitalName || "Central Campus"}</td>
                                                            <td>
                                                                <div style={{ fontWeight: 600 }}>{a.appointmentDate}</div>
                                                                <small style={{ color: "#64748b" }}>{formatDisplayTime(a.appointmentTime)}</small>
                                                            </td>
                                                            <td>
                                                                <span className={`db-badge ${a.status?.toLowerCase()}`}>
                                                                    {a.status}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                                                    <button
                                                                        className={`db-btn sm ${a.type === "EMERGENCY" ? "danger" : "primary"}`}
                                                                        onClick={() => handleOpenEditAppt(a)}
                                                                        style={a.type === "EMERGENCY" ? { background: "#dc2626", borderColor: "#b91c1c", color: "#fff", fontWeight: 700 } : undefined}
                                                                        title="Assign Doctor, Ambulance, or update appointment details"
                                                                    >
                                                                        {a.type === "EMERGENCY" ? "🚑 Assign Gmail & Send Ambulance" : "✏️ Edit"}
                                                                    </button>
                                                                    {a.status === "SCHEDULED" && (
                                                                        <button
                                                                            className="db-btn sm success"
                                                                            onClick={() => handleUpdateStatus(a.id, "CONFIRMED")}
                                                                        >
                                                                            Confirm
                                                                        </button>
                                                                    )}
                                                                    {a.status !== "CANCELLED" && a.status !== "COMPLETED" && (
                                                                        <button
                                                                            className="db-btn sm danger"
                                                                            onClick={() => handleUpdateStatus(a.id, "CANCELLED")}
                                                                        >
                                                                            Cancel
                                                                        </button>
                                                                    )}
                                                                    {a.status === "COMPLETED" && (
                                                                        <button
                                                                            className="db-btn sm primary"
                                                                            onClick={() => handleViewReport(a.id)}
                                                                        >
                                                                            📄 View Report
                                                                        </button>
                                                                    )}
                                                                    {a.patientId && (
                                                                        <button
                                                                            className="db-btn sm outline"
                                                                            onClick={() => handleOpenTimeline(a.patientId)}
                                                                        >
                                                                            Timeline
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Book Appointment View */}
                            {view === "book" && (
                                <div className="db-card" style={{ maxWidth: 680 }}>
                                    <div className="db-card__header">
                                        <div>
                                            <h2 className="db-card__title">Schedule New Appointment</h2>
                                            <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                                Select an existing registered patient or register a new walk-in patient.
                                            </p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleBookSubmit} className="db-form" style={{ marginTop: "1rem" }}>
                                        {/* Patient Type Toggle */}
                                        <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem" }}>
                                            <button
                                                type="button"
                                                className={`db-btn ${patientMode === "existing" ? "primary" : "secondary"}`}
                                                onClick={() => setPatientMode("existing")}
                                            >
                                                Existing Registered Patient
                                            </button>
                                            <button
                                                type="button"
                                                className={`db-btn ${patientMode === "new" ? "primary" : "secondary"}`}
                                                onClick={() => setPatientMode("new")}
                                            >
                                                + New Walk-in Patient
                                            </button>
                                        </div>

                                        {patientMode === "existing" ? (
                                            <div className="db-form__group" style={{ marginBottom: "1.25rem" }}>
                                                <label className="db-form__label">Select Patient *</label>
                                                <select
                                                    className="db-form__input"
                                                    value={bookingForm.patientId}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        const pt = patients.find((p) => String(p.id) === String(val));
                                                        setBookingForm({
                                                            ...bookingForm,
                                                            patientId: val,
                                                            patientEmail: pt ? pt.email : "",
                                                        });
                                                    }}
                                                    required
                                                >
                                                    <option value="">-- Choose Existing Patient --</option>
                                                    {patients.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.name} ({p.email}) &bull; {p.age ? `${p.age} Yrs` : "Not Specified"} {p.isEmergency ? "🚨 [Emergency Admission]" : ""}
                                                        </option>
                                                    ))}
                                                </select>
                                                {bookingForm.patientEmail && (
                                                    <small style={{ color: "#0284c7", marginTop: "4px", display: "block" }}>
                                                        Selected Patient Account: <strong>{bookingForm.patientEmail}</strong>
                                                    </small>
                                                )}
                                            </div>
                                        ) : (
                                            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1rem", marginBottom: "1.25rem" }}>
                                                <h4 style={{ margin: "0 0 0.75rem", fontSize: "0.92rem", color: "#0f172a" }}>Walk-in Patient Details</h4>
                                                <div className="db-form__row">
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Patient Name *</label>
                                                        <input
                                                            type="text"
                                                            className="db-form__input"
                                                            value={newPatientForm.name}
                                                            onChange={(e) => setNewPatientForm({ ...newPatientForm, name: e.target.value })}
                                                            placeholder="Full Name"
                                                            required
                                                        />
                                                    </div>
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Email Address *</label>
                                                        <input
                                                            type="email"
                                                            className="db-form__input"
                                                            value={newPatientForm.email}
                                                            onChange={(e) => setNewPatientForm({ ...newPatientForm, email: e.target.value })}
                                                            placeholder="patient@example.com"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="db-form__row" style={{ marginTop: "0.75rem" }}>
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Age</label>
                                                        <input
                                                            type="number"
                                                            className="db-form__input"
                                                            value={newPatientForm.age}
                                                            onChange={(e) => setNewPatientForm({ ...newPatientForm, age: e.target.value })}
                                                            min="0"
                                                            placeholder="e.g. 28"
                                                        />
                                                    </div>
                                                    <div className="db-form__group">
                                                        <label className="db-form__label">Gender</label>
                                                        <select
                                                            className="db-form__input"
                                                            value={newPatientForm.gender}
                                                            onChange={(e) => setNewPatientForm({ ...newPatientForm, gender: e.target.value })}
                                                        >
                                                            <option value="Male">Male</option>
                                                            <option value="Female">Female</option>
                                                            <option value="Other">Other</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="db-form__row">
                                            <div className="db-form__group">
                                                <label className="db-form__label">Select Practicing Doctor *</label>
                                                <select
                                                    className="db-form__input"
                                                    value={bookingForm.doctorId}
                                                    onChange={(e) => handleDoctorSelect(e.target.value)}
                                                    required
                                                >
                                                    <option value="">-- Choose Doctor --</option>
                                                    {doctors.map((d) => (
                                                        <option key={d.id} value={d.id}>
                                                            {d.name} ({d.department || "Specialist"} &bull; {d.hospitalName || "Campus"})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="db-form__group">
                                                <label className="db-form__label">Hospital Facility / Campus</label>
                                                <select
                                                    className="db-form__input"
                                                    value={bookingForm.hospitalId}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, hospitalId: e.target.value })}
                                                >
                                                    <option value="">-- Assigned Campus --</option>
                                                    {hospitals.map((h) => (
                                                        <option key={h.id} value={h.id}>
                                                            {h.name} ({h.city})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="db-form__row" style={{ marginTop: "1rem" }}>
                                            <div className="db-form__group">
                                                <label className="db-form__label">Appointment Date *</label>
                                                <input
                                                    type="date"
                                                    className="db-form__input"
                                                    value={bookingForm.appointmentDate}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div className="db-form__group">
                                                <label className="db-form__label">Exact Time (HH:MM) *</label>
                                                <input
                                                    type="time"
                                                    className="db-form__input"
                                                    value={bookingForm.appointmentTime}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, appointmentTime: e.target.value })}
                                                    required
                                                />
                                                <div style={{ display: "flex", gap: "0.3rem", marginTop: "0.35rem", flexWrap: "wrap" }}>
                                                    {["09:00", "10:30", "11:45", "14:00", "15:30", "17:00"].map((slot) => (
                                                        <button
                                                            key={slot}
                                                            type="button"
                                                            style={{
                                                                background: bookingForm.appointmentTime === slot ? "#0284c7" : "#f1f5f9",
                                                                color: bookingForm.appointmentTime === slot ? "#fff" : "#334155",
                                                                border: "none",
                                                                borderRadius: "4px",
                                                                padding: "2px 8px",
                                                                fontSize: "0.72rem",
                                                                cursor: "pointer"
                                                            }}
                                                            onClick={() => setBookingForm({ ...bookingForm, appointmentTime: slot })}
                                                        >
                                                            {slot}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="db-form__group" style={{ marginTop: "1rem" }}>
                                            <label className="db-form__label">Clinical Consultation Type</label>
                                            <select
                                                className="db-form__input"
                                                value={bookingForm.type}
                                                onChange={(e) => setBookingForm({ ...bookingForm, type: e.target.value })}
                                            >
                                                <option value="GENERAL">General Consultation</option>
                                                <option value="SPECIALIST">Specialist Referral</option>
                                                <option value="FOLLOW_UP">Follow-up Visit</option>
                                                <option value="EMERGENCY">Emergency Triage</option>
                                            </select>
                                        </div>

                                        <div className="db-form__group" style={{ marginTop: "1rem", marginBottom: "1.5rem" }}>
                                            <label className="db-form__label">Chief Complaints / Receptionist Notes</label>
                                            <textarea
                                                className="db-form__input"
                                                rows="3"
                                                value={bookingForm.notes}
                                                onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                                                placeholder="Enter patient symptoms, reason for appointment, or desk notes..."
                                            />
                                        </div>

                                        <div style={{ display: "flex", gap: "0.75rem" }}>
                                            <button
                                                type="submit"
                                                className="db-btn primary"
                                                disabled={bookingSubmitting}
                                            >
                                                {bookingSubmitting ? "Booking Consultation..." : "Confirm & Book Appointment"}
                                            </button>
                                            <button
                                                type="button"
                                                className="db-btn secondary"
                                                onClick={() => setView("appointments")}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* Patients Directory View (WITHOUT Medical Condition / Status Column) */}
                            {view === "patients" && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <div>
                                            <h2 className="db-card__title">Registered Patients Directory ({patients.length})</h2>
                                            <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                                Manage patient profiles, convert emergency admissions to registered patients, and schedule consultations.
                                            </p>
                                        </div>
                                        <button
                                            className="db-btn primary"
                                            onClick={() => { setPatientMode("new"); setView("book"); }}
                                        >
                                            + Register Walk-in Patient
                                        </button>
                                    </div>

                                    {patients.length === 0 ? (
                                        <div className="db-empty">No patients registered in the directory yet.</div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>Patient Name</th>
                                                        <th>Email Address</th>
                                                        <th>Age / Gender</th>
                                                        <th>Registration Date</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {patients.map((p) => (
                                                        <tr key={p.id} style={p.isEmergency ? { background: "#fff5f5" } : {}}>
                                                            <td>
                                                                <div style={{ fontWeight: 600, color: "#0f172a" }}>
                                                                    {p.name}
                                                                </div>
                                                                {p.isEmergency && (
                                                                    <span
                                                                        className="db-badge cancelled"
                                                                        style={{
                                                                            display: "inline-block",
                                                                            marginTop: "3px",
                                                                            fontSize: "0.72rem",
                                                                            background: "#fee2e2",
                                                                            color: "#991b1b",
                                                                            padding: "2px 8px",
                                                                            borderRadius: "4px"
                                                                        }}
                                                                    >
                                                                        🚨 Emergency Admission
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td>{p.email}</td>
                                                            <td>
                                                                {p.age ? `${p.age} Yrs` : "Not Specified"} &bull; {p.gender || "Not Specified"}
                                                            </td>
                                                            <td>{p.treatmentStartDate || "—"}</td>
                                                            <td>
                                                                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                                                    <button
                                                                        className="db-btn sm primary"
                                                                        onClick={() => handleOpenTimeline(p.id)}
                                                                        title="View full clinical consultation history"
                                                                    >
                                                                        Timeline
                                                                    </button>
                                                                    {p.isEmergency ? (
                                                                        <button
                                                                            className="db-btn sm"
                                                                            style={{ background: "#0284c7", color: "#fff", border: "none", fontWeight: 600 }}
                                                                            onClick={() => handleStartEditPatient(p)}
                                                                            title="Fill in details to register as a full patient"
                                                                        >
                                                                            ✏️ Register as Full Patient
                                                                        </button>
                                                                    ) : (
                                                                        <button
                                                                            className="db-btn sm outline"
                                                                            onClick={() => handleStartEditPatient(p)}
                                                                        >
                                                                            Edit
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        className="db-btn sm secondary"
                                                                        onClick={() => {
                                                                            setPatientMode("existing");
                                                                            setBookingForm((prev) => ({
                                                                                ...prev,
                                                                                patientId: String(p.id),
                                                                                patientEmail: p.email,
                                                                            }));
                                                                            setView("book");
                                                                        }}
                                                                    >
                                                                        Book
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Doctors & Campuses View */}
                            {view === "doctors" && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <div>
                                            <h2 className="db-card__title">Doctor Directory &amp; Campus Network ({doctors.length})</h2>
                                            <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                                Check practicing clinicians, specialties, and campus locations for scheduling
                                            </p>
                                        </div>
                                    </div>

                                    <div className="db-table-wrap">
                                        <table className="db-table">
                                            <thead>
                                                <tr>
                                                    <th>Doctor Name</th>
                                                    <th>Specialization</th>
                                                    <th>Hospital Campus</th>
                                                    <th>Contact Email</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {doctors.map((d) => (
                                                    <tr key={d.id}>
                                                        <td>
                                                            <div style={{ fontWeight: 600, color: "#0f172a" }}>{d.name}</div>
                                                        </td>
                                                        <td>
                                                            <span className="db-badge" style={{ background: "#f0fdf4", color: "#166534" }}>
                                                                {d.department || "General Physician"}
                                                            </span>
                                                        </td>
                                                        <td>{d.hospitalName || "Central Campus"}</td>
                                                        <td>{d.email}</td>
                                                        <td>
                                                            <button
                                                                className="db-btn sm primary"
                                                                onClick={() => {
                                                                    handleDoctorSelect(d.id);
                                                                    setView("book");
                                                                }}
                                                            >
                                                                Schedule with Doctor
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Edit / Assign Appointment & Ambulance Modal */}
            {editingAppt && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0,0,0,0.55)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1100,
                        padding: "1rem"
                    }}
                    onClick={() => setEditingAppt(null)}
                >
                    <div
                        className="db-card"
                        style={{ width: "100%", maxWidth: 640, maxHeight: "92vh", overflowY: "auto", margin: 0, boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="db-card__header">
                            <div>
                                <h2 className="db-card__title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    {editingAppt.type === "EMERGENCY" ? "🚨 Emergency Dispatch & Assignment" : "✏️ Edit Appointment Details"}
                                </h2>
                                <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                    Booking ID: <code style={{ fontWeight: 700, color: "#0284c7" }}>{editingAppt.bookingId || `#${editingAppt.id}`}</code> &bull; Patient: <strong>{editingAppt.patientName}</strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingAppt(null)}
                                style={{ background: "none", border: "none", fontSize: "1.3rem", cursor: "pointer", color: "#64748b" }}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSaveAppt} className="db-form" style={{ marginTop: "1rem" }}>
                            {editingAppt.type === "EMERGENCY" && (
                                <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: 8, padding: "0.8rem 1rem", marginBottom: "1rem", color: "#9f1239", fontSize: "0.88rem" }}>
                                    <strong>🚨 Emergency Dispatch Protocol:</strong> Assign the patient's Gmail, choose a practicing doctor, and select the specific ambulance to dispatch. Sending the ambulance immediately decreases the available fleet in Inventory.
                                </div>
                            )}

                            <div className="db-form__row" style={{ marginBottom: "0.75rem" }}>
                                <div className="db-form__group">
                                    <label className="db-form__label">Patient / Caller Name</label>
                                    <input
                                        type="text"
                                        className="db-form__input"
                                        value={editApptForm.patientName}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, patientName: e.target.value })}
                                        placeholder="Caller full name"
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Assign Patient Gmail / Email</label>
                                    <input
                                        type="email"
                                        className="db-form__input"
                                        value={editApptForm.patientEmail}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, patientEmail: e.target.value })}
                                        placeholder="e.g. caller@gmail.com"
                                    />
                                    <small style={{ color: "#0284c7", fontSize: "0.75rem" }}>
                                        Assign the patient's real Gmail to link their hospital profile
                                    </small>
                                </div>
                            </div>

                            <div className="db-form__row">
                                <div className="db-form__group">
                                    <label className="db-form__label">Assign Required Doctor *</label>
                                    <select
                                        className="db-form__input"
                                        value={editApptForm.doctorId}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, doctorId: e.target.value })}
                                        required
                                    >
                                        <option value="">-- Select Practicing Doctor --</option>
                                        {doctors.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.name} ({d.department || "Specialist"} &bull; {d.hospitalName || "Campus"})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="db-form__group">
                                    <label className="db-form__label">Assign Ambulance Fleet Unit</label>
                                    <select
                                        className="db-form__input"
                                        value={editApptForm.ambulanceNumber}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, ambulanceNumber: e.target.value })}
                                    >
                                        <option value="NONE">-- No Ambulance / In-Hospital Triage --</option>
                                        {ambulances.map((amb) => (
                                            <option key={amb.id} value={amb.vehicleNumber}>
                                                🚑 {amb.vehicleNumber} ({amb.status === "AVAILABLE" ? "✅ AVAILABLE" : "🚨 " + amb.status}) {amb.hospitalName ? `[${amb.hospitalName}]` : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="db-form__row" style={{ marginTop: "0.75rem" }}>
                                <div className="db-form__group">
                                    <label className="db-form__label">Appointment Status</label>
                                    <select
                                        className="db-form__input"
                                        value={editApptForm.status}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, status: e.target.value })}
                                    >
                                        <option value="CONFIRMED">CONFIRMED</option>
                                        <option value="SCHEDULED">SCHEDULED</option>
                                        <option value="COMPLETED">COMPLETED</option>
                                        <option value="CANCELLED">CANCELLED</option>
                                    </select>
                                </div>

                                <div className="db-form__group">
                                    <label className="db-form__label">Hospital Facility / Campus</label>
                                    <select
                                        className="db-form__input"
                                        value={editApptForm.hospitalId}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, hospitalId: e.target.value })}
                                    >
                                        <option value="">-- Default / Doctor's Campus --</option>
                                        {hospitals.map((h) => (
                                            <option key={h.id} value={h.id}>{h.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="db-form__row" style={{ marginTop: "0.75rem" }}>
                                <div className="db-form__group">
                                    <label className="db-form__label">Appointment Date *</label>
                                    <input
                                        type="date"
                                        className="db-form__input"
                                        value={editApptForm.appointmentDate}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, appointmentDate: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="db-form__group">
                                    <label className="db-form__label">Appointment Time (HH:MM) *</label>
                                    <input
                                        type="time"
                                        className="db-form__input"
                                        value={editApptForm.appointmentTime}
                                        onChange={(e) => setEditApptForm({ ...editApptForm, appointmentTime: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="db-form__group" style={{ marginTop: "0.75rem", marginBottom: "1.5rem" }}>
                                <label className="db-form__label">Emergency Address / Clinical Notes</label>
                                <textarea
                                    className="db-form__input"
                                    rows="3"
                                    value={editApptForm.notes}
                                    onChange={(e) => setEditApptForm({ ...editApptForm, notes: e.target.value })}
                                    placeholder="Emergency caller location, contact remarks, patient symptoms, dispatch notes..."
                                />
                            </div>

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                                <button
                                    type="button"
                                    className="db-btn secondary"
                                    onClick={() => setEditingAppt(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="db-btn primary"
                                    disabled={savingAppt}
                                    style={editingAppt.type === "EMERGENCY" ? { background: "#dc2626", borderColor: "#b91c1c", color: "#fff", fontWeight: 700 } : undefined}
                                >
                                    {savingAppt ? "Dispatching Ambulance..." : editingAppt.type === "EMERGENCY" ? "🚀 Send Ambulance & Confirm" : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Patient History Timeline Modal (Crash-proof & Fully Mapped) */}
            {timelineData && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0,0,0,0.55)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1100,
                        padding: "1rem"
                    }}
                    onClick={() => setTimelineData(null)}
                >
                    <div
                        className="db-card"
                        style={{ width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto", margin: 0, boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="db-card__header">
                            <div>
                                <h2 className="db-card__title">Clinical Timeline: {timelineData.patientName}</h2>
                                <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                    {timelineData.patientEmail} &bull; {timelineData.patientAge || timelineData.age ? `${timelineData.patientAge || timelineData.age} Yrs` : "Age Not Specified"} &bull; {timelineData.patientGender || timelineData.gender || "Gender Not Specified"}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setTimelineData(null)}
                                style={{ background: "none", border: "none", fontSize: "1.3rem", cursor: "pointer", color: "#64748b" }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ marginTop: "1rem" }}>
                            {(!timelineData.appointments || timelineData.appointments.length === 0) &&
                            (!timelineData.entries || timelineData.entries.length === 0) ? (
                                <div className="db-empty">No clinical consultations or appointments on record yet for this patient.</div>
                            ) : (
                                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                                    {(timelineData.appointments || timelineData.entries || []).map((entry, idx) => {
                                        const apptDate = entry.date || entry.appointmentDate || "—";
                                        const apptTime = formatDisplayTime(entry.time || entry.appointmentTime);
                                        const statusStr = entry.status ? String(entry.status) : "CONFIRMED";
                                        const typeStr = entry.type ? String(entry.type) : "GENERAL";
                                        return (
                                            <div
                                                key={entry.appointmentId || entry.id || idx}
                                                style={{
                                                    padding: "1rem",
                                                    borderRadius: "8px",
                                                    border: "1px solid #e2e8f0",
                                                    background: "#f8fafc",
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    flexWrap: "wrap",
                                                    gap: "0.75rem"
                                                }}
                                            >
                                                <div>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                                        <strong>{entry.bookingId || `#${entry.appointmentId || idx + 1}`}</strong>
                                                        <span className={`db-badge ${statusStr.toLowerCase()}`}>{statusStr}</span>
                                                        <span className="db-badge" style={{ background: "#e2e8f0", color: "#334155" }}>{typeStr}</span>
                                                    </div>
                                                    <div style={{ fontSize: "0.88rem", marginTop: "4px", color: "#334155" }}>
                                                        Dr. {entry.doctorName || "Assigned Clinician"} &bull; {entry.department || "Specialist"} &bull; {entry.hospitalName || "Hospital Campus"}
                                                    </div>
                                                    <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "2px" }}>
                                                        Date: <strong>{apptDate}</strong> at {apptTime}
                                                    </div>
                                                    {entry.notes && (
                                                        <div style={{ fontSize: "0.78rem", color: "#475569", marginTop: "4px", fontStyle: "italic" }}>
                                                            Notes: {entry.notes}
                                                        </div>
                                                    )}
                                                </div>

                                                {entry.hasReport && (
                                                    <button
                                                        className="db-btn sm primary"
                                                        onClick={() => handleViewReport(entry.appointmentId)}
                                                    >
                                                        📄 View Official Report
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Official Report Preview Modal */}
            {previewReport && (
                <OfficialReportModal
                    report={previewReport}
                    onClose={() => setPreviewReport(null)}
                />
            )}

            {/* Edit / Convert Patient Modal */}
            {editingPatient && (
                <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "1rem" }} onClick={() => setEditingPatient(null)}>
                    <div className="db-card" style={{ width: "100%", maxWidth: 540, margin: 0, boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }} onClick={(e) => e.stopPropagation()}>
                        <div className="db-card__header">
                            <div>
                                <h2 className="db-card__title">
                                    {editingPatient.isEmergency ? "🚨 Register Emergency Patient as Full Patient" : "Edit Patient Information"}
                                </h2>
                                <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                    {editingPatient.isEmergency
                                        ? "Enter contact and demographic details to convert this emergency entry into a registered patient record."
                                        : "Update patient demographics and notes."}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingPatient(null)}
                                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSavePatient} className="db-form" style={{ marginTop: "1rem" }}>
                            <div className="db-form__row">
                                <div className="db-form__group">
                                    <label className="db-form__label">Full Name *</label>
                                    <input
                                        type="text"
                                        className="db-form__input"
                                        value={patientEditForm.name}
                                        onChange={(e) => setPatientEditForm({ ...patientEditForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Email Address *</label>
                                    <input
                                        type="email"
                                        className="db-form__input"
                                        value={patientEditForm.email}
                                        onChange={(e) => setPatientEditForm({ ...patientEditForm, email: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="db-form__row" style={{ marginTop: "0.75rem" }}>
                                <div className="db-form__group">
                                    <label className="db-form__label">Age</label>
                                    <input
                                        type="number"
                                        className="db-form__input"
                                        value={patientEditForm.age}
                                        onChange={(e) => setPatientEditForm({ ...patientEditForm, age: e.target.value })}
                                        min="0"
                                        placeholder="e.g. 32"
                                    />
                                </div>
                                <div className="db-form__group">
                                    <label className="db-form__label">Gender</label>
                                    <select
                                        className="db-form__input"
                                        value={patientEditForm.gender}
                                        onChange={(e) => setPatientEditForm({ ...patientEditForm, gender: e.target.value })}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="db-form__group" style={{ marginTop: "0.75rem", marginBottom: "1.5rem" }}>
                                <label className="db-form__label">Medical Issue Notes / Details</label>
                                <textarea
                                    className="db-form__input"
                                    rows="3"
                                    value={patientEditForm.medicalIssue}
                                    onChange={(e) => setPatientEditForm({ ...patientEditForm, medicalIssue: e.target.value })}
                                    placeholder="Enter medical issue, emergency diagnosis notes, or remarks..."
                                />
                            </div>

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                                <button
                                    type="button"
                                    className="db-btn secondary"
                                    onClick={() => setEditingPatient(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="db-btn primary"
                                    disabled={savingPatient}
                                >
                                    {savingPatient ? "Saving..." : editingPatient.isEmergency ? "Save as Full Patient" : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
