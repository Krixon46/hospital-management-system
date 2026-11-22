import React, { useEffect, useState, useRef } from "react";
import { api } from "../services/api";
import OfficialReportModal from "../components/OfficialReportModal";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function PatientDashboard({ user, onLogout }) {
    const [view, setView] = useState("profile");
    const [profile, setProfile] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [profilePic, setProfilePic] = useState(null);
    const [selectedReport, setSelectedReport] = useState(null);
    const fileRef = useRef(null);
    const [checkingInId, setCheckingInId] = useState(null);

    async function handleCheckIn(apptId) {
        setCheckingInId(apptId);
        setError("");
        try {
            await api.patientCheckIn(apptId);
            await load();
        } catch (err) {
            setError(err.message || "Failed to check in for consultation.");
        } finally {
            setCheckingInId(null);
        }
    }

    async function load() {
        setError("");
        try {
            const me = await api.getPatientMe();
            setProfile(me);
            setProfilePic(me.profilePicUrl || null);
            const appts = await api.getMyAppointments();
            setAppointments(Array.isArray(appts) ? appts : []);
            const reps = await api.getMyReports();
            setReports(Array.isArray(reps) ? reps : []);
        } catch (e) {
            setError(e.message || "Could not load your information.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, []);

    function goTo(v) { setView(v); load(); }

    async function handleProfilePicUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const result = await api.uploadPatientProfilePic(file);
            setProfilePic(result.url);
        } catch (err) {
            setError("Failed to upload profile picture.");
        }
    }

    const initials = (profile?.name || user.user?.name || "P").charAt(0).toUpperCase();
    const displayName = profile?.name || user.user?.name || "Patient";

    const navItems = [
        { key: "profile", label: "Profile", icon: "👤" },
        { key: "appointments", label: "Appointments", icon: "📅" },
        { key: "reports", label: "Reports", icon: "📋" },
    ];

    const upcomingAppts = appointments.filter(a => a.status === "SCHEDULED" || a.status === "CONFIRMED");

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
                        <div className="db-brand-subtitle">Patient Portal</div>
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
                            <input type="file" accept="image/*" ref={fileRef} onChange={handleProfilePicUpload} />
                        </label>
                    </div>
                    <p className="db-sidebar__name">{displayName}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", justifyContent: "center", marginTop: "0.25rem" }}>
                        <span className="db-sidebar__role" style={{ margin: 0 }}>Patient</span>
                        <span style={{ background: "#eff6ff", color: "#1d4ed8", padding: "1px 6px", borderRadius: "4px", fontSize: "0.75rem", fontWeight: 700, border: "1px solid #bfdbfe", letterSpacing: "0.5px" }}>
                            {profile?.patientSerialId || `PT-${String(profile?.id || 1).padStart(4, "0")}`}
                        </span>
                    </div>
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
                            <div className="db-user-pill__role">Patient Account</div>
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
                            {view === "profile" && "My Patient Profile"}
                            {view === "appointments" && "My Scheduled Appointments"}
                            {view === "reports" && "Official Medical Reports"}
                        </h1>
                        <p className="db-topbar__subtitle">Welcome back, {displayName}</p>
                    </div>
                </header>

                <div className="db-content">
                    {error && <div className="db-error">{error}</div>}

                    {loading ? (
                        <div className="db-loading">Loading your medical records...</div>
                    ) : (
                        <>
                            {/* Profile View */}
                            {view === "profile" && profile && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <h2 className="db-card__title">Personal &amp; Medical Information</h2>
                                    </div>
                                    <div className="db-profile-grid">
                                        <div className="db-profile-item" style={{ gridColumn: "1 / -1", background: "#f0f9ff", border: "1.5px solid #bae6fd", padding: "1rem", borderRadius: "8px" }}>
                                            <strong style={{ color: "#0369a1", fontSize: "0.85rem", textTransform: "uppercase" }}>Official Hospital Patient ID</strong>
                                            <span style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0284c7", letterSpacing: "1px", display: "block", marginTop: "0.25rem" }}>
                                                {profile.patientSerialId || `PT-${String(profile.id).padStart(4, "0")}`}
                                            </span>
                                            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                                                Serial Patient Identification Number assigned upon hospital registry.
                                            </span>
                                        </div>
                                        <div className="db-profile-item">
                                            <strong>Full Name</strong>
                                            <span>{profile.name}</span>
                                        </div>
                                        <div className="db-profile-item">
                                            <strong>Email</strong>
                                            <span>{profile.email}</span>
                                        </div>
                                        <div className="db-profile-item">
                                            <strong>Age / Gender</strong>
                                            <span>{profile.age ? `${profile.age} Years` : "34 Years"} &bull; {profile.gender || "Male"}</span>
                                        </div>
                                        <div className="db-profile-item">
                                            <strong>Primary Health Issue</strong>
                                            <span>{profile.medicalIssue || "General Care"}</span>
                                        </div>
                                        <div className="db-profile-item">
                                            <strong>Treatment Start Date</strong>
                                            <span>{profile.treatmentStartDate || "Not specified"}</span>
                                        </div>
                                        <div className="db-profile-item">
                                            <strong>Total Reports on File</strong>
                                            <span>{reports.length} Reports</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Appointments View */}
                            {view === "appointments" && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <div>
                                            <h2 className="db-card__title">
                                                Upcoming Consultations ({upcomingAppts.length})
                                            </h2>
                                            <p style={{fontSize: "0.82rem", color: "var(--db-muted)", margin: "0.25rem 0 0"}}>
                                                Appointments are booked and managed directly by our front-desk hospital receptionists.
                                            </p>
                                        </div>
                                    </div>

                                    {appointments.length === 0 ? (
                                        <div className="db-empty">
                                            <p>No upcoming appointments. Please visit the hospital reception counter or call to schedule your next appointment.</p>
                                        </div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>Booking ID</th>
                                                        <th>Doctor</th>
                                                        <th>Department</th>
                                                        <th>Hospital Campus</th>
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Status</th>
                                                        <th>Queue Check-In</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {appointments.map(a => (
                                                        <tr key={a.id}>
                                                            <td style={{fontWeight: 700, color: "var(--db-primary)", fontFamily: "monospace"}}>
                                                                {a.bookingId || `#${a.id}`}
                                                            </td>
                                                            <td style={{fontWeight: 600}}>{a.doctorName}</td>
                                                            <td>{a.doctorDepartment}</td>
                                                            <td>{a.hospitalName || "Central Hospital"}</td>
                                                            <td>{a.appointmentDate}</td>
                                                            <td>{a.appointmentTime || "Morning Slot"}</td>
                                                            <td>
                                                                <span className={`db-badge ${a.status?.toLowerCase()}`}>
                                                                    {a.status}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                {a.checkedIn ? (
                                                                    <span style={{
                                                                        display: "inline-flex",
                                                                        alignItems: "center",
                                                                        gap: "4px",
                                                                        padding: "4px 10px",
                                                                        borderRadius: "9999px",
                                                                        background: "#ecfdf5",
                                                                        color: "#047857",
                                                                        fontWeight: 800,
                                                                        fontSize: "0.8rem",
                                                                        border: "1.5px solid #a7f3d0"
                                                                    }}>
                                                                        ✅ In Queue &bull; Token #{a.queuePosition}
                                                                    </span>
                                                                ) : a.status === "COMPLETED" || a.status === "CANCELLED" ? (
                                                                    <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>—</span>
                                                                ) : (
                                                                    <button
                                                                        className="db-btn sm primary"
                                                                        style={{ background: "#0284c7", borderColor: "#0284c7", fontSize: "0.78rem" }}
                                                                        onClick={() => handleCheckIn(a.id)}
                                                                        disabled={checkingInId === a.id}
                                                                    >
                                                                        {checkingInId === a.id ? "Checking in..." : "Check In (FIFO Queue)"}
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Reports View */}
                            {view === "reports" && (
                                <div>
                                    <div className="db-card__header" style={{marginBottom: "1rem"}}>
                                        <div>
                                            <h2 className="db-card__title">Official Past Treatment Reports &amp; Prescriptions</h2>
                                            <p style={{fontSize: "0.82rem", color: "var(--db-muted)", margin: "0.2rem 0 0"}}>
                                                Official diagnostic reports generated by your treating doctors. Click to view or download as official PDF.
                                            </p>
                                        </div>
                                    </div>

                                    {reports.length === 0 ? (
                                        <div className="db-card">
                                            <div className="db-empty">
                                                <p>No reports available yet. Reports will appear here after your consultation and doctor sign-off.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{display: "grid", gap: "1rem"}}>
                                            {reports.map(r => (
                                                <div key={r.id} className="db-report-card" style={{borderLeft: "4px solid #0284c7"}}>
                                                    <div className="db-report-card__header" style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                                                        <div>
                                                            <span className="db-report-card__booking" style={{fontSize: "1rem", fontWeight: 700, color: "#0369a1"}}>
                                                                {r.bookingId || `Report #${r.id}`}
                                                            </span>
                                                            <span style={{fontSize: "0.8rem", color: "#64748b", marginLeft: "0.75rem"}}>
                                                                &bull; {r.hospitalName || "Total Care Central Hospital"}
                                                            </span>
                                                        </div>
                                                        <div style={{display: "flex", alignItems: "center", gap: "0.75rem"}}>
                                                            <span className="db-report-card__date" style={{fontWeight: 600}}>
                                                                Treatment Date: {r.appointmentDate}
                                                            </span>
                                                            <button
                                                                className="db-btn primary"
                                                                style={{padding: "0.4rem 0.85rem", fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: "0.4rem"}}
                                                                onClick={() => setSelectedReport(r)}
                                                            >
                                                                📄 View Official Report / PDF
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="db-report-card__body" style={{marginTop: "0.75rem"}}>
                                                        <div className="db-report-card__field">
                                                            <strong>Attending Clinician</strong>
                                                            <span>{r.doctorName} ({r.doctorDepartment})</span>
                                                        </div>
                                                        <div className="db-report-card__field">
                                                            <strong>Scheduled Facility</strong>
                                                            <span>{r.scheduledHospital || r.hospitalName || "Central Campus"}</span>
                                                        </div>
                                                        <div className="db-report-card__field">
                                                            <strong>Symptoms / Chief Complaint</strong>
                                                            <span>{r.symptoms || "\u2014"}</span>
                                                        </div>
                                                        <div className="db-report-card__field">
                                                            <strong>Prescribed Medication &amp; Dose</strong>
                                                            <span><strong>{r.medicinePrescribed || "\u2014"}</strong> &bull; {r.medicineDose || "\u2014"}</span>
                                                        </div>
                                                    </div>

                                                    {r.doctorSignatureUrl && (
                                                        <div className="db-report-card__signature" style={{marginTop: "0.75rem", borderTop: "1px dashed #e2e8f0", paddingTop: "0.5rem"}}>
                                                            <img
                                                                src={`${API_BASE}${r.doctorSignatureUrl}`}
                                                                alt="Doctor Signature"
                                                                style={{maxHeight: "36px", objectFit: "contain"}}
                                                            />
                                                            <span style={{fontSize: "0.75rem", color: "#059669", fontWeight: 600}}>&bull; Digitally Signed by {r.doctorName}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Official Medical Report Modal */}
            {selectedReport && (
                <OfficialReportModal
                    report={selectedReport}
                    onClose={() => setSelectedReport(null)}
                />
            )}
        </div>
    );
}