# Implementation Plan v2 — Hospital Management System Major Update

> **Branch:** `test-integrate`
> **Date:** 2026-09-29
> **Status:** 🟡 Awaiting Approval

---

## Overview of Changes

| # | Feature | Backend Changes | Frontend Changes | Priority |
|---|---------|----------------|-----------------|----------|
| 1 | Auth → Home redirect | None | `LoginPage.jsx`, `App.jsx` | 🟢 Quick |
| 2 | Doctor search autocomplete | New endpoint `/api/public/doctors/suggest` | `HomePage.jsx`, `HomePage.css`, `api.js` | 🟡 Medium |
| 3 | Patient Dashboard redesign | New `Report` entity + endpoints, profile pic upload endpoint | `PatientDashboard.jsx` (full rewrite), new CSS | 🔴 Major |
| 4 | Doctor Dashboard redesign | Signature upload, report generation endpoint, past appointment drill-down | `DoctorDashboard.jsx` (full rewrite), new CSS | 🔴 Major |
| 5 | Admin Dashboard redesign | None | `AdminDashboard.jsx` (full rewrite), new CSS | 🟡 Medium |
| 6 | Emergency ambulance dispatch | New `EmergencyRequest` entity + endpoint | `HomePage.jsx` emergency modal rewrite | 🟡 Medium |

---

## Phase 1: Backend Changes

### 1.1 New Entity — `Report.java`
**Why:** Doctors need to generate treatment reports per appointment. Patients need to view past reports.

```
Report {
    id (Long, PK, auto-generated)
    appointment (ManyToOne → Appointment)
    symptoms (String, 1000 chars)
    medicinePrescribed (String, 1000 chars)
    medicineDose (String, 500 chars)
    doctorSignatureUrl (String — path to uploaded signature image)
    createdAt (LocalDateTime, auto-set)
}
```

### 1.2 New Entity — `EmergencyRequest.java`
**Why:** Emergency section needs to save dispatch requests with location, name, phone.

```
EmergencyRequest {
    id (Long, PK)
    name (String)
    phone (String)
    latitude (Double)
    longitude (Double)
    address (String — reverse-geocoded or user-entered)
    status (String — "DISPATCHED")
    createdAt (LocalDateTime)
}
```

### 1.3 Modify Entity — `User.java`
**Why:** Both doctors and patients need profile picture upload.

- Add field: `profilePicUrl` (String, nullable)

### 1.4 Modify Entity — `Doctor.java`
**Why:** Doctor needs a signature file for reports.

- Add field: `signatureUrl` (String, nullable)

### 1.5 Modify Entity — `Appointment.java`
**Why:** Each appointment needs a unique booking ID for display purposes.

- Add field: `bookingId` (String, unique, auto-generated — format: `BK-YYYYMMDD-XXXX`)

### 1.6 New Repository — `ReportRepository.java`
- `findByAppointment_Id(Long appointmentId)`
- `findByAppointment_Patient_IdOrderByCreatedAtDesc(Long patientId)`
- `findByAppointment_Doctor_IdOrderByCreatedAtDesc(Long doctorId)`

### 1.7 New Repository — `EmergencyRequestRepository.java`
- Standard JpaRepository

### 1.8 New Service — `ReportService.java`
- `createReport(Long appointmentId, ReportRequest dto, String doctorEmail)` — validates that the doctor owns this appointment
- `getReportsForPatient(String patientEmail)` — returns all reports for the logged-in patient
- `getReportsForAppointment(Long appointmentId)` — returns report(s) linked to an appointment

### 1.9 New Service — `EmergencyService.java`
- `dispatchAmbulance(EmergencyRequestDTO dto)` — saves request, returns confirmation message

### 1.10 New Service — `FileUploadService.java`
**Why:** Profile pictures and signatures are uploaded as multipart files. They need to be saved to disk and their paths returned.

- `uploadProfilePic(MultipartFile file, Long userId)` — saves to `uploads/profiles/`, returns URL
- `uploadSignature(MultipartFile file, Long doctorId)` — saves to `uploads/signatures/`, returns URL

