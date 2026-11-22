import React, { useEffect, useState, useRef } from "react";
import { api } from "../services/api";
import OfficialReportModal from "../components/OfficialReportModal";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function DoctorDashboard({ user, onLogout }) {
    const [view, setView] = useState("dashboard");
    const [profile, setProfile] = useState(null);
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [availableMedicines, setAvailableMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [profilePic, setProfilePic] = useState(null);
    const [signatureUrl, setSignatureUrl] = useState(null);
    const picRef = useRef(null);
    const sigRef = useRef(null);

    // Campus selection state
    const [selectedCampusId, setSelectedCampusId] = useState("");
    const [campusSaving, setCampusSaving] = useState(false);

    // Expandable appointment state
    const [expandedApptId, setExpandedApptId] = useState(null);
    const [apptReport, setApptReport] = useState(null);
    const [reportForm, setReportForm] = useState({ symptoms: "", medicinePrescribed: "", medicineDose: "" });
    const [prescribedItems, setPrescribedItems] = useState([]);
    const [prescribeMedId, setPrescribeMedId] = useState("");
    const [prescribeQty, setPrescribeQty] = useState(1);
    const [reportLoading, setReportLoading] = useState(false);

    // Official report modal preview
    const [previewReport, setPreviewReport] = useState(null);

    // Patient drill-down state
    const [drillPatientId, setDrillPatientId] = useState(null);
    const [drillAppts, setDrillAppts] = useState([]);
    const [drillLoading, setDrillLoading] = useState(false);

    // Patient Timeline modal state for Doctor
    const [patientTimelineData, setPatientTimelineData] = useState(null);
    const [timelineLoading, setTimelineLoading] = useState(false);

    async function handleViewPatientTimeline(patientId) {
        setTimelineLoading(true);
        setError("");
        try {
            const data = await api.getDoctorPatientTimeline(patientId);
            setPatientTimelineData(data);
        } catch (err) {
            setError(err.message || "Failed to load patient medical timeline.");
        } finally {
            setTimelineLoading(false);
        }
    }

    // Schedule request state
    const [scheduleRequests, setScheduleRequests] = useState([]);
    const [schedForm, setSchedForm] = useState({
        requestedWorkingDays: "MON,TUE,WED,THU,FRI,SAT",
        requestedShiftBlock: "MORNING",
        reason: ""
    });
    const [submittingSched, setSubmittingSched] = useState(false);

    // FIFO Queue state
    const [todayQueue, setTodayQueue] = useState([]);
    const [queueLoading, setQueueLoading] = useState(false);

    // Follow-up request modal state
    const [followUpModalAppt, setFollowUpModalAppt] = useState(null);
    const [followUpForm, setFollowUpForm] = useState({
        preferredDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
        reason: ""
    });
    const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
    const [myFollowUpRequests, setMyFollowUpRequests] = useState([]);

    async function loadSchedule() {
        try {
            const reqs = await api.getDoctorScheduleRequests();
            setScheduleRequests(Array.isArray(reqs) ? reqs : []);
        } catch {}
    }

    async function loadQueue() {
        setQueueLoading(true);
        try {
            const q = await api.getDoctorQueue();
            setTodayQueue(Array.isArray(q) ? q : []);
        } catch {}
        finally { setQueueLoading(false); }
    }

    async function loadFollowUps() {
        try {
            const list = await api.getDoctorFollowUpRequests();
            setMyFollowUpRequests(Array.isArray(list) ? list : []);
        } catch {}
    }

    async function handleScheduleSubmit(e) {
        e.preventDefault();
        setSubmittingSched(true);
        setError("");
        try {
            await api.submitDoctorScheduleRequest(schedForm);
            setSuccessMsg("Schedule change request submitted to Admin for review.");
            setTimeout(() => setSuccessMsg(""), 3500);
            loadSchedule();
            setSchedForm(prev => ({ ...prev, reason: "" }));
        } catch (err) {
            setError(err.message || "Failed to submit schedule change request.");
        } finally {
            setSubmittingSched(false);
        }
    }

    async function handleFollowUpSubmit(e) {
        e.preventDefault();
        if (!followUpModalAppt) return;
        setSubmittingFollowUp(true);
        setError("");
        try {
            await api.submitFollowUpRequest({
                patientUserId: followUpModalAppt.patientId,
                preferredDate: followUpForm.preferredDate,
                reason: followUpForm.reason
            });
            setSuccessMsg("Follow-up appointment requested to Receptionist! Receptionist will assign preferred time slot.");
            setTimeout(() => setSuccessMsg(""), 3500);
            setFollowUpModalAppt(null);
            loadFollowUps();
        } catch (err) {
            setError(err.message || "Failed to request follow-up.");
        } finally {
            setSubmittingFollowUp(false);
        }
    }

    async function load() {
        setError("");
        try {
            const me = await api.getDoctorMe();
            const list = await api.getDoctorPatients();
            const appts = await api.getDoctorAppointments();
            const hosps = await api.searchHospitals("");
            const meds = await api.getMedicines().catch(() => []);
            setProfile(me);
            setProfilePic(me.profilePicUrl || null);
            setSignatureUrl(me.signatureUrl || null);
            setPatients(Array.isArray(list) ? list : []);
            setAppointments(Array.isArray(appts) ? appts : []);
            setHospitals(Array.isArray(hosps) ? hosps : []);
            setAvailableMedicines(Array.isArray(meds) ? meds : []);
            if (me.hospitalId) {
                setSelectedCampusId(String(me.hospitalId));
            }
        } catch (e) {
            setError(e.message || "Could not load your dashboard data.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, []);

    function goTo(v) {
        setView(v);
        setExpandedApptId(null);
        setApptReport(null);
        setDrillPatientId(null);
        if (v === "schedule") loadSchedule();
        if (v === "queue") loadQueue();
        if (v === "appointments") loadFollowUps();
        if (v !== "profile") load();
    }

    async function handleProfilePicUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const result = await api.uploadDoctorProfilePic(file);
            setProfilePic(result.url);
            setSuccessMsg("Profile picture uploaded!");
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch { setError("Failed to upload profile picture."); }
    }

    async function handleSignatureUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const result = await api.uploadDoctorSignature(file);
            setSignatureUrl(result.url);
            setSuccessMsg("Signature uploaded successfully!");
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch { setError("Failed to upload signature."); }
    }

    async function handleSaveCampus(campusIdToSave) {
        const idToUse = campusIdToSave || selectedCampusId;
        if (!idToUse) return;
        setCampusSaving(true);
        setError("");
        try {
            const updated = await api.updateDoctorHospital(Number(idToUse));
            setProfile(updated);
            setSelectedCampusId(String(updated.hospitalId || ""));
            setSuccessMsg("Hospital campus updated successfully!");
            setTimeout(() => setSuccessMsg(""), 3500);
        } catch (e) {
            setError(e.message || "Failed to update hospital campus.");
        } finally {
            setCampusSaving(false);
        }
    }

    async function toggleAppointmentExpand(appt) {
        if (expandedApptId === appt.id) {
            setExpandedApptId(null);
            setApptReport(null);
            return;
        }
        setExpandedApptId(appt.id);
        setApptReport(null);
        setReportForm({ symptoms: "", medicinePrescribed: "", medicineDose: "" });
        setPrescribedItems([]);
        setPrescribeMedId("");
        setPrescribeQty(1);
        try {
            const report = await api.getReportForAppointment(appt.id);
            setApptReport(report);
        } catch {
            setApptReport(null);
        }
    }

    async function handleCreateReport(appointmentId) {
        setReportLoading(true);
        try {
            const report = await api.createReport({
                appointmentId,
                symptoms: reportForm.symptoms,
                medicinePrescribed: reportForm.medicinePrescribed,
                medicineDose: reportForm.medicineDose,
                prescribedItems: prescribedItems.length > 0 ? prescribedItems : undefined,
            });
            setApptReport(report);
            setSuccessMsg("Official medical report generated! Appointment marked as completed.");
            setTimeout(() => setSuccessMsg(""), 4000);
            load();
        } catch (e) {
            setError(e.message || "Failed to create report.");
        } finally {
            setReportLoading(false);
        }
    }

    async function handleDrillDown(patientId) {
        if (drillPatientId === patientId) {
            setDrillPatientId(null);
            return;
        }
        setDrillPatientId(patientId);
        setDrillLoading(true);
        try {
            const appts = await api.getPatientAppointmentsForDoctor(patientId);
            setDrillAppts(Array.isArray(appts) ? appts : []);
        } catch {
            setDrillAppts([]);
        } finally {
            setDrillLoading(false);
        }
    }

    const initials = (profile?.name || user.user?.name || "D").charAt(0).toUpperCase();
    const displayName = profile?.name || user.user?.name || "Doctor";

    const navItems = [
        { key: "dashboard", label: "Dashboard", icon: "📊" },
        { key: "queue", label: "FIFO Live Queue", icon: "👥" },
        { key: "appointments", label: "Appointments", icon: "📅" },
        { key: "patients", label: "Patients", icon: "🏥" },
        { key: "schedule", label: "Schedule & Shifts", icon: "🗓️" },
        { key: "profile", label: "Profile", icon: "👤" },
    ];

    const hasCampus = Boolean(profile?.hospitalName || profile?.hospitalId);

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
                        <div className="db-brand-subtitle">Clinician Portal</div>
                    </div>
                </div>

                <div className="db-sidebar__profile">
                    <div className="db-sidebar__avatar-wrap">
                        {profilePic ? (
                            <img src={`${API_BASE}${profilePic}`} alt="Profile" className="db-sidebar__avatar" />
                        ) : (
                            <div className="db-sidebar__avatar-placeholder">{initials}</div>
                        )}
                        <label className="db-sidebar__avatar-upload" title="Upload photo">
                            📷
                            <input type="file" accept="image/*" ref={picRef} onChange={handleProfilePicUpload} />
                        </label>
                    </div>
                    <p className="db-sidebar__name">{displayName}</p>
                    <p className="db-sidebar__role">Doctor &bull; {profile?.department || ""}</p>
                    {profile?.hospitalName && (
                        <p style={{fontSize: "0.72rem", color: "#38bdf8", margin: "0.2rem 0 0", textAlign: "center"}}>
                            📍 {profile.hospitalName}
                        </p>
                    )}
                </div>

                <nav className="db-sidebar__nav">
                    {navItems.map(item => (
                        <button
                            key={item.key}
                            className={`db-sidebar__nav-item ${view === item.key ? "active" : ""}`}
                            onClick={() => goTo(item.key)}
                        >
                            <span className="db-sidebar__nav-icon">{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="db-sidebar__footer">
                    <div className="db-user-pill">
                        <div className="db-user-pill__avatar">{initials}</div>
                        <div className="db-user-pill__info">
                            <div className="db-user-pill__name">{displayName}</div>
                            <div className="db-user-pill__role">{profile?.department || "Doctor"}</div>
                        </div>
                    </div>
                    <button className="db-logout-btn" onClick={onLogout}>
                        <span>🚪</span>
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="db-main">
                <header className="db-topbar">
                    <div>
                        <h1 className="db-topbar__title">
                            {view === "dashboard" && "Doctor Dashboard Overview"}
                            {view === "appointments" && "Patient Appointments"}
                            {view === "patients" && "Treated Patients"}
                            {view === "profile" && "Doctor Profile & Settings"}
                        </h1>
                        <p className="db-topbar__subtitle">Welcome, {displayName}</p>
                    </div>
                </header>

                <div className="db-content">
                    {error && <div className="db-error">{error}</div>}
                    {successMsg && <div className="db-success-msg">{successMsg}</div>}

                    {/* Requirement 4: Top Prompt Banner if Hospital Campus is Missing */}
                    {!hasCampus && !loading && (
                        <div style={{
                            background: "linear-gradient(135deg, #fffbeb, #fef3c7)",
                            border: "1.5px solid #f59e0b",
                            borderRadius: "12px",
                            padding: "1rem 1.25rem",
                            marginBottom: "1.5rem",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "1rem",
                            flexWrap: "wrap",
                            boxShadow: "0 4px 12px rgba(245, 158, 11, 0.15)"
                        }}>
                            <div style={{display: "flex", alignItems: "center", gap: "0.75rem"}}>
                                <span style={{fontSize: "1.8rem"}}>⚠️</span>
                                <div>
                                    <strong style={{color: "#92400e", fontSize: "0.96rem", display: "block"}}>
                                        Hospital Campus Not Configured &mdash; Action Required
                                    </strong>
                                    <span style={{color: "#b45309", fontSize: "0.85rem"}}>
                                        Please select your primary hospital campus and practicing location to ensure receptionists and patients can book appointments with you.
                                    </span>
                                </div>
                            </div>
                            <div style={{display: "flex", alignItems: "center", gap: "0.6rem"}}>
                                <select
                                    value={selectedCampusId}
                                    onChange={e => setSelectedCampusId(e.target.value)}
                                    style={{
                                        padding: "0.5rem 0.85rem",
                                        borderRadius: "8px",
                                        border: "1.5px solid #d97706",
                                        background: "#ffffff",
                                        fontSize: "0.86rem",
                                        fontWeight: 600,
                                        color: "#78350f"
                                    }}
                                >
                                    <option value="">-- Select Your Hospital Campus --</option>
                                    {hospitals.map(h => (
                                        <option key={h.id} value={h.id}>{h.name} &bull; {h.city}</option>
                                    ))}
                                </select>
                                <button
                                    className="db-btn primary"
                                    onClick={() => handleSaveCampus()}
                                    disabled={!selectedCampusId || campusSaving}
                                    style={{padding: "0.5rem 1rem", fontSize: "0.86rem"}}
                                >
                                    {campusSaving ? "Saving..." : "Set Campus"}
                                </button>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="db-loading">Loading clinician dashboard...</div>
                    ) : (
                        <>
                            {/* Dashboard Overview */}
                            {view === "dashboard" && (
                                <>
                                    <div className="db-stats" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                                        <div className="db-stat blue">
                                            <div className="db-stat__label">Treated Patients</div>
                                            <div className="db-stat__value">{patients.length}</div>
                                        </div>
                                        <div className="db-stat amber">
                                            <div className="db-stat__label">Scheduled / Confirmed</div>
                                            <div className="db-stat__value">
                                                {appointments.filter(a => a.status === "SCHEDULED" || a.status === "CONFIRMED").length}
                                            </div>
                                        </div>
                                        <div className="db-stat green">
                                            <div className="db-stat__label">Completed Consultations</div>
                                            <div className="db-stat__value">
                                                {appointments.filter(a => a.status === "COMPLETED").length}
                                            </div>
                                        </div>
                                        <div className="db-stat purple">
                                            <div className="db-stat__label">Practicing Campus</div>
                                            <div className="db-stat__value" style={{ fontSize: "1.05rem", fontWeight: 700 }}>
                                                {profile?.hospitalName || "Central Campus"}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="db-card" style={{ marginBottom: "1.5rem" }}>
                                        <div className="db-card__header">
                                            <h2 className="db-card__title">Quick Actions</h2>
                                        </div>
                                        <div className="db-quick-actions">
                                            <button className="db-quick-action" onClick={() => goTo("appointments")}>
                                                📅 View All Appointments
                                            </button>
                                            <button className="db-quick-action" onClick={() => goTo("patients")}>
                                                🏥 View Patient Records
                                            </button>
                                            <button className="db-quick-action" onClick={() => goTo("profile")}>
                                                👤 Edit Profile &amp; Signature
                                            </button>
                                        </div>
                                    </div>

                                    {/* Recent & Upcoming Appointments Section inside Dashboard */}
                                    <div className="db-card">
                                        <div className="db-card__header">
                                            <div>
                                                <h2 className="db-card__title">Appointments Overview</h2>
                                                <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "2px" }}>
                                                    Upcoming schedule and clinical consultations
                                                </p>
                                            </div>
                                            <button className="db-btn primary" onClick={() => goTo("appointments")}>
                                                Manage All Appointments ({appointments.length})
                                            </button>
                                        </div>
                                        {appointments.length === 0 ? (
                                            <div className="db-empty">No appointments scheduled yet.</div>
                                        ) : (
                                            <div className="db-table-wrap">
                                                <table className="db-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Date &amp; Time</th>
                                                            <th>Patient</th>
                                                            <th>Booking ID</th>
                                                            <th>Campus</th>
                                                            <th>Status</th>
                                                            <th>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {appointments.slice(0, 5).map(a => (
                                                            <tr key={a.id}>
                                                                <td>{a.appointmentDate} &bull; {a.appointmentTime ? a.appointmentTime.slice(0, 5) : "--:--"}</td>
                                                                <td style={{ fontWeight: 600 }}>{a.patientName}</td>
                                                                <td><code style={{ fontSize: "0.82rem" }}>{a.bookingId}</code></td>
                                                                <td>{a.hospitalName || profile?.hospitalName || "Main Campus"}</td>
                                                                <td>
                                                                    <span className={`db-badge ${
                                                                        a.status === "COMPLETED" ? "completed" :
                                                                        a.status === "CONFIRMED" ? "confirmed" :
                                                                        a.status === "CANCELLED" ? "cancelled" : "scheduled"
                                                                    }`}>
                                                                        {a.status}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <button
                                                                        className="db-btn secondary"
                                                                        style={{ padding: "0.3rem 0.65rem", fontSize: "0.82rem" }}
                                                                        onClick={() => {
                                                                            goTo("appointments");
                                                                            toggleAppointmentExpand(a);
                                                                        }}
                                                                    >
                                                                        Clinical Report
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

                            {/* Profile View */}
                            {view === "profile" && profile && (
                                <>
                                    <div className="db-card" style={{marginBottom: "1.5rem"}}>
                                        <div className="db-card__header">
                                            <h2 className="db-card__title">Professional Credentials &amp; Facility</h2>
                                        </div>
                                        <div className="db-profile-grid">
                                            <div className="db-profile-item">
                                                <strong>Full Name</strong>
                                                <span>{profile.name}</span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Email</strong>
                                                <span>{profile.email}</span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Specialty Department</strong>
                                                <span>{profile.department}</span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Qualifications &amp; Degree</strong>
                                                <span>{profile.degree}</span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Clinical Experience</strong>
                                                <span>{profile.yearsOfExperience} years</span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Current Hospital Campus</strong>
                                                <span style={{color: profile.hospitalName ? "#0284c7" : "#ef4444", fontWeight: 700}}>
                                                    {profile.hospitalName || "Not assigned &mdash; select below"}
                                                </span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Assigned Shift Block</strong>
                                                <span style={{color: "#059669", fontWeight: 800}}>
                                                    {profile.shiftBlock === "EVENING" ? "Evening Block (5:00 PM – 8:00 PM)" : "Morning Block (10:00 AM – 2:00 PM)"}
                                                </span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Assigned Working Days</strong>
                                                <span style={{fontWeight: 700, color: "#1e293b"}}>
                                                    {profile.workingDays || "MON,TUE,WED,THU,FRI,SAT (Mon–Sat)"}
                                                </span>
                                            </div>
                                            {profile.hospitalAddress && (
                                                <div className="db-profile-item">
                                                    <strong>Campus Location &amp; City</strong>
                                                    <span>{profile.hospitalAddress}, {profile.hospitalCity}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Campus Selector in Profile */}
                                        <div style={{marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: "1px solid var(--db-border)"}}>
                                            <label style={{display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem", color: "var(--db-text)"}}>
                                                Change Practicing Hospital Campus &amp; Location
                                            </label>
                                            <div style={{display: "flex", gap: "0.75rem", alignItems: "center", maxWidth: "550px"}}>
                                                <select
                                                    value={selectedCampusId}
                                                    onChange={e => setSelectedCampusId(e.target.value)}
                                                    style={{
                                                        flex: 1,
                                                        padding: "0.55rem 0.85rem",
                                                        borderRadius: "8px",
                                                        border: "1px solid var(--db-border)",
                                                        background: "#ffffff",
                                                        fontSize: "0.88rem"
                                                    }}
                                                >
                                                    <option value="">-- Choose Campus --</option>
                                                    {hospitals.map(h => (
                                                        <option key={h.id} value={h.id}>
                                                            {h.name} &bull; {h.city} ({h.address})
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    className="db-btn primary"
                                                    onClick={() => handleSaveCampus()}
                                                    disabled={!selectedCampusId || campusSaving}
                                                >
                                                    {campusSaving ? "Saving..." : "Update Campus"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Signature Upload */}
                                    <div className="db-card">
                                        <div className="db-card__header">
                                            <div>
                                                <h2 className="db-card__title">Official Digital Signature</h2>
                                                <p style={{fontSize: "0.82rem", color: "var(--db-muted)", margin: "0.2rem 0 0"}}>
                                                    Your official signature is stamped onto generated patient medical reports and PDF prescriptions.
                                                </p>
                                            </div>
                                            <label className="db-btn outline" style={{cursor: "pointer"}}>
                                                {signatureUrl ? "Update Signature" : "Upload Signature"}
                                                <input type="file" accept="image/*" ref={sigRef}
                                                    onChange={handleSignatureUpload}
                                                    style={{display: "none"}} />
                                            </label>
                                        </div>
                                        {signatureUrl ? (
                                            <div className="db-signature-preview" style={{marginTop: "0.75rem", padding: "1rem", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #cbd5e1"}}>
                                                <img src={`${API_BASE}${signatureUrl}`} alt="Signature" style={{maxHeight: "60px", objectFit: "contain"}} />
                                                <span style={{color: "#059669", fontSize: "0.82rem", fontWeight: 600, display: "block", marginTop: "0.4rem"}}>
                                                    &bull; Signature active &mdash; automatically certified on all medical reports.
                                                </span>
                                            </div>
                                        ) : (
                                            <p style={{color: "#ef4444", fontSize: "0.86rem", fontWeight: 600, marginTop: "0.5rem"}}>
                                                ⚠️ No digital signature uploaded. Please upload a clear image of your signature for official prescription reports.
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Appointments View */}
                            {view === "appointments" && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <h2 className="db-card__title">
                                            Patient Appointments ({appointments.length})
                                        </h2>
                                    </div>
                                    {appointments.length === 0 ? (
                                        <div className="db-empty">No appointments scheduled yet.</div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>Booking ID</th>
                                                        <th>Patient</th>
                                                        <th>Campus</th>
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Type</th>
                                                        <th>Status</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {appointments.filter(a => a.status === "SCHEDULED" || a.status === "CONFIRMED").map(a => (
                                                        <React.Fragment key={a.id}>
                                                            <tr className="clickable"
                                                                onClick={() => toggleAppointmentExpand(a)}>
                                                                <td style={{fontWeight: 700, color: "var(--db-primary)", fontFamily: "monospace"}}>
                                                                    {a.bookingId || `#${a.id}`}
                                                                </td>
                                                                <td style={{fontWeight: 600}}>{a.patientName}</td>
                                                                <td>{a.hospitalName || profile?.hospitalName || "Central Campus"}</td>
                                                                <td>{a.appointmentDate}</td>
                                                                <td>{a.appointmentTime || "Morning"}</td>
                                                                <td>{a.type}</td>
                                                                <td>
                                                                    <span className={`db-badge ${a.status?.toLowerCase()}`}>
                                                                        {a.status}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <button className="db-btn sm outline"
                                                                        onClick={(e) => { e.stopPropagation(); toggleAppointmentExpand(a); }}>
                                                                        {expandedApptId === a.id ? "Hide Details" : "Clinical Report"}
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                            {expandedApptId === a.id && (
                                                                <tr>
                                                                    <td colSpan="8" style={{padding: 0}}>
                                                                        <div className="db-expandable">
                                                                            {apptReport ? (
                                                                                /* Show existing report with PDF view option */
                                                                                <div style={{background: "#ffffff", padding: "1.25rem", borderRadius: "10px", border: "1.5px solid #0284c7"}}>
                                                                                    <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem"}}>
                                                                                        <h4 style={{margin: 0, color: "#0369a1", fontSize: "1rem"}}>
                                                                                            Official Medical Report for {a.patientName} ({a.bookingId})
                                                                                        </h4>
                                                                                        <button
                                                                                            className="db-btn primary"
                                                                                            style={{padding: "0.4rem 0.85rem", fontSize: "0.82rem"}}
                                                                                            onClick={() => setPreviewReport(apptReport)}
                                                                                        >
                                                                                            📄 View &amp; Download Official PDF Report
                                                                                        </button>
                                                                                    </div>
                                                                                    <div className="db-report-card__body">
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Facility Campus</strong>
                                                                                            <span>{apptReport.scheduledHospital || apptReport.hospitalName || "Total Care Central Hospital"}</span>
                                                                                        </div>
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Clinical Symptoms</strong>
                                                                                            <span>{apptReport.symptoms}</span>
                                                                                        </div>
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Prescription &amp; Drugs</strong>
                                                                                            <span>{apptReport.medicinePrescribed}</span>
                                                                                        </div>
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Dosage Instructions</strong>
                                                                                            <span>{apptReport.medicineDose}</span>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            ) : a.status !== "COMPLETED" ? (
                                                                                /* Report generation form */
                                                                                <div>
                                                                                    <h4 style={{margin: "0 0 0.75rem", color: "var(--db-primary)"}}>
                                                                                        Generate Official Report for {a.patientName}
                                                                                    </h4>
                                                                                    <div className="db-form">
                                                                                        <div className="db-field">
                                                                                            <label>Symptoms &amp; Clinical Observations</label>
                                                                                            <textarea
                                                                                                value={reportForm.symptoms}
                                                                                                onChange={e => setReportForm({...reportForm, symptoms: e.target.value})}
                                                                                                placeholder="Describe the clinical presentation, symptoms, and examination findings..."
                                                                                            />
                                                                                        </div>
                                                                                        <div className="db-field">
                                                                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                                                                                                <label style={{ margin: 0 }}>Prescribed Medicines &amp; Treatment Protocol</label>
                                                                                                <span style={{ fontSize: "0.78rem", color: "#64748b" }}>Select from inventory catalog below or type directly</span>
                                                                                            </div>

                                                                                            {/* Medicine dropdown selector */}
                                                                                            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                                                                                                <select
                                                                                                    style={{
                                                                                                        flex: 1,
                                                                                                        padding: "0.45rem 0.75rem",
                                                                                                        borderRadius: "6px",
                                                                                                        border: "1.5px solid #cbd5e1",
                                                                                                        fontSize: "0.85rem",
                                                                                                        background: "#f8fafc"
                                                                                                    }}
                                                                                                    defaultValue=""
                                                                                                    onChange={(e) => {
                                                                                                        const val = e.target.value;
                                                                                                        if (!val) return;
                                                                                                        setReportForm(prev => {
                                                                                                            const current = prev.medicinePrescribed ? prev.medicinePrescribed.trim() : "";
                                                                                                            if (!current) return { ...prev, medicinePrescribed: val };
                                                                                                            if (current.includes(val)) return prev;
                                                                                                            return { ...prev, medicinePrescribed: `${current}, ${val}` };
                                                                                                        });
                                                                                                        e.target.value = "";
                                                                                                    }}
                                                                                                >
                                                                                                    <option value="">➕ Select medicine from pharmacy catalog to prescribe...</option>
                                                                                                    {availableMedicines.map(m => (
                                                                                                        <option key={m.id} value={m.name} disabled={m.stockStatus === "OUT_OF_STOCK"}>
                                                                                                            {m.name} ({m.category || "General"}) &mdash; {m.stockStatus === "OUT_OF_STOCK" ? "OUT OF STOCK" : `${m.quantity} available (${m.stockStatus})`}
                                                                                                        </option>
                                                                                                    ))}
                                                                                                </select>
                                                                                            </div>

                                                                                            <textarea
                                                                                                value={reportForm.medicinePrescribed}
                                                                                                onChange={e => setReportForm({...reportForm, medicinePrescribed: e.target.value})}
                                                                                                placeholder="Selected medicines will appear here. You can also type or edit medicines directly (e.g. Paracetamol 500mg, Amoxicillin 250mg)..."
                                                                                                rows={3}
                                                                                            />
                                                                                        </div>
                                                                                        <div className="db-field">
                                                                                            <label>Dosage &amp; Frequency</label>
                                                                                            <input
                                                                                                type="text"
                                                                                                value={reportForm.medicineDose}
                                                                                                onChange={e => setReportForm({...reportForm, medicineDose: e.target.value})}
                                                                                                placeholder="e.g., 1 tablet twice daily after meals for 5 days"
                                                                                            />
                                                                                        </div>
                                                                                        <button
                                                                                            className="db-btn success"
                                                                                            onClick={() => handleCreateReport(a.id)}
                                                                                            disabled={reportLoading}
                                                                                        >
                                                                                            {reportLoading ? "Generating Report..." : "Sign & Generate Official Report"}
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            ) : (
                                                                                <p style={{color: "var(--db-text-secondary)"}}>
                                                                                    No report generated for this appointment.
                                                                                </p>
                                                                            )}

                                                                            {/* Patient history drill-down */}
                                                                            <div style={{marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid var(--db-border)"}}>
                                                                                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                                                                                    <button className="db-btn sm outline"
                                                                                        onClick={() => handleDrillDown(a.patientId || a.id)}>
                                                                                        View all appointments with {a.patientName}
                                                                                    </button>
                                                                                    <button className="db-btn sm primary"
                                                                                        style={{ background: "#0284c7", borderColor: "#0284c7", color: "#fff" }}
                                                                                        onClick={() => setFollowUpModalAppt(a)}>
                                                                                        🔄 Request Future Visit (Follow-Up)
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </React.Fragment>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Patients View */}
                            {view === "patients" && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <h2 className="db-card__title">Treated Patients ({patients.length})</h2>
                                    </div>
                                    {patients.length === 0 ? (
                                        <div className="db-empty">No treated patients on record yet. Patients will appear here once you complete a consultation and generate their clinical report.</div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>PATIENT ID</th>
                                                        <th>Patient Name</th>
                                                        <th>Email</th>
                                                        <th>Age / Gender</th>
                                                        <th>Treatment Start</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {patients.map(p => (
                                                        <tr key={p.id} style={{ cursor: "pointer" }} onClick={() => handleViewPatientTimeline(p.id)}>
                                                            <td>
                                                                <span style={{ background: "#eff6ff", color: "#1d4ed8", padding: "3px 8px", borderRadius: "4px", fontSize: "0.78rem", fontWeight: 800, border: "1px solid #bfdbfe" }}>
                                                                    {p.patientSerialId || `PT-${String(p.id).padStart(4, "0")}`}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <div style={{ fontWeight: 700, color: "#0284c7" }}>{p.name}</div>
                                                            </td>
                                                            <td style={{ color: "#64748b", fontSize: "0.85rem" }}>{p.email}</td>
                                                            <td>{p.age ? `${p.age} Yrs` : "34 Yrs"} &bull; {p.gender || "Male"}</td>
                                                            <td>{p.treatmentStartDate || "—"}</td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="db-btn sm primary"
                                                                    style={{ background: "#0284c7", borderColor: "#0284c7", fontSize: "0.78rem", padding: "4px 10px" }}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleViewPatientTimeline(p.id);
                                                                    }}
                                                                >
                                                                    📋 View Medical Timeline &amp; Reports
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Follow-up Visit Request Modal (Doctor to Receptionist) */}
            {followUpModalAppt && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(15, 23, 42, 0.65)",
                    backdropFilter: "blur(4px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1000,
                    padding: "1rem"
                }}>
                    <div style={{
                        background: "#fff",
                        borderRadius: "12px",
                        maxWidth: "500px",
                        width: "100%",
                        padding: "1.5rem",
                        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                            <h3 style={{ margin: 0, fontSize: "1.1rem", color: "#0f172a" }}>
                                🔄 Request Follow-Up Appointment
                            </h3>
                            <button
                                onClick={() => setFollowUpModalAppt(null)}
                                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#94a3b8" }}
                            >
                                ✕
                            </button>
                        </div>
                        <p style={{ margin: "0 0 1rem", fontSize: "0.85rem", color: "#64748b" }}>
                            Request a follow-up consultation for <strong>{followUpModalAppt.patientName}</strong>. The front-desk receptionist will assign the preferred 15-minute slot on this date.
                        </p>
                        <form onSubmit={handleFollowUpSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            <div>
                                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.3rem" }}>
                                    Preferred Future Date *
                                </label>
                                <input
                                    type="date"
                                    min={new Date().toISOString().split("T")[0]}
                                    value={followUpForm.preferredDate}
                                    onChange={e => setFollowUpForm({ ...followUpForm, preferredDate: e.target.value })}
                                    style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.3rem" }}>
                                    Clinical Reason for Follow-Up *
                                </label>
                                <textarea
                                    rows={3}
                                    value={followUpForm.reason}
                                    onChange={e => setFollowUpForm({ ...followUpForm, reason: e.target.value })}
                                    placeholder="e.g. Review blood pressure response after 1 week of medication; check ECG improvement..."
                                    style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                    required
                                />
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "0.5rem" }}>
                                <button
                                    type="button"
                                    className="db-btn secondary"
                                    onClick={() => setFollowUpModalAppt(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="db-btn primary"
                                    disabled={submittingFollowUp}
                                >
                                    {submittingFollowUp ? "Submitting..." : "Send Request to Receptionist"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Official Report Modal Preview */}
            {previewReport && (
                <OfficialReportModal
                    report={previewReport}
                    onClose={() => setPreviewReport(null)}
                />
            )}
        </div>
    );
}