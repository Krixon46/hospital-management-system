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

async function uploadFile(path, file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch(`${API_BASE_URL}${path}`, {
        method: "POST",
        credentials: "include",
        body: formData,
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
            data.message || "Upload failed."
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

    async suggestDoctors(query) {
        return request(`/api/public/doctors/suggest?q=${encodeURIComponent(query || "")}`);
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

    async submitEmergency(payload) {
        return request("/api/public/emergency", {
            method: "POST",
            body: JSON.stringify(payload),
        });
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

    async getPatientAppointmentsForDoctor(patientId) {
        return request(`/api/doctor/patients/${patientId}/appointments`);
    },

    async createReport(payload) {
        return request("/api/doctor/reports", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async getReportForAppointment(appointmentId) {
        const response = await fetch(
            `${API_BASE_URL}/api/doctor/appointments/${appointmentId}/report`,
            { credentials: "include" }
        );
        if (response.status === 204) return null;
        let data = {};
        try { data = await response.json(); } catch { data = null; }
        if (!response.ok) throw new ApiError(response.status, "Failed to load report");
        return data;
    },

    async updateAppointmentStatus(appointmentId, status) {
        return request(`/api/doctor/appointments/${appointmentId}/status`, {
            method: "PUT",
            body: JSON.stringify({ status }),
        });
    },

    async uploadDoctorProfilePic(file) {
        return uploadFile("/api/doctor/profile-pic", file);
    },

    async uploadDoctorSignature(file) {
        return uploadFile("/api/doctor/signature", file);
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

    async getMyReports() {
        return request("/api/patient/reports");
    },

    async uploadPatientProfilePic(file) {
        return uploadFile("/api/patient/profile-pic", file);
    },
};