### 1.11 Modify Controller — `DoctorController.java`
- `POST /api/doctor/reports` — create a report for an appointment
- `GET /api/doctor/appointments/{appointmentId}/reports` — get reports for a specific appointment
- `GET /api/doctor/patients/{patientId}/appointments` — get all appointments for a specific patient (for drill-down)
- `POST /api/doctor/profile-pic` — upload profile picture (multipart)
- `POST /api/doctor/signature` — upload signature (multipart)
- `PUT /api/doctor/appointments/{id}/status` — mark appointment COMPLETED/CANCELLED

### 1.12 Modify Controller — `PatientController.java`
- `GET /api/patient/reports` — get all past reports for the logged-in patient
- `POST /api/patient/profile-pic` — upload profile picture (multipart)

### 1.13 New Controller — `EmergencyController.java` (or add to PublicController)
- `POST /api/public/emergency` — submit emergency request (no auth required)

### 1.14 New DTOs
- `ReportRequest.java` (appointmentId, symptoms, medicinePrescribed, medicineDose)
- `ReportResponse.java` (id, bookingId, appointmentDate, patientName, doctorName, symptoms, medicinePrescribed, medicineDose, doctorSignatureUrl, createdAt)
- `EmergencyRequestDTO.java` (name, phone, latitude, longitude, address)
- `EmergencyResponseDTO.java` (message, estimatedArrival, requestId)

### 1.15 Modify `SecurityConfig.java`
- Add `/api/public/emergency` to `permitAll()`
- Add `/uploads/**` to `permitAll()` for serving static uploaded files

### 1.16 Add `WebMvcConfig.java` (new)
**Why:** Need to serve uploaded files (profile pics, signatures) as static resources.

- Map `/uploads/**` → `file:./uploads/`

### 1.17 Modify `AppointmentService.java`
- Auto-generate `bookingId` on creation using format `BK-YYYYMMDD-XXXX` (4-digit random)
- Include `bookingId` in `AppointmentResponse`

### 1.18 Modify `AppointmentResponse.java`
- Add `bookingId` field

### 1.19 New endpoint — `/api/public/doctors/suggest`
**Why:** Autocomplete needs a lightweight endpoint that returns just names, not full profiles.

- `GET /api/public/doctors/suggest?q=R` → returns `[{id, name}]` matching doctor names
- Strips "Dr. " prefix from query if present, searches on raw name

---

## Phase 2: Frontend Changes

### 2.1 Auth → Home Redirect (`LoginPage.jsx`)
**What:** Add a "← Back to Home" button in the login page.
**How:** Pass `onBackToHome` prop from `App.jsx`. Render a back arrow button at the top of the form panel.

### 2.2 Doctor Search Autocomplete (`HomePage.jsx`)
**What:** As user types in the doctor search, show dropdown suggestions.
**How:**
- Debounce input (300ms) with `useEffect`
- Call `/api/public/doctors/suggest?q=` on each keystroke
- Strip "Dr. " prefix before sending query
- Show dropdown below search input with matching names
- On click/Enter on a suggestion → populate input and trigger full search
- On Enter in the input → trigger full search as before

### 2.3 Patient Dashboard (Full Redesign)
**Layout:** Sidebar + content area (not tabs)

