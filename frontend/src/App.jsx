import React, { useState } from "react";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientDashboard from "./pages/PatientDashboard";
import ReceptionistDashboard from "./pages/ReceptionistDashboard";
import InventoryManagerDashboard from "./pages/InventoryManagerDashboard";
import { api } from "./services/api";
import "./App.css";
import "./dashboard.css";
import "./dashboard-v2.css";

const STORAGE_KEY = "hmsUser";

function loadStoredUser() {
    try {
        const local = localStorage.getItem(STORAGE_KEY);
        if (local) return JSON.parse(local);
        const session = sessionStorage.getItem(STORAGE_KEY);
        return session ? JSON.parse(session) : null;
    } catch {
        return null;
    }
}

function App() {
    const [user, setUser] = useState(loadStoredUser);
    const [showHome, setShowHome] = useState(() => !loadStoredUser());

    function handleLoginSuccess(loginData) {
        setUser(loginData);
        setShowHome(false);
    }

    function handleLogout() {
        api.logout();
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
        setUser(null);
        setShowHome(true);
    }

    if (!user && showHome) return <HomePage onSignIn={() => setShowHome(false)} />;
    if (!user) return <LoginPage onLoginSuccess={handleLoginSuccess} onBackToHome={() => setShowHome(true)} />;

    const role = String(user.role || user.selectedRole || "").toUpperCase();
    if (role === "ADMIN") return <AdminDashboard user={user} onLogout={handleLogout} />;
    if (role === "DOCTOR") return <DoctorDashboard user={user} onLogout={handleLogout} />;
    if (role === "PATIENT") return <PatientDashboard user={user} onLogout={handleLogout} />;
    if (role === "RECEPTIONIST") return <ReceptionistDashboard user={user} onLogout={handleLogout} />;
    if (role === "INVENTORY_MANAGER") return <InventoryManagerDashboard user={user} onLogout={handleLogout} />;
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
}

export default App;