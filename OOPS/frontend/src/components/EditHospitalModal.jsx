import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import "./EditHospitalModal.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function EditHospitalModal({ hospital, onClose, onSuccess }) {
    if (!hospital) return null;

    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, []);

    const [name, setName] = useState(hospital.name || "");
    const [address, setAddress] = useState(hospital.address || "");
    const [city, setCity] = useState(hospital.city || "");
    const [phone, setPhone] = useState(hospital.phone || "");
    const [departments, setDepartments] = useState(hospital.departments || "");
    const [servicesOffered, setServicesOffered] = useState(hospital.servicesOffered || "");
    const [is24Hours, setIs24Hours] = useState(Boolean(hospital.is24Hours));

    const [stampFile, setStampFile] = useState(null);
    const [stampPreview, setStampPreview] = useState(
        hospital.officialStampUrl ? `${API_BASE}${hospital.officialStampUrl}` : null
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (file) {
            setStampFile(file);
            const objectUrl = URL.createObjectURL(file);
            setStampPreview(objectUrl);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!name.trim()) {
            setError("Hospital name is required.");
            return;
        }
        if (!city.trim()) {
            setError("City is required.");
            return;
        }

        setLoading(true);
        try {
            // 1. Update hospital details
            await api.updateHospital(hospital.id, {
                name: name.trim(),
                address: address.trim(),
                city: city.trim(),
                phone: phone.trim(),
                departments: departments.trim(),
                servicesOffered: servicesOffered.trim(),
                is24Hours,
            });

            // 2. Upload official stamp if a new one was selected
            if (stampFile) {
                await api.uploadHospitalStamp(hospital.id, stampFile);
            }

            setSuccess("Hospital details and official stamp saved successfully!");
            setTimeout(() => {
                if (onSuccess) onSuccess();
                onClose();
            }, 900);
        } catch (err) {
            setError(err.message || "Failed to update hospital.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="edit-hospital-backdrop" onClick={onClose}>
            <div className="edit-hospital-modal" onClick={(e) => e.stopPropagation()}>
                <header className="edit-hospital-header">
                    <h3>Edit Hospital &amp; Official Stamp</h3>
                    <button className="edit-hospital-close" onClick={onClose} aria-label="Close">
                        &times;
                    </button>
                </header>

                <form className="edit-hospital-form" onSubmit={handleSubmit}>
                    <div className="edit-hospital-body">
                        {error && <div className="edit-msg-error">{error}</div>}
                        {success && <div className="edit-msg-success">{success}</div>}

                        {/* Official Stamp Upload Feature */}
                        <div className="stamp-section">
                            <div className="stamp-section__header">
                                <h4 className="stamp-section__title">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    </svg>
                                    Official Hospital Stamp
                                </h4>
                                {stampPreview && (
                                    <span className="stamp-section__badge">Stamp Configured</span>
                                )}
                            </div>

                            <div className="stamp-box-preview">
                                <div className="stamp-preview-avatar">
                                    {stampPreview ? (
                                        <img src={stampPreview} alt="Hospital Stamp Preview" />
                                    ) : (
                                        <span>No Stamp</span>
                                    )}
                                </div>
                                <div className="stamp-upload-actions">
                                    <label className="stamp-input-label">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                            <polyline points="17 8 12 3 7 8" />
                                            <line x1="12" y1="3" x2="12" y2="15" />
                                        </svg>
                                        {stampPreview ? "Change Official Stamp" : "Upload Official Stamp"}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            disabled={loading}
                                        />
                                    </label>
                                    <p className="stamp-hint">
                                        This official seal will appear printed on all patient medical reports and prescriptions for this hospital.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Hospital Details Fields */}
                        <div className="edit-form-grid">
                            <div className="edit-form-field">
                                <label>Hospital Name *</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Hospital Name"
                                    disabled={loading}
                                    required
                                />
                            </div>

                            <div className="edit-form-field">
                                <label>City *</label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="City"
                                    disabled={loading}
                                    required
                                />
                            </div>

                            <div className="edit-form-field">
                                <label>Address</label>
                                <input
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="e.g. 12 Park Street"
                                    disabled={loading}
                                />
                            </div>

                            <div className="edit-form-field">
                                <label>Phone</label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="e.g. +91 33 2200 1100"
                                    disabled={loading}
                                />
                            </div>

                            <div className="edit-form-field full-width">
                                <label>Departments (comma-separated)</label>
                                <input
                                    type="text"
                                    value={departments}
                                    onChange={(e) => setDepartments(e.target.value)}
                                    placeholder="Cardiologist, Neurologist, General Physician"
                                    disabled={loading}
                                />
                            </div>

                            <div className="edit-form-field full-width">
                                <label>Services Offered (comma-separated)</label>
                                <input
                                    type="text"
                                    value={servicesOffered}
                                    onChange={(e) => setServicesOffered(e.target.value)}
                                    placeholder="Emergency, ICU, Pharmacy, Diagnostics"
                                    disabled={loading}
                                />
                            </div>

                            <label className="edit-form-checkbox">
                                <input
                                    type="checkbox"
                                    checked={is24Hours}
                                    onChange={(e) => setIs24Hours(e.target.checked)}
                                    disabled={loading}
                                />
                                <span>Open 24 Hours Facility</span>
                            </label>
                        </div>
                    </div>

                    <footer className="edit-hospital-footer">
                        <button
                            type="button"
                            className="edit-btn-cancel"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="edit-btn-save"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
}
