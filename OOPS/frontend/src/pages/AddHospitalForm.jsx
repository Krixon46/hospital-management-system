import React, { useState } from "react";
import { api } from "../services/api";

export default function AddHospitalForm({ onSuccess }) {
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [phone, setPhone] = useState("");
    const [departments, setDepartments] = useState("");
    const [servicesOffered, setServicesOffered] = useState("");
    const [is24Hours, setIs24Hours] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function validate() {
        if (!name.trim()) return "Hospital name is required.";
        if (!city.trim()) return "City is required.";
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
            await api.addHospital({
                name: name.trim(),
                address: address.trim(),
                city: city.trim(),
                phone: phone.trim(),
                departments: departments.trim(),
                servicesOffered: servicesOffered.trim(),
                is24Hours,
            });

            setSuccess("Hospital added successfully.");
            setName("");
            setAddress("");
            setCity("");
            setPhone("");
            setDepartments("");
            setServicesOffered("");
            setIs24Hours(false);

            if (onSuccess) {
                setTimeout(onSuccess, 1200);
            }
        } catch (e) {
            setError(e.message || "Could not add the hospital.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="hms-card">
            <h2>Add Hospital</h2>

            {error && <p className="hms-error" role="alert">{error}</p>}
            {success && <p className="hms-success" role="status">{success}</p>}

            <form className="hms-form" onSubmit={handleSubmit} noValidate>
                <label className="hms-form__field">
                    <span>Hospital name</span>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Total Care Central Hospital"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Address</span>
                    <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. 12 Park Street"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>City</span>
                    <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Kolkata"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Phone</span>
                    <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91 33 2200 1100"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Departments (comma-separated)</span>
                    <input
                        type="text"
                        value={departments}
                        onChange={(e) => setDepartments(e.target.value)}
                        placeholder="e.g. Cardiologist, Neurologist, General Physician"
                        disabled={loading}
                    />
                </label>

                <label className="hms-form__field">
                    <span>Services offered (comma-separated)</span>
                    <input
                        type="text"
                        value={servicesOffered}
                        onChange={(e) => setServicesOffered(e.target.value)}
                        placeholder="e.g. Emergency, ICU, Pharmacy, Lab Tests"
                        disabled={loading}
                    />
                </label>

                <label className="hms-login__remember" style={{ marginBottom: 0 }}>
                    <input
                        type="checkbox"
                        checked={is24Hours}
                        onChange={(e) => setIs24Hours(e.target.checked)}
                        disabled={loading}
                    />
                    <span>Open 24 hours</span>
                </label>

                <button
                    type="submit"
                    className="hms-submit"
                    disabled={loading}
                >
                    {loading ? "Saving..." : "Add Hospital"}
                </button>
            </form>
        </section>
    );
}
