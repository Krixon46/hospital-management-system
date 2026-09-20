const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

async function request(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
    });

    let data = {};
    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        throw new ApiError(
            response.status,
            data.message || "Request failed. Please try again."
        );
    }

    return data;
}

export const api = {
    // ----- Authentication -----
    async login({ email, password }) {
        return request("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
    },

    async logout() {
        try {
            await request("/api/auth/logout", { method: "POST" });
        } catch {
            // ignore logout errors — local session is cleared anyway
        }
    },

    // ----- Public (no auth required) -----
    async searchDoctors(query) {
        return request(`/api/public/doctors?q=${encodeURIComponent(query || "")}`);
    },

    async searchHospitals(query) {
        return request(`/api/public/hospitals?q=${encodeURIComponent(query || "")}`);
    },

    async getServices() {
        return request("/api/public/services");
    },

    async getServiceDoctors(slug) {
        return request(`/api/public/services/${encodeURIComponent(slug)}/doctors`);
    },

    // ----- Admin -----
    async getStats() {
        return request("/api/admin/stats");
    },

    async getDoctors() {
        return request("/api/admin/doctors");
    },

    async addDoctor(payload) {
        return request("/api/admin/doctors", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async getPatients() {
        return request("/api/admin/patients");
    },

    async addPatient(payload) {
        return request("/api/admin/patients", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async getHospitals() {
        return request("/api/admin/hospitals");
    },

    async addHospital(payload) {
        return request("/api/admin/hospitals", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    // ----- Doctor -----
    async getDoctorMe() {
        return request("/api/doctor/me");
    },

    async getDoctorPatients() {
        return request("/api/doctor/patients");
    },

    async getDoctorAppointments() {
        return request("/api/doctor/appointments");
    },

    // ----- Patient -----
    async getPatientMe() {
        return request("/api/patient/me");
    },

    async getMyAppointments() {
        return request("/api/patient/appointments");
    },

    async bookAppointment(payload) {
        return request("/api/patient/appointments", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },
};