import React, { useEffect, useState, useRef } from "react";
import { api } from "../services/api";
import BookAppointmentForm from "./BookAppointmentForm";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function PatientDashboard({ user, onLogout }) {
    const [view, setView] = useState("profile");
    const [profile, setProfile] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [profilePic, setProfilePic] = useState(null);
    const fileRef = useRef(null);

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

    function goTo(v) { setView(v); if (v !== "book") load(); }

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
        { key: "book", label: "Book Appointment", icon: "➕" },
    ];

    const upcomingAppts = appointments.filter(a => a.status === "SCHEDULED");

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
                            <input type="file" accept="image/*" ref={fileRef} onChange={handleProfilePicUpload} />
                        </label>
                    </div>
                    <p className="db-sidebar__name">{displayName}</p>
                    <p className="db-sidebar__role">Patient</p>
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
                            {view === "appointments" && "My Appointments"}
                            {view === "reports" && "Medical Reports"}
                            {view === "book" && "Book Appointment"}
                        </h1>
                        <p className="db-topbar__subtitle">Welcome back, {displayName}</p>
                    </div>
                </header>

                <div className="db-content">
                    {error && <div className="db-error">{error}</div>}

                    {loading ? (
                        <div className="db-loading">Loading your information...</div>
                    ) : (
                        <>
                            {/* Profile View */}
                            {view === "profile" && profile && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <h2 className="db-card__title">Personal Information</h2>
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
                                            <strong>Medical Condition</strong>
                                            <span>{profile.medicalIssue || "Not specified"}</span>
                                        </div>
                                        <div className="db-profile-item">
                                            <strong>Treatment Start Date</strong>
                                            <span>{profile.treatmentStartDate || "Not specified"}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Appointments View */}
                            {view === "appointments" && (
                                <div className="db-card">
                                    <div className="db-card__header">
                                        <h2 className="db-card__title">
                                            Upcoming Appointments ({upcomingAppts.length})
                                        </h2>
                                        <button className="db-btn primary" onClick={() => setView("book")}>
                                            + Book New
                                        </button>
                                    </div>
                                    {appointments.length === 0 ? (
                                        <div className="db-empty">
                                            <p>No appointments yet. Book one to get started!</p>
                                        </div>
                                    ) : (
                                        <div className="db-table-wrap">
                                            <table className="db-table">
                                                <thead>
                                                    <tr>
                                                        <th>Booking ID</th>
                                                        <th>Doctor</th>
                                                        <th>Department</th>
                                                        <th>Date</th>
                                                        <th>Time</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {appointments.map(a => (
                                                        <tr key={a.id}>
                                                            <td style={{fontWeight: 600, color: "var(--db-primary)"}}>
                                                                {a.bookingId || `#${a.id}`}
                                                            </td>
                                                            <td>{a.doctorName}</td>
                                                            <td>{a.doctorDepartment}</td>
                                                            <td>{a.appointmentDate}</td>
                                                            <td>{a.appointmentTime || "\u2014"}</td>
                                                            <td>
                                                                <span className={`db-badge ${a.status?.toLowerCase()}`}>
                                                                    {a.status}
                                                                </span>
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
                                        <h2 className="db-card__title">Past Treatment Reports</h2>
                                    </div>
                                    {reports.length === 0 ? (
                                        <div className="db-card">
                                            <div className="db-empty">
                                                <p>No reports available yet. Reports will appear here after your doctor generates them.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        reports.map(r => (
                                            <div key={r.id} className="db-report-card">
                                                <div className="db-report-card__header">
                                                    <span className="db-report-card__booking">
                                                        {r.bookingId || `Report #${r.id}`}
                                                    </span>
                                                    <span className="db-report-card__date">
                                                        {r.appointmentDate}
                                                    </span>
                                                </div>
                                                <div className="db-report-card__body">
                                                    <div className="db-report-card__field">
                                                        <strong>Doctor</strong>
                                                        <span>{r.doctorName} ({r.doctorDepartment})</span>
                                                    </div>
                                                    <div className="db-report-card__field">
                                                        <strong>Symptoms</strong>
                                                        <span>{r.symptoms || "\u2014"}</span>
                                                    </div>
                                                    <div className="db-report-card__field">
                                                        <strong>Medicine Prescribed</strong>
                                                        <span>{r.medicinePrescribed || "\u2014"}</span>
                                                    </div>
                                                    <div className="db-report-card__field">
                                                        <strong>Dose</strong>
                                                        <span>{r.medicineDose || "\u2014"}</span>
                                                    </div>
                                                </div>
                                                {r.doctorSignatureUrl && (
                                                    <div className="db-report-card__signature">
                                                        <img
                                                            src={`${API_BASE}${r.doctorSignatureUrl}`}
                                                            alt="Doctor Signature"
                                                        />
                                                        <span>Doctor's Signature</span>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Book Appointment View */}
                            {view === "book" && (
                                <BookAppointmentForm onSuccess={() => goTo("appointments")} />
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}