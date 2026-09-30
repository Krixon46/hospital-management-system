import React, { useEffect, useState, useRef } from "react";
import { api } from "../services/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function DoctorDashboard({ user, onLogout }) {
    const [view, setView] = useState("profile");
    const [profile, setProfile] = useState(null);
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [profilePic, setProfilePic] = useState(null);
    const [signatureUrl, setSignatureUrl] = useState(null);
    const picRef = useRef(null);
    const sigRef = useRef(null);

    // Expandable appointment state
    const [expandedApptId, setExpandedApptId] = useState(null);
    const [apptReport, setApptReport] = useState(null);
    const [reportForm, setReportForm] = useState({ symptoms: "", medicinePrescribed: "", medicineDose: "" });
    const [reportLoading, setReportLoading] = useState(false);

    // Patient drill-down state
    const [drillPatientId, setDrillPatientId] = useState(null);
    const [drillAppts, setDrillAppts] = useState([]);
    const [drillLoading, setDrillLoading] = useState(false);

    async function load() {
        setError("");
        try {
            const me = await api.getDoctorMe();
            const list = await api.getDoctorPatients();
            const appts = await api.getDoctorAppointments();
            setProfile(me);
            setProfilePic(me.profilePicUrl || null);
            setSignatureUrl(me.signatureUrl || null);
            setPatients(list);
            setAppointments(Array.isArray(appts) ? appts : []);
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
        if (v !== "profile") load();
    }

    async function handleProfilePicUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const result = await api.uploadDoctorProfilePic(file);
            setProfilePic(result.url);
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

    async function toggleAppointmentExpand(appt) {
        if (expandedApptId === appt.id) {
            setExpandedApptId(null);
            setApptReport(null);
            return;
        }
        setExpandedApptId(appt.id);
        setApptReport(null);
        setReportForm({ symptoms: "", medicinePrescribed: "", medicineDose: "" });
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
            });
            setApptReport(report);
            setSuccessMsg("Report generated successfully! Appointment marked as completed.");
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
        { key: "profile", label: "Profile", icon: "👤" },
        { key: "appointments", label: "Appointments", icon: "📅" },
        { key: "patients", label: "Patients", icon: "🏥" },
    ];

    return (
        <div className="db-layout">
            {/* Sidebar */}
            <aside className="db-sidebar">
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
                    <p className="db-sidebar__role">Doctor &middot; {profile?.department || ""}</p>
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

                <div className="db-sidebar__logout">
                    <button onClick={onLogout}>🚪 Log out</button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="db-main">
                <header className="db-topbar">
                    <div>
                        <h1 className="db-topbar__title">
                            {view === "profile" && "My Profile"}
                            {view === "appointments" && "Appointments"}
                            {view === "patients" && "Patients"}
                        </h1>
                        <p className="db-topbar__subtitle">Welcome back, {displayName}</p>
                    </div>
                </header>

                <div className="db-content">
                    {error && <div className="db-error">{error}</div>}
                    {successMsg && <div className="db-success-msg">{successMsg}</div>}

                    {loading ? (
                        <div className="db-loading">Loading dashboard...</div>
                    ) : (
                        <>
                            {/* Profile View */}
                            {view === "profile" && profile && (
                                <>
                                    <div className="db-card" style={{marginBottom: "1.5rem"}}>
                                        <div className="db-card__header">
                                            <h2 className="db-card__title">Professional Information</h2>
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
                                                <strong>Department</strong>
                                                <span>{profile.department}</span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Degree</strong>
                                                <span>{profile.degree}</span>
                                            </div>
                                            <div className="db-profile-item">
                                                <strong>Experience</strong>
                                                <span>{profile.yearsOfExperience} years</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Signature Upload */}
                                    <div className="db-card">
                                        <div className="db-card__header">
                                            <h2 className="db-card__title">Digital Signature</h2>
                                            <label className="db-btn outline" style={{cursor: "pointer"}}>
                                                {signatureUrl ? "Update Signature" : "Upload Signature"}
                                                <input type="file" accept="image/*" ref={sigRef}
                                                    onChange={handleSignatureUpload}
                                                    style={{display: "none"}} />
                                            </label>
                                        </div>
                                        {signatureUrl ? (
                                            <div className="db-signature-preview">
                                                <img src={`${API_BASE}${signatureUrl}`} alt="Signature" />
                                                <span style={{color: "var(--db-text-secondary)", fontSize: "0.85rem"}}>
                                                    Your signature will appear on patient reports.
                                                </span>
                                            </div>
                                        ) : (
                                            <p style={{color: "var(--db-text-secondary)", fontSize: "0.9rem"}}>
                                                Upload your signature to include it in patient reports.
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
                                            All Appointments ({appointments.length})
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
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Type</th>
                                                        <th>Status</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {appointments.map(a => (
                                                        <React.Fragment key={a.id}>
                                                            <tr className="clickable"
                                                                onClick={() => toggleAppointmentExpand(a)}>
                                                                <td style={{fontWeight: 600, color: "var(--db-primary)"}}>
                                                                    {a.bookingId || `#${a.id}`}
                                                                </td>
                                                                <td>{a.patientName}</td>
                                                                <td>{a.appointmentDate}</td>
                                                                <td>{a.appointmentTime || "\u2014"}</td>
                                                                <td>{a.type}</td>
                                                                <td>
                                                                    <span className={`db-badge ${a.status?.toLowerCase()}`}>
                                                                        {a.status}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <button className="db-btn sm outline"
                                                                        onClick={(e) => { e.stopPropagation(); toggleAppointmentExpand(a); }}>
                                                                        {expandedApptId === a.id ? "Close" : "Details"}
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                            {expandedApptId === a.id && (
                                                                <tr>
                                                                    <td colSpan="7" style={{padding: 0}}>
                                                                        <div className="db-expandable">
                                                                            {apptReport ? (
                                                                                /* Show existing report */
                                                                                <div>
                                                                                    <h4 style={{margin: "0 0 0.75rem", color: "var(--db-primary)"}}>
                                                                                        Report for {a.bookingId}
                                                                                    </h4>
                                                                                    <div className="db-report-card__body">
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Symptoms</strong>
                                                                                            <span>{apptReport.symptoms}</span>
                                                                                        </div>
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Medicine</strong>
                                                                                            <span>{apptReport.medicinePrescribed}</span>
                                                                                        </div>
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Dose</strong>
                                                                                            <span>{apptReport.medicineDose}</span>
                                                                                        </div>
                                                                                        <div className="db-report-card__field">
                                                                                            <strong>Created</strong>
                                                                                            <span>{apptReport.createdAt}</span>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            ) : a.status !== "COMPLETED" ? (
                                                                                /* Report generation form */
                                                                                <div>
                                                                                    <h4 style={{margin: "0 0 0.75rem"}}>
                                                                                        Generate Report for {a.patientName}
                                                                                    </h4>
                                                                                    <div className="db-form">
                                                                                        <div className="db-field">
                                                                                            <label>Symptoms</label>
                                                                                            <textarea
                                                                                                value={reportForm.symptoms}
                                                                                                onChange={e => setReportForm({...reportForm, symptoms: e.target.value})}
                                                                                                placeholder="Describe the patient's symptoms..."
                                                                                            />
                                                                                        </div>
                                                                                        <div className="db-field">
                                                                                            <label>Medicine Prescribed</label>
                                                                                            <textarea
                                                                                                value={reportForm.medicinePrescribed}
                                                                                                onChange={e => setReportForm({...reportForm, medicinePrescribed: e.target.value})}
                                                                                                placeholder="List medicines prescribed..."
                                                                                            />
                                                                                        </div>
                                                                                        <div className="db-field">
                                                                                            <label>Medicine Dose</label>
                                                                                            <input
                                                                                                type="text"
                                                                                                value={reportForm.medicineDose}
                                                                                                onChange={e => setReportForm({...reportForm, medicineDose: e.target.value})}
                                                                                                placeholder="e.g., 500mg twice daily after meals"
                                                                                            />
                                                                                        </div>
                                                                                        <button
                                                                                            className="db-btn success"
                                                                                            onClick={() => handleCreateReport(a.id)}
                                                                                            disabled={reportLoading}
                                                                                        >
                                                                                            {reportLoading ? "Generating..." : "Generate Report & Complete"}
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
                                                                                <button className="db-btn sm outline"
                                                                                    onClick={() => handleDrillDown(a.patientEmail ? a.id : a.id)}>
                                                                                    View all appointments with {a.patientName}
                                                                                </button>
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
                                        <h2 className="db-card__title">Patients</h2>
                                    </div>
                                    {patients.length === 0 ? (
                                        <div className="db-empty">No patients registered yet.</div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>Name</th>
                                                        <th>Medical Issue</th>
                                                        <th>Treatment Start</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {patients.map(p => (
                                                        <tr key={p.id}>
                                                            <td>{p.name}</td>
                                                            <td>{p.medicalIssue || "\u2014"}</td>
                                                            <td>{p.treatmentStartDate || "\u2014"}</td>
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
        </div>
    );
}