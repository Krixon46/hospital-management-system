import React, { useState } from "react";
import "./LoginPage.css";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const roles = [
    {
        value: "DOCTOR",
        label: "Doctor",
        description: "Access patients and professional information",
    },
    {
        value: "PATIENT",
        label: "Patient",
        description: "Access your medical records and past treatment reports",
    },
    {
        value: "RECEPTIONIST",
        label: "Receptionist",
        description: "Front-desk booking and appointment scheduling",
    },
    {
        value: "INVENTORY_MANAGER",
        label: "Inventory Manager",
        description: "Manage medicines inventory and stock status",
    },
    {
        value: "ADMIN",
        label: "Admin",
        description: "Manage doctors, inventory managers, and hospital facilities",
    },
];

export default function LoginPage({ onLoginSuccess, onBackToHome }) {
    const [role, setRole] = useState("DOCTOR");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const selectedRole = roles.find((item) => item.value === role);

    function handleRoleChange(nextRole) {
        setRole(nextRole);
        setError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/auth/login`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: email.trim(),
                        password,
                        role,
                    }),
                }
            );

            let data = {};

            try {
                data = await response.json();
            } catch {
                data = {};
            }

            if (!response.ok) {
                setError(
                    data.message ||
                    "Login failed. Please check your email and password."
                );
                return;
            }

            /*
             * The backend may return data such as:
             *
             * {
             *   "message": "Login successful",
             *   "role": "DOCTOR",
             *   "user": {
             *     "id": 1,
             *     "name": "Dr. Rahul",
             *     "email": "doctor@hospital.com"
             *   }
             * }
             */

            // Role-mismatch guard
            const returnedRole = data.role || data.selectedRole;
            if (returnedRole && returnedRole.toUpperCase() !== role.toUpperCase()) {
                const readableRole = returnedRole.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
                setError(
                    `Your credentials are correct, but your account is registered as "${readableRole}". Please select the correct role and try again.`
                );
                return;
            }

            const loginData = {
                ...data,
                selectedRole: role,
                remember,
            };

            if (remember) {
                localStorage.setItem("hmsUser", JSON.stringify(loginData));
            } else {
                sessionStorage.setItem("hmsUser", JSON.stringify(loginData));
            }

            if (onLoginSuccess) {
                onLoginSuccess(loginData);
            }
        } catch (error) {
            setError(
                "Cannot connect to the backend. Make sure Spring Boot is running."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="hms-login">
            <aside className="hms-login__brand">
                <div className="hms-login__brand-top">
                    <div className="hms-login__mark" aria-hidden="true">
                        <svg viewBox="0 0 32 32" width="28" height="28">
                            <path
                                d="M16 4v24M4 16h24"
                                stroke="currentColor"
                                strokeWidth="4"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>

                    <span className="hms-login__org">
            The Care
          </span>
                </div>

                <div className="hms-login__brand-mid">
                    <h1 className="hms-login__headline">
                        Care runs on
                        <br />
                        what you see here.
                    </h1>

                    <p className="hms-login__sub">
                        Doctors, patients, and administrators connected through
                        one hospital management system.
                    </p>
                </div>

                <svg
                    className="hms-login__pulse"
                    viewBox="0 0 400 80"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        className="hms-login__pulse-line"
                        d="M0 40 H120 L145 40 L160 10 L180 70 L200 40 L215 40 H400"
                        fill="none"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>

                <p className="hms-login__foot">
                    Internal system · Authorized users only
                </p>
            </aside>

            <main className="hms-login__form-panel">
                <div className="hms-login__form-wrap">
                    {onBackToHome && (
                        <button
                            type="button"
                            className="hms-login__back-btn"
                            onClick={onBackToHome}
                        >
                            ← Back to Home
                        </button>
                    )}
                    <div className="hms-login__form-head">
                        <p className="hms-login__eyebrow">
                            HOSPITAL MANAGEMENT SYSTEM
                        </p>

                        <h2>Sign in</h2>

                        <p>
                            Select your role and enter your account details.
                        </p>
                    </div>

                    <div
                        className="hms-login__roles"
                        role="tablist"
                        aria-label="Select your role"
                    >
                        {roles.map((item) => (
                            <button
                                key={item.value}
                                type="button"
                                role="tab"
                                aria-selected={role === item.value}
                                className={`hms-login__role ${
                                    role === item.value ? "is-active" : ""
                                }`}
                                onClick={() => handleRoleChange(item.value)}
                            >
                                <span className="hms-login__role-label">
                                    {item.label}
                                </span>
                            </button>
                        ))}
                    </div>

                    <p className="hms-login__role-description">
                        {selectedRole.description}
                    </p>

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="hms-login__field">
                            <label htmlFor="email">Email address</label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="username"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="you@hospital.com"
                                disabled={loading}
                            />
                        </div>

                        <div className="hms-login__field">
                            <div className="hms-login__field-label-row">
                                <label htmlFor="password">Password</label>

                                <button
                                    type="button"
                                    className="hms-login__small-button"
                                    onClick={() => setShowPassword((current) => !current)}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>

                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Enter your password"
                                disabled={loading}
                            />
                        </div>

                        <label className="hms-login__remember">
                            <input
                                type="checkbox"
                                checked={remember}
                                onChange={(event) => setRemember(event.target.checked)}
                                disabled={loading}
                            />

                            <span>Keep me signed in on this device</span>
                        </label>

                        {error && (
                            <div className="hms-login__error" role="alert">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="hms-login__submit"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <p className="hms-login__bottom-text">
                        Access is restricted according to your assigned role.
                    </p>
                </div>
            </main>
        </div>
    );
}