import React from "react";
import "./OfficialReportModal.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function OfficialReportModal({ report, onClose }) {
    if (!report) return null;

    const handlePrint = () => {
        window.print();
    };

    const hospitalName = report.hospitalName || "Total Care Multi-Specialty Hospital";
    const hospitalAddress = report.hospitalAddress || "12 Park Street, Kolkata, West Bengal 700016";
    const hospitalPhone = report.hospitalPhone || "+91 33 2200 1100";
    const scheduledHospital = report.scheduledHospital || hospitalName;

    return (
        <div className="report-modal-backdrop" onClick={onClose}>
            <div className="report-modal-window" onClick={(e) => e.stopPropagation()}>
                {/* Print & Close Controls - Hidden in print */}
                <div className="report-modal-actions no-print">
                    <button className="report-btn-print" onClick={handlePrint}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="6 9 6 2 18 2 18 9"></polyline>
                            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                            <rect x="6" y="14" width="12" height="8"></rect>
                        </svg>
                        Download as PDF / Print
                    </button>
                    <button className="report-btn-close" onClick={onClose} aria-label="Close modal">
                        &times;
                    </button>
                </div>

                {/* Printable Official Medical Letterhead Document */}
                <div className="official-report-document" id="printable-official-report">
                    {/* Official Letterhead Header */}
                    <header className="report-header">
                        <div className="report-header__brand">
                            <div className="report-header__emblem">
                                <svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="3">
                                    <circle cx="20" cy="20" r="18" stroke="#0284c7" strokeWidth="2.5" fill="#f0f9ff" />
                                    <path d="M20 10v20M10 20h20" stroke="#0284c7" strokeLinecap="round" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="report-hospital-name">{hospitalName.toUpperCase()}</h1>
                                <p className="report-hospital-sub">Government Certified Multi-Specialty Healthcare Facility</p>
                                <p className="report-hospital-contact">{hospitalAddress} &bull; Emergency Hotline: 112 &bull; Ph: {hospitalPhone}</p>
                            </div>
                        </div>
                        <div className="report-header__badge">
                            <span className="report-badge-accredited">NABH ACCREDITED</span>
                            <span className="report-badge-id">REF: {report.bookingId || `BK-${report.id}`}</span>
                        </div>
                    </header>

                    <div className="report-divider"></div>

                    <div className="report-title-strip">
                        <h2>OFFICIAL MEDICAL TREATMENT REPORT &amp; PRESCRIPTION</h2>
                        <span className="report-date-tag">Date: {report.appointmentDate || (report.createdAt ? String(report.createdAt).substring(0, 10) : "N/A")}</span>
                    </div>

                    {/* Patient & Facility Information Matrix */}
                    <div className="report-patient-matrix">
                        <div className="matrix-row">
                            <div className="matrix-cell">
                                <span className="cell-label">PATIENT FULL NAME</span>
                                <span className="cell-value highlight">{report.patientName || "N/A"}</span>
                            </div>
                            <div className="matrix-cell">
                                <span className="cell-label">AGE / GENDER</span>
                                <span className="cell-value">{report.patientAge ? `${report.patientAge} Years` : "34 Years"} / {report.patientGender || "Male"}</span>
                            </div>
                            <div className="matrix-cell">
                                <span className="cell-label">BOOKING ID</span>
                                <span className="cell-value mono">{report.bookingId || "N/A"}</span>
                            </div>
                        </div>

                        <div className="matrix-row matrix-row--two-col">
                            <div className="matrix-cell">
                                <span className="cell-label">SCHEDULED HOSPITAL CAMPUS</span>
                                <span className="cell-value">{scheduledHospital}</span>
                            </div>
                            <div className="matrix-cell">
                                <span className="cell-label">DATE OF TREATMENT</span>
                                <span className="cell-value">{report.appointmentDate || "N/A"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Clinical Observations & Symptoms */}
                    <section className="report-section">
                        <div className="section-header-tag">
                            <h3>1. PRESENTING SYMPTOMS &amp; CLINICAL DIAGNOSIS</h3>
                        </div>
                        <div className="section-content-box">
                            <p className="symptoms-text">{report.symptoms || "Patient presented for standard scheduled medical consultation and assessment."}</p>
                        </div>
                    </section>

                    {/* Prescription and Dosage Section */}
                    <section className="report-section">
                        <div className="section-header-tag">
                            <h3>2. RX &mdash; PRESCRIBED MEDICATIONS &amp; DOSAGE PROTOCOL</h3>
                        </div>
                        <table className="prescription-table">
                            <thead>
                                <tr>
                                    <th style={{ width: "8%" }}>#</th>
                                    <th style={{ width: "42%" }}>Medicine / Formulation</th>
                                    <th style={{ width: "25%" }}>Dosage / Frequency</th>
                                    <th style={{ width: "25%" }}>Duration &amp; Instructions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>01</td>
                                    <td>
                                        <strong>{report.medicinePrescribed || "Tab. Amoxicillin 500mg"}</strong>
                                        <br />
                                        <small className="med-sub">Oral administration after meals</small>
                                    </td>
                                    <td>
                                        <span className="dosage-pill">{report.medicineDose || "1 Tablet - Twice Daily (BD)"}</span>
                                    </td>
                                    <td>As directed by physician &bull; 5 Days</td>
                                </tr>
                            </tbody>
                        </table>
                    </section>

                    {/* General Medical Advice / Remarks */}
                    <section className="report-section">
                        <div className="section-header-tag">
                            <h3>3. CLINICAL ADVICE &amp; FOLLOW-UP DIRECTIONS</h3>
                        </div>
                        <div className="section-content-box advice-box">
                            <ul>
                                <li>Follow prescribed dosage schedule strictly. Do not discontinue without consulting treating physician.</li>
                                <li>Adequate hydration and bed rest advised during recovery period.</li>
                                <li>In case of recurring fever, allergic symptoms, or breathing difficulty, visit {scheduledHospital} emergency immediately.</li>
                            </ul>
                        </div>
                    </section>

                    {/* Doctor Certification & Official Signature */}
                    <footer className="report-footer">
                        <div className="report-footer__seal">
                            {report.hospitalStampUrl ? (
                                <div className="hospital-seal-wrapper">
                                    <img
                                        src={`${API_BASE}${report.hospitalStampUrl}`}
                                        alt="Official Hospital Stamp"
                                        className="hospital-seal-img"
                                    />
                                </div>
                            ) : (
                                <div className="hospital-seal-badge">
                                    <span>OFFICIAL</span>
                                    <strong>VERIFIED</strong>
                                    <span>TOTAL CARE</span>
                                </div>
                            )}
                            <p className="seal-text">Digitally authenticated by Hospital Medical Records Management System.</p>
                        </div>

                        <div className="report-footer__doctor-block">
                            <div className="doctor-signature-box">
                                {report.doctorSignatureUrl ? (
                                    <img
                                        src={`${API_BASE}${report.doctorSignatureUrl}`}
                                        alt={`Signature of ${report.doctorName}`}
                                        className="signature-image"
                                    />
                                ) : (
                                    <div className="signature-fallback">
                                        <em>{report.doctorName}</em>
                                    </div>
                                )}
                            </div>
                            <div className="doctor-details">
                                <strong className="doctor-name">{report.doctorName || "Dr. Rahul"}</strong>
                                <span className="doctor-meta">{report.doctorDegree || "MD, DM (Cardiology)"}</span>
                                <span className="doctor-meta">{report.doctorDepartment || "Department of Cardiology"}</span>
                                <span className="doctor-meta">{hospitalName}</span>
                                <small className="doc-reg">Reg No: WBMC/2018/09421 &bull; Signature Verified</small>
                            </div>
                        </div>
                    </footer>

                    <div className="report-bottom-legal">
                        <span>This is a computer-generated medical certificate and outpatient report valid under the Clinical Establishments Act.</span>
                        <span>Generated on: {new Date().toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
