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

    async getInventoryManagers() {
        return request("/api/admin/inventory-managers");
    },

    async getReceptionists() {
        return request("/api/admin/receptionists");
    },

    async addReceptionist(payload) {
        return request("/api/admin/receptionists", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async updateReceptionist(id, payload) {
        return request(`/api/admin/receptionists/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async addInventoryManager(payload) {
        return request("/api/admin/inventory-managers", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async updateInventoryManager(id, payload) {
        return request(`/api/admin/inventory-managers/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async addHospital(payload) {
        return request("/api/admin/hospitals", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async updateHospital(id, payload) {
        return request(`/api/admin/hospitals/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async uploadHospitalStamp(id, file) {
        return uploadFile(`/api/admin/hospitals/${id}/stamp`, file);
    },

    // ----- Inventory Manager -----
    async getMedicines() {
        return request("/api/inventory/medicines");
    },

    async addMedicine(payload) {
        return request("/api/inventory/medicines", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async updateMedicine(id, payload) {
        return request(`/api/inventory/medicines/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async getInventoryProfile() {
        return request("/api/inventory/profile");
    },

    async getInventoryHospitals() {
        return request("/api/inventory/hospitals");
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

    async getDoctorPatientTimeline(patientId) {
        return request(`/api/doctor/patients/${patientId}/timeline`);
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

    async updateDoctorHospital(hospitalId) {
        return request("/api/doctor/hospital", {
            method: "PUT",
            body: JSON.stringify({ hospitalId }),
        });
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

    // ----- Receptionist -----
    async getReceptionistAppointments() {
        return request("/api/receptionist/appointments");
    },

    async bookReceptionistAppointment(payload) {
        return request("/api/receptionist/appointments", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async updateReceptionistAppointmentStatus(id, status) {
        return request(`/api/receptionist/appointments/${id}/status`, {
            method: "PUT",
            body: JSON.stringify({ status }),
        });
    },

    async updateReceptionistAppointment(id, payload) {
        return request(`/api/receptionist/appointments/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async getReceptionistAmbulances() {
        return request("/api/receptionist/ambulances");
    },

    async getReceptionistPatients() {
        return request("/api/receptionist/patients");
    },

    async addReceptionistPatient(payload) {
        return request("/api/receptionist/patients", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async updateReceptionistPatient(id, payload) {
        return request(`/api/receptionist/patients/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async getPatientTimeline(patientId) {
        return request(`/api/receptionist/patients/${patientId}/timeline`);
    },

    async getReceptionistReport(reportId) {
        return request(`/api/receptionist/reports/${reportId}`);
    },

    async getReceptionistReportForAppointment(appointmentId) {
        return request(`/api/receptionist/appointments/${appointmentId}/report`);
    },

    async getReceptionistDoctors() {
        return request("/api/receptionist/doctors");
    },

    async getReceptionistHospitals() {
        return request("/api/receptionist/hospitals");
    },

    // ----- Ambulance -----
    async getAmbulances() {
        return request("/api/inventory/ambulances");
    },

    async addAmbulance(payload) {
        return request("/api/inventory/ambulances", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async updateAmbulance(id, payload) {
        return request(`/api/inventory/ambulances/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async getAmbulanceAvailableCount() {
        return request("/api/inventory/ambulances/available-count");
    },

    // ----- Doctor Schedule & Request System -----
    async submitDoctorScheduleRequest(payload) {
        return request("/api/doctor/schedule-request", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async getDoctorScheduleRequests() {
        return request("/api/doctor/schedule-requests");
    },

    async getAdminScheduleRequests() {
        return request("/api/admin/schedule-requests");
    },

    async approveAdminScheduleRequest(id, payload = {}) {
        return request(`/api/admin/schedule-requests/${id}/approve`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async rejectAdminScheduleRequest(id, payload = {}) {
        return request(`/api/admin/schedule-requests/${id}/reject`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    // ----- Follow-up Requests (Doctor to Receptionist) -----
    async submitFollowUpRequest(payload) {
        return request("/api/doctor/follow-up-requests", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async getDoctorFollowUpRequests() {
        return request("/api/doctor/follow-up-requests");
    },

    async getReceptionistFollowUpRequests() {
        return request("/api/receptionist/follow-up-requests");
    },

    async approveReceptionistFollowUp(id, payload) {
        return request(`/api/receptionist/follow-up-requests/${id}/approve`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async rejectReceptionistFollowUp(id, payload = {}) {
        return request(`/api/receptionist/follow-up-requests/${id}/reject`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    // ----- 15-Minute Slot System -----
    async getDoctorSlots(doctorId, date) {
        return request(`/api/public/doctors/${doctorId}/slots?date=${encodeURIComponent(date || "")}`);
    },

    async getReceptionistDoctorSlots(doctorId, date) {
        return request(`/api/receptionist/doctors/${doctorId}/slots?date=${encodeURIComponent(date || "")}`);
    },

    // ----- FIFO Queue System -----
    async patientCheckIn(appointmentId) {
        return request(`/api/patient/appointments/${appointmentId}/check-in`, {
            method: "POST",
        });
    },

    async getDoctorQueue(date = "") {
        return request(`/api/doctor/queue?date=${encodeURIComponent(date)}`);
    },

    async receptionistMoveToEndOfQueue(appointmentId) {
        return request(`/api/receptionist/appointments/${appointmentId}/move-to-end`, {
            method: "PUT",
        });
    },

    // ----- Billing System (Rs 500 fee, Dummy payment, Printable receipt) -----
    async createOrPayBill(appointmentId, payload) {
        return request(`/api/receptionist/appointments/${appointmentId}/bill`, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async getAppointmentBill(appointmentId) {
        return request(`/api/receptionist/appointments/${appointmentId}/bill`);
    },

    getReceiptUrl(billId) {
        return `${API_BASE_URL}/api/receptionist/bills/${billId}/receipt`;
    },
};