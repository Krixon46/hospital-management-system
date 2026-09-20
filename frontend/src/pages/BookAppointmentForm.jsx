import React, { useEffect, useState } from "react";
import { api } from "../services/api";

const TYPES = [
    { value: "GENERAL", label: "General Consultation" },
    { value: "CHECKUP", label: "Health Checkup" },
    { value: "PREVENTIVE", label: "Preventive Care" },
    { value: "WOMENS_HEALTH", label: "Women's Health" },
    { value: "CHILDRENS_CARE", label: "Children's Care" },
];

export default function BookAppointmentForm({ onSuccess }) {
    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState("");
    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");
    const [type, setType] = useState("GENERAL");
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadingDoctors, setLoadingDoctors] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        async function loadDoctors() {
            try {
                const data = await api.searchDoctors("");
                setDoctors(Array.isArray(data) ? data : []);
            } catch {
                setDoctors([]);
            } finally {
                setLoadingDoctors(false);
            }
        }
        loadDoctors();
    }, []);

    function validate() {
        if (!doctorId) return "Please select a doctor.";
        if (!appointmentDate) return "Please select a date.";
        return "";
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSuccess("");

        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);
        try {
            await api.bookAppointment({
                doctorId: Number(doctorId),
                appointmentDate,
                appointmentTime: appointmentTime || null,
                type,
                notes: notes.trim() || null,
            });

            setSuccess("Appointment booked successfully!");
            setDoctorId("");
            setAppointmentDate("");
            setAppointmentTime("");
            setType("GENERAL");
            setNotes("");

            if (onSuccess) {
                setTimeout(onSuccess, 1200);
            }
        } catch (e) {
            setError(e.message || "Could not book the appointment.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="hms-card">
            <h2>Book Appointment</h2>

            {error && <p className="hms-error" role="alert">{error}</p>}
            {success && <p className="hms-success" role="status">{success}</p>}

            <form className="hms-form" onSubmit={handleSubmit} noValidate>
                <label className="hms-form__field">
                    <span>Doctor</span>
                    {loadingDoctors ? (
                        <p className="hms-muted">Loading doctors...</p>
                    ) : (
                        <select
                            value={doctorId}
                            onChange={(e) => setDoctorId(e.target.value)}
                            disabled={loading}
                        >
                            <option value="">Select a doctor</option>
                            {doctors.map((doc) => (
                                <option key={doc.id} value={doc.id}>
                                    {doc.name} — {doc.department}
                                </option>
                            ))}
                        </select>
                    )}
                </label>

                <label className="hms-form__field">
                    <span>Appointment date</span>
                    <input
                        type="date"
                        value={appointmentDate}
                        onChange={(e) => setAppointmentDate(e.target.value)}
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Preferred time (optional)</span>
                    <input
                        type="time"
                        value={appointmentTime}
                        onChange={(e) => setAppointmentTime(e.target.value)}
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Appointment type</span>
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        disabled={loading}
                    >
                        {TYPES.map((t) => (
                            <option key={t.value} value={t.value}>
                                {t.label}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="hms-form__field">
                    <span>Notes (optional)</span>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Any additional information for the doctor"
                        rows="3"
                        disabled={loading}
                    />
                </label>

                <button
                    type="submit"
                    className="hms-submit"
                    disabled={loading}
                >
                    {loading ? "Booking..." : "Book Appointment"}
                </button>
            </form>
        </section>
    );
}
