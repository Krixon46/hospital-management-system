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
    const [bookingPayMethod, setBookingPayMethod] = useState("CASH");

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

    // 15-minute slot state for booking
    const [doctorSlotsData, setDoctorSlotsData] = useState(null);
    const [loadingSlots, setLoadingSlots] = useState(false);

    // Follow-Up Requests state
    const [followUpRequests, setFollowUpRequests] = useState([]);
    const [loadingFollowUps, setLoadingFollowUps] = useState(false);
    const [reviewingFollowUp, setReviewingFollowUp] = useState(null);
    const [followUpSlotsData, setFollowUpSlotsData] = useState(null);
    const [selectedFollowUpTime, setSelectedFollowUpTime] = useState("10:00");
    const [followUpNotes, setFollowUpNotes] = useState("");
    const [schedulingFollowUp, setSchedulingFollowUp] = useState(false);

    // Billing & Receipt state
    const [billingAppt, setBillingAppt] = useState(null);
    const [currentBill, setCurrentBill] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [processingPayment, setProcessingPayment] = useState(false);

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

    // Dynamically load 15-minute slots when doctor or date changes
    useEffect(() => {
        if (!bookingForm.doctorId) {
            setDoctorSlotsData(null);
            return;
        }
        setLoadingSlots(true);
        api.getReceptionistDoctorSlots(bookingForm.doctorId, bookingForm.appointmentDate)
            .then(data => {
                setDoctorSlotsData(data);
                if (data && data.slots) {
                    const avail = data.slots.find(s => s.available);
                    if (avail && (!bookingForm.appointmentTime || !data.slots.some(s => s.time === bookingForm.appointmentTime && s.available))) {
                        setBookingForm(prev => ({ ...prev, appointmentTime: avail.time }));
                    }
                }
            })
            .catch(() => setDoctorSlotsData(null))
            .finally(() => setLoadingSlots(false));
    }, [bookingForm.doctorId, bookingForm.appointmentDate]);

    async function loadFollowUps() {
        setLoadingFollowUps(true);
        try {
            const list = await api.getReceptionistFollowUpRequests();
            setFollowUpRequests(Array.isArray(list) ? list : []);
        } catch {
            setFollowUpRequests([]);
        } finally {
            setLoadingFollowUps(false);
        }
    }

    async function handleOpenFollowUpReview(fu) {
        setReviewingFollowUp(fu);
        setFollowUpNotes("");
        setFollowUpSlotsData(null);
        setSelectedFollowUpTime("10:00");
        try {
            const dateStr = fu.preferredDate || new Date().toISOString().split("T")[0];
            const data = await api.getReceptionistDoctorSlots(fu.doctorId, dateStr);
            setFollowUpSlotsData(data);
            const avail = data?.slots?.find(s => s.available);
            if (avail) setSelectedFollowUpTime(avail.time);
        } catch {}
    }

    async function handleApproveFollowUp() {
        if (!reviewingFollowUp) return;
        setSchedulingFollowUp(true);
        setError("");
        try {
            await api.approveReceptionistFollowUp(reviewingFollowUp.id, {
                approvedTime: selectedFollowUpTime,
                receptionistNotes: followUpNotes.trim() || "Approved and slot assigned by reception"
            });
            setSuccessMsg("Follow-up appointment booked successfully!");
            setTimeout(() => setSuccessMsg(""), 3500);
            setReviewingFollowUp(null);
            loadFollowUps();
            loadData();
        } catch (err) {
            setError(err.message || "Failed to schedule follow-up appointment.");
        } finally {
            setSchedulingFollowUp(false);
        }
    }

    async function handleRejectFollowUp(fuId) {
        setError("");
        try {
            await api.rejectReceptionistFollowUp(fuId, { receptionistNotes: "Declined by reception desk" });
            setSuccessMsg("Follow-up request rejected.");
            setTimeout(() => setSuccessMsg(""), 3000);
            loadFollowUps();
        } catch (err) {
            setError(err.message || "Failed to reject follow-up request.");
        }
    }

    async function handleMoveToEndOfQueue(apptId) {
        setError("");
        try {
            await api.receptionistMoveToEndOfQueue(apptId);
            setSuccessMsg("Patient moved to the end of the queue for this block.");
            setTimeout(() => setSuccessMsg(""), 3000);
            loadData();
        } catch (err) {
            setError(err.message || "Failed to move patient in queue.");
        }
    }

    async function handleOpenBill(appt) {
        setBillingAppt(appt);
        setCurrentBill(null);
        setPaymentMethod("CASH");
        try {
            const b = await api.getAppointmentBill(appt.id);
            setCurrentBill(b);
        } catch {
            setCurrentBill(null);
        }
    }

    async function handlePayAndGenerateReceipt() {
        if (!billingAppt) return;
        setProcessingPayment(true);
        setError("");
        try {
            const b = await api.createOrPayBill(billingAppt.id, { paymentMethod });
            setCurrentBill(b);
            setSuccessMsg("Payment of ₹500 recorded! Official receipt ready.");
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch (err) {
            setError(err.message || "Failed to record payment.");
        } finally {
            setProcessingPayment(false);
        }
    }

    function handlePrintReceipt(billId) {
        const url = api.getReceiptUrl(billId);
        window.open(url, "_blank");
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
            (statusFilter === "QUEUE" ? a.checkedIn :
             statusFilter === "EMERGENCY" ? a.type === "EMERGENCY" : a.status === statusFilter);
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
            
            // Immediately record ₹500 fee payment with selected method (Cash or Online)
            try {
                await api.createOrPayBill(res.id, { paymentMethod: bookingPayMethod });
            } catch (payErr) {
                console.warn("Auto-bill note:", payErr);
            }

            setSuccessMsg(`Appointment #${res.bookingId || res.id} confirmed! Consultation fee of ₹500 paid via ${bookingPayMethod}. Receipt generated.`);
            setBookingForm({
                patientId: "",
                patientEmail: "",
                doctorId: "",
                hospitalId: "",
                appointmentDate: new Date().toISOString().split("T")[0],
                appointmentTime: "",
                type: "GENERAL",
                notes: "",
            });
            setNewPatientForm({ name: "", email: "", age: "", gender: "Male" });
            await loadData();
            setView("appointments");
            await handleOpenBill(res);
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
        { key: "followups", label: "Doctor Follow-Ups", icon: "🔄" },
        { key: "patients", label: "Patient Directory", icon: "🏥" },
        { key: "doctors", label: "Doctors & Campuses", icon: "🩺" },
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
                            onClick={() => { setView(item.key); setError(""); if (item.key === "followups") loadFollowUps(); }}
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
                            {view === "followups" && "Doctor-Requested Future Visits & Follow-Ups"}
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
                                <div className="db-card" style={{ maxWidth: 840, margin: "0 auto", padding: "1.75rem", borderRadius: "16px", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)", border: "1.5px solid #e2e8f0" }}>
                                    <div style={{ borderBottom: "1.5px solid #e2e8f0", paddingBottom: "1.25rem", marginBottom: "1.5rem" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem" }}>
                                            <div>
                                                <h2 style={{ margin: 0, fontSize: "1.4rem", color: "#0f172a", fontWeight: 800 }}>
                                                    Schedule Patient Appointment
                                                </h2>
                                                <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "0.85rem" }}>
                                                    Select doctor to load their active shift block, pick an available 15-minute slot, and collect the ₹500 consultation fee.
                                                </p>
                                            </div>
                                            <span style={{ background: "#ecfdf5", color: "#047857", padding: "4px 12px", borderRadius: "9999px", fontSize: "0.82rem", fontWeight: 700, border: "1px solid #a7f3d0" }}>
                                                Standard Consultation: ₹500.00
                                            </span>
                                        </div>
                                    </div>

                                    <form onSubmit={handleBookSubmit}>
                                        {/* SECTION 1: PATIENT IDENTIFICATION */}
                                        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.25rem", marginBottom: "1.5rem" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                                                <h4 style={{ margin: 0, fontSize: "0.95rem", color: "#1e293b", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                                    <span>1. Patient Identification</span>
                                                </h4>
                                                <div style={{ display: "inline-flex", background: "#e2e8f0", padding: "3px", borderRadius: "8px" }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setPatientMode("existing")}
                                                        style={{
                                                            padding: "5px 14px",
                                                            borderRadius: "6px",
                                                            border: "none",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 700,
                                                            cursor: "pointer",
                                                            background: patientMode === "existing" ? "#fff" : "transparent",
                                                            color: patientMode === "existing" ? "#0284c7" : "#64748b",
                                                            boxShadow: patientMode === "existing" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                                                        }}
                                                    >
                                                        👤 Existing Registered Patient
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setPatientMode("new")}
                                                        style={{
                                                            padding: "5px 14px",
                                                            borderRadius: "6px",
                                                            border: "none",
                                                            fontSize: "0.8rem",
                                                            fontWeight: 700,
                                                            cursor: "pointer",
                                                            background: patientMode === "new" ? "#fff" : "transparent",
                                                            color: patientMode === "new" ? "#0284c7" : "#64748b",
                                                            boxShadow: patientMode === "new" ? "0 1px 3px rgba(0,0,0,0.1)" : "none"
                                                        }}
                                                    >
                                                        ➕ New Walk-in Patient
                                                    </button>
                                                </div>
                                            </div>

                                            {patientMode === "existing" ? (
                                                <div>
                                                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "0.35rem" }}>
                                                        Select Patient from Directory * (Displays assigned Patient ID)
                                                    </label>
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
                                                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1" }}
                                                    >
                                                        <option value="">-- Choose Existing Patient --</option>
                                                        {patients.map((p) => {
                                                            const pId = p.patientSerialId || `PT-${String(p.id).padStart(4, "0")}`;
                                                            return (
                                                                <option key={p.id} value={p.id}>
                                                                    [{pId}] {p.name} ({p.email}) &bull; {p.age ? `${p.age} Yrs` : "34 Yrs"} &bull; {p.gender || "Male"} {p.isEmergency ? "🚨 [Emergency]" : ""}
                                                                </option>
                                                            );
                                                        })}
                                                    </select>

                                                    {bookingForm.patientId && (
                                                        <div style={{ marginTop: "0.75rem", padding: "0.75rem", background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                                                            <div>
                                                                <span style={{ background: "#0284c7", color: "#fff", padding: "2px 8px", borderRadius: "4px", fontSize: "0.75rem", fontWeight: 800, marginRight: "0.5rem" }}>
                                                                    {patients.find(p => String(p.id) === String(bookingForm.patientId))?.patientSerialId || `PT-${String(bookingForm.patientId).padStart(4, "0")}`}
                                                                </span>
                                                                <strong style={{ color: "#0f172a" }}>
                                                                    {patients.find(p => String(p.id) === String(bookingForm.patientId))?.name}
                                                                </strong>
                                                                <span style={{ color: "#64748b", fontSize: "0.82rem", marginLeft: "0.5rem" }}>
                                                                    ({bookingForm.patientEmail})
                                                                </span>
                                                            </div>
                                                            <span style={{ fontSize: "0.8rem", color: "#0369a1", fontWeight: 600 }}>
                                                                Verified Patient Record
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div>
                                                    <div style={{ background: "#ecfdf5", border: "1.5px solid #6ee7b7", borderRadius: "8px", padding: "0.75rem 1rem", marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                                                        <div>
                                                            <div style={{ fontSize: "0.75rem", color: "#065f46", textTransform: "uppercase", fontWeight: 700 }}>
                                                                Upcoming Patient ID Preview
                                                            </div>
                                                            <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#047857" }}>
                                                                {"PT-" + String(patients.length + 1).padStart(4, "0")}
                                                            </div>
                                                        </div>
                                                        <small style={{ color: "#059669", fontSize: "0.75rem", maxWidth: "340px" }}>
                                                            ℹ️ Temporary preview. This ID will only be formally assigned upon confirmation. Switching to existing patient will NOT consume or increment this ID.
                                                        </small>
                                                    </div>

                                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                                                        <div>
                                                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: "0.25rem" }}>
                                                                Full Name *
                                                            </label>
                                                            <input
                                                                type="text"
                                                                className="db-form__input"
                                                                value={newPatientForm.name}
                                                                onChange={(e) => setNewPatientForm({ ...newPatientForm, name: e.target.value })}
                                                                placeholder="e.g. Rahul Sharma"
                                                                required
                                                                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: "0.25rem" }}>
                                                                Email Address *
                                                            </label>
                                                            <input
                                                                type="email"
                                                                className="db-form__input"
                                                                value={newPatientForm.email}
                                                                onChange={(e) => setNewPatientForm({ ...newPatientForm, email: e.target.value })}
                                                                placeholder="patient@example.com"
                                                                required
                                                                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: "0.25rem" }}>
                                                                Age (Years)
                                                            </label>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                max="125"
                                                                className="db-form__input"
                                                                value={newPatientForm.age}
                                                                onChange={(e) => setNewPatientForm({ ...newPatientForm, age: e.target.value })}
                                                                placeholder="e.g. 35"
                                                                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: "0.25rem" }}>
                                                                Gender
                                                            </label>
                                                            <select
                                                                className="db-form__input"
                                                                value={newPatientForm.gender}
                                                                onChange={(e) => setNewPatientForm({ ...newPatientForm, gender: e.target.value })}
                                                                style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                                            >
                                                                <option value="Male">Male</option>
                                                                <option value="Female">Female</option>
                                                                <option value="Other">Other</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* SECTION 2: DOCTOR SELECTION (MUST BE SELECTED FIRST) */}
                                        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.25rem", marginBottom: "1.5rem" }}>
                                            <h4 style={{ margin: "0 0 0.85rem", fontSize: "0.95rem", color: "#1e293b", fontWeight: 700 }}>
                                                2. Select Practicing Doctor (Selected First to Determine Shift Block)
                                            </h4>

                                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                                                <div>
                                                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "0.35rem" }}>
                                                        Practicing Doctor *
                                                    </label>
                                                    <select
                                                        className="db-form__input"
                                                        value={bookingForm.doctorId}
                                                        onChange={(e) => handleDoctorSelect(e.target.value)}
                                                        required
                                                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1" }}
                                                    >
                                                        <option value="">-- Choose Doctor First --</option>
                                                        {doctors.map((d) => {
                                                            const shiftLabel = d.shiftBlock === "EVENING" ? "Evening (5PM - 8PM)" : "Morning (10AM - 2PM)";
                                                            return (
                                                                <option key={d.id} value={d.id}>
                                                                    Dr. {d.name} &bull; {d.department} ({shiftLabel})
                                                                </option>
                                                            );
                                                        })}
                                                    </select>
                                                </div>

                                                <div>
                                                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "0.35rem" }}>
                                                        Hospital Campus Facility
                                                    </label>
                                                    <select
                                                        className="db-form__input"
                                                        value={bookingForm.hospitalId}
                                                        onChange={(e) => setBookingForm({ ...bookingForm, hospitalId: e.target.value })}
                                                        style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1" }}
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

                                            {bookingForm.doctorId && (
                                                <div style={{ marginTop: "0.75rem", padding: "0.6rem 0.85rem", background: "#f0fdf4", border: "1px solid #86efac", borderRadius: "8px", fontSize: "0.82rem", color: "#166534", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                                    <span>✅</span>
                                                    <span>
                                                        Selected: <strong>Dr. {doctors.find(d => String(d.id) === String(bookingForm.doctorId))?.name}</strong> &bull; Department: <strong>{doctors.find(d => String(d.id) === String(bookingForm.doctorId))?.department}</strong>
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* SECTION 3: APPOINTMENT DATE & 15-MINUTE SHIFT BLOCK SLOTS */}
                                        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.25rem", marginBottom: "1.5rem" }}>
                                            <h4 style={{ margin: "0 0 0.85rem", fontSize: "0.95rem", color: "#1e293b", fontWeight: 700 }}>
                                                3. Date &amp; 15-Minute Shift Block Slot Picker
                                            </h4>

                                            {!bookingForm.doctorId ? (
                                                <div style={{ padding: "1.25rem", background: "#fffbeb", border: "1.5px solid #fde68a", borderRadius: "8px", textAlign: "center", color: "#92400e", fontSize: "0.88rem", fontWeight: 600 }}>
                                                    ⚠️ Please select a Practicing Doctor in Step 2 above first. Time slots are strictly determined by that doctor's assigned shift block.
                                                </div>
                                            ) : (
                                                <div>
                                                    <div style={{ marginBottom: "1rem" }}>
                                                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#334155", marginBottom: "0.35rem" }}>
                                                            Appointment Date *
                                                        </label>
                                                        <input
                                                            type="date"
                                                            min={new Date().toISOString().split("T")[0]}
                                                            value={bookingForm.appointmentDate}
                                                            onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })}
                                                            required
                                                            style={{ maxWidth: "260px", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1" }}
                                                        />
                                                    </div>

                                                    {/* Shift Banner */}
                                                    <div style={{ padding: "0.75rem 1rem", background: "#f0f9ff", border: "1.5px solid #bae6fd", borderRadius: "8px", marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                                                        <div>
                                                            <div style={{ fontSize: "0.75rem", color: "#0369a1", textTransform: "uppercase", fontWeight: 700 }}>
                                                                Assigned Doctor Shift Block
                                                            </div>
                                                            <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0284c7" }}>
                                                                {doctorSlotsData?.shiftLabel || (doctors.find(d => String(d.id) === String(bookingForm.doctorId))?.shiftBlock === "EVENING" ? "Evening Block (5:00 PM – 8:00 PM)" : "Morning Block (10:00 AM – 2:00 PM)")}
                                                            </div>
                                                        </div>
                                                        <span style={{ fontSize: "0.78rem", color: "#0284c7", background: "#fff", padding: "3px 10px", borderRadius: "9999px", border: "1px solid #bae6fd", fontWeight: 700 }}>
                                                            {doctorSlotsData?.slots ? `${doctorSlotsData.slots.filter(s => s.available).length} of ${doctorSlotsData.slots.length} Slots Available` : "Loading Slots..."}
                                                        </span>
                                                    </div>

                                                    {/* 15-Minute Slot Grid */}
                                                    <div>
                                                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#1e293b", marginBottom: "0.5rem" }}>
                                                            Select Available 15-Minute Slot (Click to pick) *
                                                            {bookingForm.appointmentTime && (
                                                                <span style={{ marginLeft: "0.75rem", color: "#16a34a", fontWeight: 800 }}>
                                                                    Selected: {bookingForm.appointmentTime}
                                                                </span>
                                                            )}
                                                        </label>

                                                        {loadingSlots ? (
                                                            <div style={{ padding: "1rem", textAlign: "center", color: "#64748b" }}>
                                                                Checking doctor's real-time 15-minute slot schedule...
                                                            </div>
                                                        ) : doctorSlotsData && doctorSlotsData.slots ? (
                                                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(88px, 1fr))", gap: "0.4rem" }}>
                                                                {doctorSlotsData.slots.map((s) => {
                                                                    const isSelected = bookingForm.appointmentTime === s.time;
                                                                    return (
                                                                        <button
                                                                            key={s.time}
                                                                            type="button"
                                                                            disabled={!s.available}
                                                                            onClick={() => setBookingForm({ ...bookingForm, appointmentTime: s.time })}
                                                                            style={{
                                                                                padding: "8px 4px",
                                                                                borderRadius: "8px",
                                                                                border: isSelected ? "2.5px solid #0284c7" : s.available ? "1.5px solid #cbd5e1" : "1px dashed #cbd5e1",
                                                                                background: isSelected ? "#0284c7" : s.available ? "#fff" : "#f1f5f9",
                                                                                color: isSelected ? "#fff" : s.available ? "#0f172a" : "#94a3b8",
                                                                                fontSize: "0.8rem",
                                                                                fontWeight: isSelected ? 800 : 600,
                                                                                cursor: s.available ? "pointer" : "not-allowed",
                                                                                textAlign: "center",
                                                                                textDecoration: s.available ? "none" : "line-through",
                                                                                display: "flex",
                                                                                flexDirection: "column",
                                                                                alignItems: "center",
                                                                                gap: "2px",
                                                                                boxShadow: isSelected ? "0 2px 8px rgba(2, 132, 199, 0.25)" : "none"
                                                                            }}
                                                                        >
                                                                            <span>{s.time}</span>
                                                                            <span style={{ fontSize: "0.62rem", opacity: isSelected ? 1 : 0.75, fontWeight: 700 }}>
                                                                                {s.available ? (isSelected ? "✓ SELECTED" : "OPEN") : "BOOKED"}
                                                                            </span>
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        ) : (
                                                            <div style={{ color: "#ef4444", fontSize: "0.85rem" }}>
                                                                Could not load slots for this doctor. Please retry.
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* SECTION 4: CONSULTATION FEE & IMMEDIATE PAYMENT */}
                                        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.25rem", marginBottom: "1.5rem" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                                                <h4 style={{ margin: 0, fontSize: "0.95rem", color: "#1e293b", fontWeight: 700 }}>
                                                    4. Consultation Fee &amp; Payment (Required Upon Booking)
                                                </h4>
                                                <span style={{ fontSize: "1.2rem", fontWeight: 800, color: "#15803d" }}>
                                                    ₹500.00
                                                </span>
                                            </div>

                                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                                                <label style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "0.5rem",
                                                    padding: "0.85rem",
                                                    borderRadius: "8px",
                                                    border: bookingPayMethod === "CASH" ? "2px solid #16a34a" : "1px solid #cbd5e1",
                                                    background: bookingPayMethod === "CASH" ? "#f0fdf4" : "#fff",
                                                    cursor: "pointer",
                                                    fontWeight: 600,
                                                    color: bookingPayMethod === "CASH" ? "#15803d" : "#334155"
                                                }}>
                                                    <input
                                                        type="radio"
                                                        name="bookingPaymentMethod"
                                                        value="CASH"
                                                        checked={bookingPayMethod === "CASH"}
                                                        onChange={() => setBookingPayMethod("CASH")}
                                                    />
                                                    <span>💵 Cash Payment (Collected at Desk)</span>
                                                </label>

                                                <label style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "0.5rem",
                                                    padding: "0.85rem",
                                                    borderRadius: "8px",
                                                    border: bookingPayMethod === "ONLINE" ? "2px solid #0284c7" : "1px solid #cbd5e1",
                                                    background: bookingPayMethod === "ONLINE" ? "#f0f9ff" : "#fff",
                                                    cursor: "pointer",
                                                    fontWeight: 600,
                                                    color: bookingPayMethod === "ONLINE" ? "#0369a1" : "#334155"
                                                }}>
                                                    <input
                                                        type="radio"
                                                        name="bookingPaymentMethod"
                                                        value="ONLINE"
                                                        checked={bookingPayMethod === "ONLINE"}
                                                        onChange={() => setBookingPayMethod("ONLINE")}
                                                    />
                                                    <span>💳 Online Payment (UPI / Card - Dummy)</span>
                                                </label>
                                            </div>

                                            <small style={{ color: "#64748b", fontSize: "0.78rem", display: "block" }}>
                                                ℹ️ Receptionist collects the ₹500 outpatient booking fee. An official computer-generated receipt with a printable PDF format will be produced upon confirmation.
                                            </small>
                                        </div>

                                        {/* SECTION 5: CLINICAL NOTES & REASON */}
                                        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.25rem", marginBottom: "1.5rem" }}>
                                            <h4 style={{ margin: "0 0 0.85rem", fontSize: "0.95rem", color: "#1e293b", fontWeight: 700 }}>
                                                5. Clinical Complaints &amp; Remarks (Optional)
                                            </h4>
                                            <textarea
                                                className="db-form__input"
                                                rows="3"
                                                value={bookingForm.notes}
                                                onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                                                placeholder="Enter patient primary symptoms, clinical complaints, or front-desk triage notes..."
                                                style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1" }}
                                            />
                                        </div>

                                        {/* SUBMIT BUTTON */}
                                        <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end", alignItems: "center" }}>
                                            <button
                                                type="button"
                                                className="db-btn secondary"
                                                onClick={() => setView("appointments")}
                                                style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem" }}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="db-btn primary"
                                                disabled={bookingSubmitting || !bookingForm.doctorId || !bookingForm.appointmentTime}
                                                style={{
                                                    background: (!bookingForm.doctorId || !bookingForm.appointmentTime) ? "#94a3b8" : "#16a34a",
                                                    borderColor: (!bookingForm.doctorId || !bookingForm.appointmentTime) ? "#94a3b8" : "#15803d",
                                                    padding: "0.75rem 1.75rem",
                                                    fontSize: "1rem",
                                                    fontWeight: 800,
                                                    color: "#fff",
                                                    borderRadius: "8px",
                                                    cursor: (!bookingForm.doctorId || !bookingForm.appointmentTime) ? "not-allowed" : "pointer",
                                                    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.25)"
                                                }}
                                            >
                                                {bookingSubmitting ? "Booking & Processing ₹500..." : "✓ Confirm Appointment, Collect ₹500 & Print Receipt"}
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