```
┌─────────────────────────────────────────────────┐
│ ┌───────────┐  ┌──────────────────────────────┐ │
│ │ SIDEBAR   │  │  CONTENT AREA                │ │
│ │           │  │                              │ │
│ │ [Avatar]  │  │  (changes based on sidebar)  │ │
│ │ Name      │  │                              │ │
│ │           │  │                              │ │
│ │ • Profile │  │                              │ │
│ │ • Appts   │  │                              │ │
│ │ • Reports │  │                              │ │
│ │ • Book    │  │                              │ │
│ │           │  │                              │ │
│ │ [Logout]  │  │                              │ │
│ └───────────┘  └──────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

**Sections:**
- **Profile:** Name, email, medical info, profile picture upload with preview
- **Appointments:** Upcoming appointments with booking ID, doctor, date, status (with status badges)
- **Reports:** Past reports in card format — each showing booking ID, date, doctor name, symptoms, medicine, dose, doctor signature image
- **Book Appointment:** Existing form (enhanced styling)

### 2.4 Doctor Dashboard (Full Redesign)
**Layout:** Same sidebar pattern as patient

**Sections:**
- **Profile:** Name, email, department, degree, experience, profile picture upload, signature upload
- **Appointments:** Table of all appointments (past + present) with status badges, booking ID. Each row is clickable → expands to show report form / existing reports
  - If status is COMPLETED and no report → show "Generate Report" button
  - If report exists → show report details
  - Clicking a patient name → shows all past appointments with that patient
- **Report Generation:** Modal/inline form under an appointment row:
  - Symptoms, Medicine Prescribed, Medicine Dose
  - Submit → creates report, marks appointment COMPLETED
- **Patient History:** When clicking a patient row with multiple appointments → expandable section showing all bookings + reports for that patient

### 2.5 Admin Dashboard (Design Upgrade)
**Changes:**
- Modern card-based layout with gradient stat cards
- Better typography, icons, and spacing
- Sidebar navigation instead of tab bar
- Animated stat counters
- Table improvements with hover effects and zebra striping

### 2.6 Emergency Section (Homepage)
**What:** Replace the current emergency modal with a form-based ambulance dispatch.
**Flow:**
1. User clicks Emergency button
2. Modal opens with form:
   - **Location:** Auto-detect via `navigator.geolocation.getCurrentPosition()` with permission prompt. Show detected location on a text field (reverse geocode via free API, or just show coordinates). Allow manual entry.
   - **Name:** Text input
   - **Phone:** Text input
3. Submit → `POST /api/public/emergency`
4. Show confirmation: "🚑 Ambulance dispatched! Estimated arrival: 8-12 minutes. Stay on the line."

---

## Phase 3: Styling & Design System

### 3.1 New CSS File — `dashboard-v2.css`
**Why:** Current `dashboard.css` is too basic. New premium design with:
- CSS variables for theming (dark sidebar, light content)
- Glassmorphism cards
- Smooth transitions and micro-animations
- Sidebar with avatar section
- Status badges (green=scheduled, blue=completed, red=cancelled)
- File upload dropzone styling
- Responsive breakpoints

### 3.2 Color Palette
```
--primary: #2563eb (blue)
--primary-dark: #1e40af
--sidebar-bg: #0f172a (dark navy)
--sidebar-text: #cbd5e1
--sidebar-active: #3b82f6
--content-bg: #f8fafc
--card-bg: #ffffff
--success: #10b981
--warning: #f59e0b
--danger: #ef4444
--text-primary: #1e293b
--text-secondary: #64748b
```

---

## Phase 4: Implementation Order

### Batch 1 — Quick Wins (est. 30 min)
- [ ] 1. Add "Back to Home" button on LoginPage
- [ ] 2. Update `App.jsx` to pass `onBackToHome` prop

### Batch 2 — Backend Core (est. 2 hours)
- [ ] 3. Add `profilePicUrl` to `User.java`
- [ ] 4. Add `signatureUrl` to `Doctor.java`
- [ ] 5. Add `bookingId` to `Appointment.java`
- [ ] 6. Create `Report.java` entity
- [ ] 7. Create `EmergencyRequest.java` entity
- [ ] 8. Create `ReportRepository.java`
- [ ] 9. Create `EmergencyRequestRepository.java`
- [ ] 10. Create `FileUploadService.java`
- [ ] 11. Create `ReportService.java`
- [ ] 12. Create `EmergencyService.java`
- [ ] 13. Modify `AppointmentService.java` (bookingId generation)
- [ ] 14. Modify `AppointmentResponse.java` (add bookingId)
- [ ] 15. Create new DTOs (Report, Emergency)
- [ ] 16. Add suggest endpoint to `PublicController.java`
- [ ] 17. Modify `DoctorController.java` (new endpoints)
- [ ] 18. Modify `PatientController.java` (new endpoints)
- [ ] 19. Add emergency endpoint to `PublicController.java`
- [ ] 20. Create `WebMvcConfig.java`
- [ ] 21. Update `SecurityConfig.java`

### Batch 3 — Frontend Design System (est. 1 hour)
- [ ] 22. Create `dashboard-v2.css` with new design system

### Batch 4 — Frontend Features (est. 3 hours)
- [ ] 23. Update `api.js` with all new endpoints
- [ ] 24. Add autocomplete to `HomePage.jsx` doctor search
- [ ] 25. Rewrite `PatientDashboard.jsx` with sidebar layout
- [ ] 26. Rewrite `DoctorDashboard.jsx` with sidebar layout + report generation
- [ ] 27. Rewrite `AdminDashboard.jsx` with premium design
- [ ] 28. Rewrite emergency modal in `HomePage.jsx`

### Batch 5 — Auth Fix (est. 10 min)
- [ ] 29. Add back-to-home button in `LoginPage.jsx`

### Batch 6 — Build & Test (est. 30 min)
- [ ] 30. `npm run build` — verify no errors
- [ ] 31. Backend compile check
- [ ] 32. Create documentation MD file

---

## OOP Concepts Used (for Documentation)

| Concept | Where Used | Why |
|---------|-----------|-----|
| **Encapsulation** | Entity classes (private fields, public getters/setters) | Controls access to data, prevents invalid state |
| **Inheritance** | `JpaRepository<Entity, Long>` extends | Inherits CRUD operations from Spring Data |
| **Polymorphism** | `AppointmentType` / `AppointmentStatus` enums | Same method handles different types uniformly |
| **Abstraction** | Service layer (DoctorService, ReportService) | Hides DB complexity from controllers |
| **Composition** | Report has-a Appointment, Appointment has-a Doctor | Models real-world relationships |
| **Interface Segregation** | Separate Repository interfaces per entity | Each repo only defines methods it needs |
| **Single Responsibility** | FileUploadService handles only file I/O | Each class has one clear job |
| **DTO Pattern** | Request/Response objects | Decouples API shape from DB schema |
| **MVC Pattern** | Controller → Service → Repository | Separates concerns into layers |
| **Observer Pattern** | React useState/useEffect hooks | UI reacts to state changes automatically |

---

## Files to Create (New)

| File | Type | Purpose |
|------|------|---------|
| `Report.java` | Entity | Treatment report data model |
| `EmergencyRequest.java` | Entity | Emergency dispatch data model |
| `ReportRepository.java` | Repository | Report CRUD queries |
| `EmergencyRequestRepository.java` | Repository | Emergency request CRUD |
| `ReportService.java` | Service | Report business logic |
| `EmergencyService.java` | Service | Emergency dispatch logic |
| `FileUploadService.java` | Service | File upload handling |
| `ReportRequest.java` | DTO | Report creation request |
| `ReportResponse.java` | DTO | Report API response |
| `EmergencyRequestDTO.java` | DTO | Emergency form data |
| `EmergencyResponseDTO.java` | DTO | Emergency confirmation |
| `DoctorSuggestResponse.java` | DTO | Autocomplete suggestion |
| `WebMvcConfig.java` | Config | Static file serving |
| `dashboard-v2.css` | CSS | Premium dashboard design system |

## Files to Modify

| File | Changes |
|------|---------|
| `User.java` | Add `profilePicUrl` |
| `Doctor.java` | Add `signatureUrl` |
| `Appointment.java` | Add `bookingId` |
| `AppointmentResponse.java` | Add `bookingId` |
| `AppointmentService.java` | Generate `bookingId` |
| `DoctorController.java` | Add 6 new endpoints |
| `PatientController.java` | Add 2 new endpoints |
| `PublicController.java` | Add suggest + emergency endpoints |
| `SecurityConfig.java` | Permit uploads + emergency |
| `App.jsx` | Pass `onBackToHome` prop |
| `LoginPage.jsx` | Add back button |
| `HomePage.jsx` | Autocomplete + emergency form |
| `HomePage.css` | Autocomplete dropdown styles |
| `PatientDashboard.jsx` | Full rewrite |
| `DoctorDashboard.jsx` | Full rewrite |
| `AdminDashboard.jsx` | Full rewrite |
| `api.js` | Add ~10 new API methods |
| `dashboard.css` → `dashboard-v2.css` | Replace with premium design |
