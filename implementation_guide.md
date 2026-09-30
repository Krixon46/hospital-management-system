# Hospital Management System — Implementation Guide

> **Branch:** `test-integrate`  
> **Date:** 2026-09-30  
> **Build Status:** ✅ Backend compiled | ✅ Frontend built (34 modules, 0 errors)

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Features Implemented](#2-features-implemented)
3. [Backend Design](#3-backend-design)
4. [Frontend Design](#4-frontend-design)
5. [OOP Concepts Used](#5-oop-concepts-used)
6. [API Endpoint Reference](#6-api-endpoint-reference)
7. [Data Flow Diagrams](#7-data-flow-diagrams)
8. [Bug Fixes & Decisions](#8-bug-fixes--decisions)
9. [File Change Summary](#9-file-change-summary)

---

## 1. Architecture Overview

```mermaid
graph TB
    subgraph Frontend ["Frontend (React + Vite)"]
        HP["HomePage.jsx"]
        LP["LoginPage.jsx"]
        PD["PatientDashboard.jsx"]
        DD["DoctorDashboard.jsx"]
        AD["AdminDashboard.jsx"]
        API["api.js (HTTP Client)"]
    end

    subgraph Backend ["Backend (Spring Boot + JPA)"]
        PC["PublicController"]
        AC["AdminController"]
        DC["DoctorController"]
        PAC["PatientController"]
        
        subgraph Services
            DS["DoctorService"]
            PS["PatientService"]
            AS["AppointmentService"]
            RS["ReportService"]
            ES["EmergencyService"]
            FS["FileUploadService"]
        end

        subgraph Entities
            U["User"]
            D["Doctor"]
            P["Patient"]
            A["Appointment"]
            R["Report"]
            ER["EmergencyRequest"]
        end
    end

    subgraph DB ["PostgreSQL 18"]
        T1["users"]
        T2["doctors"]
        T3["patients"]
        T4["appointments"]
        T5["reports"]
        T6["emergency_requests"]
    end

    HP --> API
    LP --> API
    PD --> API
    DD --> API
    AD --> API
    API -->|HTTP| PC
    API -->|HTTP| AC
    API -->|HTTP| DC
    API -->|HTTP| PAC
    PC --> DS
    PC --> ES
    DC --> RS
    DC --> FS
    PAC --> RS
    PAC --> FS
    AS --> A
    RS --> R
    ES --> ER
    Entities --> DB
```

---

## 2. Features Implemented

### Feature 1: Auth → Home Redirect
**Problem:** No way to go back to homepage from the login screen.  
**Solution:** Added `← Back to Home` button at the top of LoginPage.

```mermaid
flowchart LR
    A["User on LoginPage"] -->|Clicks 'Back to Home'| B["onBackToHome()"]
    B --> C["App.jsx sets showHome=true"]
    C --> D["HomePage renders"]
```

**Files changed:** `App.jsx`, `LoginPage.jsx`, `LoginPage.css`

---

### Feature 2: Doctor Search Autocomplete
**Problem:** No suggestions while typing doctor names. Typing "Dr. R" should suggest doctors starting with R.  
**Solution:** Debounced autocomplete with "Dr." prefix stripping.

```mermaid
flowchart TD
    A["User types 'Dr. R'"] --> B["300ms debounce"]
    B --> C["Strip 'Dr.' prefix → 'R'"]
    C --> D["GET /api/public/doctors/suggest?q=R"]
    D --> E["Backend searches name LIKE '%R%'"]
    E --> F["Return [{id, name}] max 8"]
    F --> G["Show dropdown below input"]
    G -->|Click suggestion| H["Populate input + trigger full search"]
    G -->|Press Enter| I["Trigger full search with current input"]
```

**Backend logic (DoctorService.suggestDoctors):**
1. Trim the query
2. If starts with "dr." or "dr " → strip prefix
3. Search `findByUser_NameContainingIgnoreCaseOrDepartmentContainingIgnoreCase`
4. Return lightweight `DoctorSuggestResponse(id, name)`

**Files changed:** `DoctorService.java`, `PublicController.java`, `HomePage.jsx`, `HomePage.css`, `api.js`

---

### Feature 3: Patient Dashboard Redesign
**Problem:** Tab-based layout was too basic, missing reports and profile picture.  
**Solution:** Sidebar layout with 4 sections.

```mermaid
flowchart TD
    subgraph Sidebar
        S1["👤 Profile"]
        S2["📅 Appointments"]
        S3["📋 Reports"]
        S4["➕ Book Appointment"]
    end
    
    S1 --> P1["Name, email, medical info\nProfile picture upload"]
    S2 --> P2["Table: Booking ID, Doctor,\nDepartment, Date, Time, Status"]
    S3 --> P3["Report cards: Booking ID, Date,\nDoctor, Symptoms, Medicine,\nDose, Doctor Signature"]
    S4 --> P4["BookAppointmentForm component"]
```

**New backend endpoints used:**
- `GET /api/patient/reports` → past treatment reports
- `POST /api/patient/profile-pic` → upload profile picture

**Files changed:** `PatientDashboard.jsx`, `PatientController.java`, `PatientResponse.java`, `PatientService.java`

---

### Feature 4: Doctor Dashboard Redesign
**Problem:** No way to generate reports, upload signature, or drill into patient history.  
**Solution:** Sidebar layout with expandable appointment rows.

```mermaid
flowchart TD
    A["Doctor clicks appointment row"] --> B{"Report exists?"}
    B -->|Yes| C["Show report details inline"]
    B -->|No| D{"Appointment status?"}
    D -->|SCHEDULED| E["Show report generation form:\nSymptoms, Medicine, Dose"]
    D -->|COMPLETED| F["Show 'No report generated'"]
    E -->|Submit| G["POST /api/doctor/reports"]
    G --> H["Report saved, appointment\nmarked COMPLETED"]
```

**Report generation flow:**
1. Doctor expands an appointment row
2. If no report exists → shows form (symptoms, medicine prescribed, dose)
3. On submit → `ReportService.createReport()`:
   - Validates doctor owns the appointment
   - Creates Report entity with doctor's signature URL
   - Auto-marks appointment as COMPLETED
   - Returns `ReportResponse`

**Signature upload flow:**
1. Doctor uploads signature image via profile section
2. `FileUploadService.uploadSignature()` → saves to `uploads/signatures/`
3. Signature URL stored in `Doctor.signatureUrl`
4. Auto-attached to all future reports

**Files changed:** `DoctorDashboard.jsx`, `DoctorController.java`, `DoctorResponse.java`, `DoctorService.java`

---

### Feature 5: Admin Dashboard Redesign
**Problem:** Design was "too basic" with plain tabs.  
**Solution:** Dark sidebar + gradient stat cards + quick action grid.

**Layout:**
- **Overview:** 4 stat cards (Doctors, Patients, Hospitals, Appointments) + Quick Actions
- **Doctors/Patients:** Table views with "Add" buttons
- **Hospitals:** Table with 24h badge indicators
- **Add Forms:** Existing form components with new styling

**Files changed:** `AdminDashboard.jsx`

---

### Feature 6: Emergency Ambulance Dispatch
**Problem:** Emergency section was just display, not functional.  
**Solution:** GPS-enabled ambulance dispatch form.

```mermaid
flowchart TD
    A["User clicks Emergency button\n(glowing red icon)"] --> B["Modal opens"]
    B --> C["Detect Location button"]
    C --> D["navigator.geolocation\n.getCurrentPosition()"]
    D -->|Success| E["Show coordinates\nin address field"]
    D -->|Denied| F["Manual address entry"]
    E --> G["Fill name + phone"]
    F --> G
    G --> H["POST /api/public/emergency"]
    H --> I["EmergencyService\n.dispatchAmbulance()"]
    I --> J["Save to DB"]
    J --> K["Return confirmation:\n'Ambulance dispatched!\nETA: 8-12 minutes\nRequest ID: #123'"]
    K --> L["Show success state\nwith ambulance emoji"]
```

**Files changed:** `HomePage.jsx`, `HomePage.css`, `PublicController.java`, `EmergencyService.java`, `EmergencyRequest.java`, `EmergencyRequestRepository.java`

---

## 3. Backend Design

### New Entities

| Entity | Table | Key Fields | Relationships |
|--------|-------|-----------|---------------|
| `Report` | `report` | symptoms, medicinePrescribed, medicineDose, doctorSignatureUrl, createdAt | ManyToOne → Appointment |
| `EmergencyRequest` | `emergency_request` | name, phone, latitude, longitude, address, status, createdAt | None (standalone) |

### Modified Entities

| Entity | Added Fields | Purpose |
|--------|-------------|---------|
| `User` | `profilePicUrl` | Profile picture path for patients and doctors |
| `Doctor` | `signatureUrl` | Digital signature image for reports |
| `Appointment` | `bookingId` | Human-readable reference (BK-YYYYMMDD-XXXX) |

### Booking ID Generation

```java
private String generateBookingId() {
    String datePart = LocalDate.now()
        .format(DateTimeFormatter.ofPattern("yyyyMMdd"));
    String randomPart = String.format("%04d", random.nextInt(10000));
    return "BK-" + datePart + "-" + randomPart;
}
```

Format: `BK-20260930-4821` — Date-based with 4-digit random suffix.

### File Upload System

```mermaid
flowchart LR
    A["MultipartFile"] --> B["FileUploadService"]
    B --> C["UUID filename"]
    C --> D["Save to uploads/profiles/ or uploads/signatures/"]
    D --> E["Return URL: /uploads/profiles/uuid.jpg"]
    E --> F["WebMvcConfig serves as static resource"]
```

---

## 4. Frontend Design

### Design System (dashboard-v2.css)

| Token | Value | Usage |
|-------|-------|-------|
| `--db-sidebar-bg` | `#0f172a` | Dark navy sidebar |
| `--db-primary` | `#2563eb` | Blue accent, buttons |
| `--db-success` | `#10b981` | Green badges, completed |
| `--db-danger` | `#ef4444` | Red badges, cancel |
| `--db-warning` | `#f59e0b` | Amber stat cards |
| `--db-content-bg` | `#f1f5f9` | Light gray content area |

### Component Hierarchy

```
App.jsx
├── HomePage.jsx (public)
│   ├── Search with autocomplete
│   ├── Action cards (book, doctors, hospitals, checkup)
│   ├── Service sections (preventive, women's, children's, urgent)
│   └── Emergency modal (ambulance dispatch)
├── LoginPage.jsx (public)
│   └── Back to Home button
├── PatientDashboard.jsx (auth: PATIENT)
│   ├── Sidebar (Profile, Appointments, Reports, Book)
│   └── BookAppointmentForm.jsx
├── DoctorDashboard.jsx (auth: DOCTOR)
│   ├── Sidebar (Profile, Appointments, Patients)
│   ├── Expandable appointment rows
│   └── Inline report generation form
└── AdminDashboard.jsx (auth: ADMIN)
    ├── Sidebar (Overview, Doctors, Patients, Hospitals, Add*)
    ├── Stat cards with gradients
    ├── AddDoctorForm, AddPatientForm, AddHospitalForm
    └── DoctorList, PatientList
```

---

## 5. OOP Concepts Used

| Concept | Where | Explanation |
|---------|-------|-------------|
| **Encapsulation** | All entity classes | Private fields with public getters/setters control data access and prevent invalid state changes |
| **Inheritance** | `JpaRepository<Entity, Long>` | All repositories inherit full CRUD operations from Spring Data JPA without reimplementing them |
| **Polymorphism** | `AppointmentType`, `AppointmentStatus` enums | Same booking method handles GENERAL, CHECKUP, PREVENTIVE types uniformly through enum polymorphism |
| **Abstraction** | Service layer (ReportService, AppointmentService) | Controllers don't know about SQL or JPA — services abstract away all database complexity |
| **Composition** | Report has-a Appointment, Appointment has-a Doctor | Models real-world "a report belongs to an appointment which has a doctor" relationships |
| **Interface Segregation** | Separate Repository per entity | `ReportRepository` only defines report queries; `DoctorRepository` only doctor queries — no bloated interfaces |
| **Single Responsibility** | `FileUploadService` handles only file I/O | Each service has one clear job: ReportService manages reports, FileUploadService handles uploads |
| **DTO Pattern** | Request/Response objects | Decouples API shape from database schema — `ReportRequest` ≠ `Report` entity |
| **MVC Pattern** | Controller → Service → Repository | Clear separation: Controller handles HTTP, Service handles logic, Repository handles data |
| **Observer Pattern** | React useState/useEffect | Dashboard UI automatically re-renders when state changes (appointments loaded, report created) |
| **Factory Method** | `generateBookingId()` | Creates booking IDs in a standardized format without exposing generation logic to callers |
| **Strategy Pattern** | Auth role-based routing in App.jsx | Same `renderContent()` method returns different dashboards based on user role string |

---

## 6. API Endpoint Reference

### Public (No Auth)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/public/doctors?q=` | Search doctors by name/department |
| GET | `/api/public/doctors/suggest?q=` | Autocomplete suggestions (lightweight) |
| GET | `/api/public/hospitals?q=` | Search hospitals |
| GET | `/api/public/services` | List service categories |
| GET | `/api/public/services/{slug}/doctors` | Doctors by category |
| POST | `/api/public/emergency` | Dispatch ambulance |

### Patient (Auth: PATIENT)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/patient/me` | Get logged-in patient's profile |
| GET | `/api/patient/appointments` | List patient's appointments |
| POST | `/api/patient/appointments` | Book new appointment |
| GET | `/api/patient/reports` | List patient's treatment reports |
| POST | `/api/patient/profile-pic` | Upload profile picture (multipart) |

### Doctor (Auth: DOCTOR)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/doctor/me` | Get logged-in doctor's profile |
| GET | `/api/doctor/appointments` | List doctor's appointments |
| GET | `/api/doctor/patients` | List all patients |
| GET | `/api/doctor/patients/{id}/appointments` | Drill-down: patient's appointments |
| POST | `/api/doctor/reports` | Generate treatment report |
| GET | `/api/doctor/appointments/{id}/report` | Get report for appointment |
| PUT | `/api/doctor/appointments/{id}/status` | Update appointment status |
| POST | `/api/doctor/profile-pic` | Upload profile picture |
| POST | `/api/doctor/signature` | Upload digital signature |

### Admin (Auth: ADMIN)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/admin/stats` | Dashboard statistics |
| GET/POST | `/api/admin/doctors` | List/Add doctors |
| GET/POST | `/api/admin/patients` | List/Add patients |
| GET/POST | `/api/admin/hospitals` | List/Add hospitals |

---

## 7. Data Flow Diagrams

### Report Generation Flow

```mermaid
sequenceDiagram
    participant D as Doctor Dashboard
    participant API as api.js
    participant DC as DoctorController
    participant RS as ReportService
    participant DB as PostgreSQL

    D->>API: createReport({appointmentId, symptoms, medicine, dose})
    API->>DC: POST /api/doctor/reports
    DC->>RS: createReport(request, doctorEmail)
    RS->>DB: Find Doctor by email
    RS->>DB: Find Appointment by ID
    RS->>RS: Validate doctor owns appointment
    RS->>RS: Check no existing report
    RS->>DB: Save Report (with doctor.signatureUrl)
    RS->>DB: Update Appointment status → COMPLETED
    RS-->>DC: ReportResponse
    DC-->>API: 201 Created
    API-->>D: Show report inline, refresh table
```

### Profile Picture Upload Flow

```mermaid
sequenceDiagram
    participant UI as Dashboard
    participant API as api.js
    participant C as Controller
    participant FS as FileUploadService
    participant Disk as uploads/

    UI->>API: uploadPatientProfilePic(file)
    API->>C: POST /api/patient/profile-pic (multipart)
    C->>FS: uploadProfilePic(file)
    FS->>FS: Generate UUID filename
    FS->>Disk: Save file to uploads/profiles/
    FS-->>C: "/uploads/profiles/uuid.jpg"
    C->>C: user.setProfilePicUrl(url)
    C-->>API: {url: "/uploads/profiles/uuid.jpg"}
    API-->>UI: Update avatar preview
```

---

## 8. Bug Fixes & Decisions

### Decision: Why bookingId instead of using the auto-increment ID?
Auto-increment IDs leak database internals (total count, insertion order). `BK-20260930-4821` is:
- Human-readable and memorable
- Date-sortable at a glance
- Safe to share publicly

### Decision: Why mark appointment COMPLETED on report creation?
Rather than requiring two separate actions (generate report + change status), we combine them. When a doctor generates a report, the consultation is logically complete.

### Decision: Why strip "Dr." prefix in search?
Users naturally type "Dr. Rahul" but database stores just "Rahul". The suggest endpoint strips "Dr." or "Dr " prefix before querying, so all these inputs work identically:
- "Dr. Rahul" → searches "Rahul"
- "Dr R" → searches "R"
- "R" → searches "R"
- "Cardiologist" → searches "Cardiologist" (department match)

### Fix: profilePicUrl needs to be in the DTO constructor
Both `DoctorResponse` and `PatientResponse` constructors were updated to include `profilePicUrl` (and `signatureUrl` for doctors). The `toResponse()` methods in services pass `user.getProfilePicUrl()` to populate these fields.

---

## 9. File Change Summary

### New Files Created (14)

| File | Type |
|------|------|
| `Report.java` | Entity |
| `EmergencyRequest.java` | Entity |
| `ReportRepository.java` | Repository |
| `EmergencyRequestRepository.java` | Repository |
| `ReportService.java` | Service |
| `EmergencyService.java` | Service |
| `FileUploadService.java` | Service |
| `ReportRequest.java` | DTO |
| `ReportResponse.java` | DTO |
| `EmergencyRequestDTO.java` | DTO |
| `EmergencyResponseDTO.java` | DTO |
| `DoctorSuggestResponse.java` | DTO |
| `WebMvcConfig.java` | Config |
| `dashboard-v2.css` | CSS |

### Files Modified (17)

| File | Changes |
|------|---------|
| `User.java` | +profilePicUrl |
| `Doctor.java` | +signatureUrl |
| `Appointment.java` | +bookingId |
| `AppointmentResponse.java` | +bookingId |
| `DoctorResponse.java` | +profilePicUrl, +signatureUrl |
| `PatientResponse.java` | +profilePicUrl |
| `AppointmentService.java` | Rewritten: +bookingId generation, +drill-down, +status update |
| `DoctorService.java` | +suggestDoctors() |
| `PatientService.java` | Updated toResponse |
| `AppointmentRepository.java` | +findByDoctorAndPatient query |
| `DoctorController.java` | Rewritten: +6 new endpoints |
| `PatientController.java` | Rewritten: +reports, +profile pic upload |
| `PublicController.java` | +suggest endpoint, +emergency endpoint |
| `SecurityConfig.java` | +/uploads/** permitAll |
| `application.properties` | +multipart config |
| `App.jsx` | +dashboard-v2.css import, +onBackToHome prop |
| `LoginPage.jsx` | +back-to-home button |
| `LoginPage.css` | +back button styles |
| `api.js` | Rewritten: +12 new API methods |
| `HomePage.jsx` | +autocomplete, +emergency ambulance form |
| `HomePage.css` | +autocomplete dropdown, +emergency form styles |
| `PatientDashboard.jsx` | Full rewrite: sidebar + reports + profile |
| `DoctorDashboard.jsx` | Full rewrite: sidebar + report generation |
| `AdminDashboard.jsx` | Full rewrite: sidebar + stat cards |
