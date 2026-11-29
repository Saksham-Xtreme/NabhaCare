# NabhaCare – Telemedicine Access for Rural Healthcare in Nabha

A lightweight MERN-stack telemedicine platform designed to improve healthcare accessibility for rural communities in Nabha, Punjab, by connecting patients with healthcare providers through digital appointment booking, online consultations, and electronic medical records.

---

## 1. Project Overview

### Problem Statement

Access to healthcare remains a challenge for people living in rural areas due to geographical distance, limited availability of healthcare professionals, transportation difficulties, and delays in receiving medical attention.

Patients often need to travel to nearby cities for basic consultations, follow-ups, and medical advice.

### Proposed Solution

NabhaCare is a web-based telemedicine platform that connects rural patients with registered healthcare providers through a simple digital interface.

The platform allows patients to discover doctors, book appointments, track appointment status, and access their medical records. Doctors can manage appointment requests, conduct consultations, and maintain patient consultation records.

The system also provides an administrative interface for managing doctor accounts and monitoring platform activities.

### Project Objectives

- Improve accessibility to healthcare services in rural Nabha.
- Reduce unnecessary travel for basic medical consultations.
- Provide a simple appointment management system.
- Maintain digital medical consultation records.
- Connect patients and doctors through a centralized platform.
- Provide role-based access to different platform functionalities.

---

## 2. Project Scope

NabhaCare is developed as an academic MVP (Minimum Viable Product).

The focus is on implementing the core telemedicine workflow rather than building a complete hospital management system.

### Included Features

| Feature | Description |
|---|---|
| Authentication | Patient, Doctor, and Admin login |
| Patient Management | Patient registration and profile management |
| Doctor Directory | Browse doctors and their specializations |
| Appointment Booking | Book appointments with available doctors |
| Appointment Management | Approve, reject, and complete appointments |
| Consultation | Manage consultation details and meeting links |
| Medical Records | Store diagnosis, prescriptions, and consultation history |
| Admin Management | Manage and verify doctor accounts |

### Out of Scope

The following features are intentionally excluded from the initial version:

- AI-based diagnosis.
- Online payment gateway.
- Real-time video calling infrastructure.
- Pharmacy and medicine delivery integration.
- Hospital management and billing.
- Advanced analytics.
- Emergency response services.

---

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Styling | Tailwind CSS | Responsive UI |
| Routing | React Router | Client-side navigation |
| Backend | Node.js | Server runtime |
| Framework | Express.js | REST API development |
| Database | MongoDB Atlas | Persistent data storage |
| ODM | Mongoose | Database schema and operations |
| Authentication | JWT | Stateless authentication |
| Password Security | bcrypt | Password hashing |
| API Testing | Postman | API testing |
| Version Control | Git & GitHub | Source code management |
| Deployment | Vercel & Render | Application hosting |

---

## 4. System Architecture

NabhaCare follows a simple three-tier architecture.

1. Presentation Layer – React frontend.
2. Application Layer – Node.js and Express backend.
3. Data Layer – MongoDB database.

### High-Level Architecture

```mermaid
flowchart TB
    P[Patient]
    D[Doctor]
    A[Admin]

    subgraph Frontend["Presentation Layer - React"]
        UI[React Application]
        AUTH[Authentication]
        DASH[Role Based Dashboards]
    end

    subgraph Backend["Application Layer - Node.js + Express"]
        API[REST API]
        MW[Authentication Middleware]
        CTRL[Controllers]
        SERVICE[Business Logic]
    end

    subgraph Database["Data Layer - MongoDB"]
        USERS[(Users)]
        APPT[(Appointments)]
        RECORDS[(Medical Records)]
    end

    P --> UI
    D --> UI
    A --> UI

    UI --> AUTH
    UI --> DASH
    AUTH --> API
    DASH --> API

    API --> MW
    MW --> CTRL
    CTRL --> SERVICE

    SERVICE <--> USERS
    SERVICE <--> APPT
    SERVICE <--> RECORDS
```

### Architecture Explanation

**Presentation Layer**

Responsible for:
- Rendering user interfaces.
- Collecting user input.
- Displaying API responses.
- Managing client-side navigation.
- Maintaining authentication state.

**Application Layer**

Responsible for:
- Processing HTTP requests.
- Validating incoming data.
- Authenticating users.
- Enforcing role-based authorization.
- Executing application business logic.
- Communicating with MongoDB.

**Data Layer**

Responsible for:
- Storing user information.
- Maintaining appointment details.
- Storing consultation records.
- Managing relationships between application entities.

### Request Lifecycle

Every protected API request follows this sequence:

```text
Client Request
      |
      v
Express Router
      |
      v
JWT Authentication Middleware
      |
      v
Role Authorization Middleware
      |
      v
Request Validation
      |
      v
Controller
      |
      v
Mongoose Model
      |
      v
MongoDB
      |
      v
JSON Response
```

---

## 5. User Roles and Permissions

The application supports three user roles.

### 5.1 Patient

Patients can:

- Register and log in.
- Update their profile.
- Browse available doctors.
- View doctor profiles.
- Book appointments.
- View appointment status.
- Cancel eligible appointments.
- View their medical records.

### 5.2 Doctor

Doctors can:

- Log in to their accounts.
- Manage their professional profiles.
- View appointment requests.
- Access relevant patient information.
- Approve or reject appointment requests.
- Manage consultation details.
- Add diagnosis and prescriptions.
- Mark appointments as completed.
- View authorized patient consultation history.

### 5.3 Admin

Administrators can:

- View platform users.
- Verify doctor accounts.
- Activate or deactivate doctor accounts.
- Manage doctor profiles.
- Monitor appointments.
- Manage basic platform operations.

### Role Permission Matrix

| Operation | Patient | Doctor | Admin |
|---|:---:|:---:|:---:|
| Register | Yes | Yes* | No |
| Login | Yes | Yes | Yes |
| Browse doctors | Yes | Yes | Yes |
| Book appointment | Yes | No | No |
| View own appointments | Yes | Yes | Yes |
| Approve/reject appointments | No | Yes | No |
| Add medical records | No | Yes | No |
| View medical records | Own | Authorized | No |
| Manage doctors | No | No | Yes |

*Doctor registration is subject to administrative verification before the doctor becomes publicly available.

---

## 6. User Flow

### 6.1 Patient Flow

```mermaid
flowchart TD
    A[Open NabhaCare] --> B[Register / Login]
    B --> C[Patient Dashboard]
    C --> D[Browse Doctors]
    D --> E[View Doctor Profile]
    E --> F[Select Date and Time]
    F --> G[Book Appointment]
    G --> H[Appointment Pending]
    H --> I{Doctor Decision}
    I -->|Approved| J[Consultation]
    I -->|Rejected| K[View Rejection Status]
    J --> L[View Prescription]
    L --> M[Medical History]
```

### 6.2 Doctor Flow

```mermaid
flowchart TD
    A[Doctor Login] --> B[Doctor Dashboard]
    B --> C[View Appointment Requests]
    C --> D[Select Appointment]
    D --> E[Review Patient Details]
    E --> F{Decision}
    F -->|Approve| G[Schedule Consultation]
    F -->|Reject| H[Reject Appointment]
    G --> I[Conduct Consultation]
    I --> J[Add Diagnosis and Prescription]
    J --> K[Save Medical Record]
    K --> L[Mark Appointment Completed]
```

### 6.3 Admin Flow

```mermaid
flowchart TD
    A[Admin Login] --> B[Admin Dashboard]
    B --> C[Manage Doctors]
    C --> D[Review Doctor Registration]
    D --> E{Verification}
    E -->|Approve| F[Activate Doctor]
    E -->|Reject| G[Reject Registration]
    B --> H[Manage Patients]
    B --> I[Monitor Appointments]
```

---

## 7. Database Design

MongoDB is used as the primary database.

The initial implementation uses three main collections:

1. Users
2. Appointments
3. MedicalRecords

### 7.1 Users Collection

Stores patient, doctor, and administrator account information.

**Schema:**

```javascript
{
  _id: ObjectId,

  name: String,
  email: String,
  phone: String,
  password: String,

  role: {
    type: String,
    enum: ["PATIENT", "DOCTOR", "ADMIN"]
  },

  // Patient-specific fields
  age: Number,
  village: String,

  // Doctor-specific fields
  specialization: String,
  qualification: String,
  experience: Number,
  consultationFee: Number,

  isVerified: Boolean,
  isActive: Boolean,

  createdAt: Date,
  updatedAt: Date
}
```

**Important Notes:**
- Email must be unique.
- Password must be stored as a bcrypt hash.
- Doctor-specific fields are required only for doctor accounts.
- Admin accounts should be created through a controlled seed process.
- Unverified doctors must not appear in the public doctor directory.

### 7.2 Appointments Collection

Stores appointment requests and their current status.

**Schema:**

```javascript
{
  _id: ObjectId,

  patient: {
    type: ObjectId,
    ref: "User"
  },

  doctor: {
    type: ObjectId,
    ref: "User"
  },

  appointmentDate: Date,

  reason: String,

  status: {
    type: String,
    enum: [
      "PENDING",
      "APPROVED",
      "REJECTED",
      "COMPLETED",
      "CANCELLED"
    ]
  },

  consultationMode: {
    type: String,
    enum: ["PHONE", "MEETING_LINK"]
  },

  meetingLink: String,

  createdAt: Date,
  updatedAt: Date
}
```

### 7.3 MedicalRecords Collection

Stores consultation details and prescriptions.

**Schema:**

```javascript
{
  _id: ObjectId,

  appointment: {
    type: ObjectId,
    ref: "Appointment"
  },

  patient: {
    type: ObjectId,
    ref: "User"
  },

  doctor: {
    type: ObjectId,
    ref: "User"
  },

  symptoms: String,
  diagnosis: String,
  prescription: String,
  notes: String,

  followUpDate: Date,

  createdAt: Date,
  updatedAt: Date
}
```

### 7.4 Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ APPOINTMENT : books
    USER ||--o{ APPOINTMENT : receives
    APPOINTMENT ||--o| MEDICAL_RECORD : generates
    USER ||--o{ MEDICAL_RECORD : owns
    USER ||--o{ MEDICAL_RECORD : creates

    USER {
        ObjectId _id
        string name
        string email
        string password
        string role
        string phone
        boolean isVerified
    }

    APPOINTMENT {
        ObjectId _id
        ObjectId patient
        ObjectId doctor
        date appointmentDate
        string status
        string reason
    }

    MEDICAL_RECORD {
        ObjectId _id
        ObjectId appointment
        ObjectId patient
        ObjectId doctor
        string diagnosis
        string prescription
    }
```

**Relationship Explanation:**

- One patient can book multiple appointments.
- One doctor can receive multiple appointments.
- Each appointment belongs to one patient and one doctor.
- A completed consultation can generate one medical record.
- A patient can have multiple medical records.
- A doctor can create multiple medical records.

---

## 8. REST API Documentation

The backend exposes RESTful endpoints using Express.js.

### Base URL

Development:

```text
http://localhost:5000/api
```

Production:

```text
https://your-backend-domain.com/api
```

### API Conventions

- Data format: JSON.
- Communication: HTTP/HTTPS.
- Authentication: JWT Bearer Token.
- Resource identifiers: MongoDB ObjectId.
- API versioning: `/api/v1` can be introduced when needed. The initial implementation uses `/api`.

### Standard Response Format

**Successful Response:**

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Something went wrong",
  "errors": []
}
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

---

### 8.1 Authentication APIs

Base route: `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register patient or doctor |
| POST | `/login` | Public | Authenticate user |
| GET | `/me` | Authenticated | Get current user |
| PUT | `/profile` | Authenticated | Update own profile |

#### 1. Register User

`POST /api/auth/register`

Request:

```json
{
  "name": "Rahul Kumar",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "password": "SecurePassword123",
  "role": "PATIENT",
  "age": 25,
  "village": "Nabha"
}
```

Response – `201 Created`:

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "USER_OBJECT_ID",
      "name": "Rahul Kumar",
      "email": "rahul@example.com",
      "role": "PATIENT"
    }
  }
}
```

For doctor registration, the user submits professional details. The account remains unverified until approved by an administrator.

#### 2. Login

`POST /api/auth/login`

Request:

```json
{
  "email": "rahul@example.com",
  "password": "SecurePassword123"
}
```

Response – `200 OK`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "JWT_ACCESS_TOKEN",
    "user": {
      "id": "USER_OBJECT_ID",
      "name": "Rahul Kumar",
      "role": "PATIENT"
    }
  }
}
```

The frontend stores the authentication state and sends the JWT with subsequent protected requests.

#### 3. Get Current User

`GET /api/auth/me`

Headers:

```http
Authorization: Bearer JWT_ACCESS_TOKEN
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "USER_OBJECT_ID",
    "name": "Rahul Kumar",
    "email": "rahul@example.com",
    "role": "PATIENT"
  }
}
```

#### 4. Update Profile

`PUT /api/auth/profile`

Request:

```json
{
  "name": "Rahul Kumar",
  "phone": "9876543210",
  "village": "Nabha"
}
```

Response:

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {}
}
```

Users cannot modify their own role, verification status, or account privileges through this endpoint.

---

### 8.2 Doctor APIs

Base route: `/api/doctors`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Public | Get verified doctors |
| GET | `/:id` | Public | Get doctor profile |
| PUT | `/profile` | Doctor | Update doctor profile |

#### 1. Get All Doctors

`GET /api/doctors`

Optional query parameters:

```text
/api/doctors?specialization=General%20Physician
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "DOCTOR_OBJECT_ID",
      "name": "Dr. Rahul Sharma",
      "specialization": "General Physician",
      "qualification": "MBBS",
      "experience": 5,
      "consultationFee": 100
    }
  ]
}
```

Only active and verified doctors should be returned.

#### 2. Get Doctor Details

`GET /api/doctors/:id`

Response:

```json
{
  "success": true,
  "data": {
    "id": "DOCTOR_OBJECT_ID",
    "name": "Dr. Rahul Sharma",
    "specialization": "General Physician",
    "qualification": "MBBS",
    "experience": 5,
    "consultationFee": 100
  }
}
```

#### 3. Update Doctor Profile

`PUT /api/doctors/profile`

Access: Doctor only.

Request:

```json
{
  "specialization": "General Physician",
  "qualification": "MBBS",
  "experience": 6,
  "consultationFee": 150
}
```

---

### 8.3 Appointment APIs

Base route: `/api/appointments`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Patient | Book appointment |
| GET | `/my` | Patient | Get patient appointments |
| GET | `/doctor` | Doctor | Get doctor appointments |
| GET | `/:id` | Authorized user | Get appointment details |
| PATCH | `/:id/status` | Doctor | Approve or reject appointment |
| PATCH | `/:id/cancel` | Patient | Cancel eligible appointment |
| PATCH | `/:id/complete` | Doctor | Mark appointment completed |

#### 1. Book Appointment

`POST /api/appointments`

Access: Patient only.

Request:

```json
{
  "doctorId": "DOCTOR_OBJECT_ID",
  "appointmentDate": "2026-12-05T10:30:00.000Z",
  "reason": "Fever and headache",
  "consultationMode": "PHONE"
}
```

Response – `201 Created`:

```json
{
  "success": true,
  "message": "Appointment booked successfully",
  "data": {
    "appointment": {
      "id": "APPOINTMENT_OBJECT_ID",
      "doctor": "DOCTOR_OBJECT_ID",
      "patient": "PATIENT_OBJECT_ID",
      "status": "PENDING",
      "appointmentDate": "2026-12-05T10:30:00.000Z"
    }
  }
}
```

Business Rules:

- Only authenticated patients can book appointments.
- The selected doctor must be verified and active.
- Appointment dates must be in the future.
- The backend should check for conflicting bookings before confirming a slot.
- New appointments are created with `PENDING` status.

#### 2. Get Patient Appointments

`GET /api/appointments/my`

Access: Patient only.

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "APPOINTMENT_OBJECT_ID",
      "doctor": {
        "name": "Dr. Rahul Sharma",
        "specialization": "General Physician"
      },
      "appointmentDate": "2026-12-05T10:30:00.000Z",
      "status": "PENDING"
    }
  ]
}
```

#### 3. Get Doctor Appointments

`GET /api/appointments/doctor`

Access: Doctor only.

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "APPOINTMENT_OBJECT_ID",
      "patient": {
        "name": "Rahul Kumar",
        "age": 25,
        "village": "Nabha"
      },
      "appointmentDate": "2026-12-05T10:30:00.000Z",
      "reason": "Fever and headache",
      "status": "PENDING"
    }
  ]
}
```

The backend must return only appointments assigned to the authenticated doctor.

#### 4. Get Appointment Details

`GET /api/appointments/:id`

Access: Assigned patient or doctor.

Response:

```json
{
  "success": true,
  "data": {
    "id": "APPOINTMENT_OBJECT_ID",
    "patient": {
      "name": "Rahul Kumar"
    },
    "doctor": {
      "name": "Dr. Rahul Sharma"
    },
    "appointmentDate": "2026-12-05T10:30:00.000Z",
    "reason": "Fever and headache",
    "status": "APPROVED",
    "consultationMode": "PHONE",
    "meetingLink": null
  }
}
```

#### 5. Approve or Reject Appointment

`PATCH /api/appointments/:id/status`

Access: Assigned doctor only.

Request:

```json
{
  "status": "APPROVED",
  "consultationMode": "MEETING_LINK",
  "meetingLink": "https://example.com/meeting/123"
}
```

Response:

```json
{
  "success": true,
  "message": "Appointment approved successfully",
  "data": {
    "id": "APPOINTMENT_OBJECT_ID",
    "status": "APPROVED",
    "consultationMode": "MEETING_LINK",
    "meetingLink": "https://example.com/meeting/123"
  }
}
```

For rejection:

```json
{
  "status": "REJECTED"
}
```

Business Rules:

- Only the assigned doctor can update appointment status.
- Only `PENDING` appointments can be approved or rejected.
- A meeting link is required when the consultation mode is `MEETING_LINK`.
- The server must validate meeting-link format.

#### 6. Cancel Appointment

`PATCH /api/appointments/:id/cancel`

Access: Assigned patient only.

Request:

```json
{
  "reason": "Unable to attend"
}
```

Response:

```json
{
  "success": true,
  "message": "Appointment cancelled successfully",
  "data": {
    "status": "CANCELLED"
  }
}
```

Patients can cancel pending or approved appointments according to the application's cancellation rules.

#### 7. Complete Appointment

`PATCH /api/appointments/:id/complete`

Access: Assigned doctor only.

Response:

```json
{
  "success": true,
  "message": "Appointment marked as completed",
  "data": {
    "status": "COMPLETED"
  }
}
```

The doctor should complete the consultation and save its medical record before the appointment is finalized.

---

### 8.4 Medical Records APIs

Base route: `/api/medical-records`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Doctor | Create consultation record |
| GET | `/my` | Patient | Get own medical records |
| GET | `/patient/:id` | Authorized doctor | View authorized patient history |
| GET | `/:id` | Authorized user | Get individual record |

#### 1. Create Medical Record

`POST /api/medical-records`

Access: Assigned doctor only.

Request:

```json
{
  "appointmentId": "APPOINTMENT_OBJECT_ID",
  "symptoms": "Fever and headache",
  "diagnosis": "Example diagnosis",
  "prescription": "Example prescription",
  "notes": "Follow medical instructions",
  "followUpDate": "2026-12-12T10:30:00.000Z"
}
```

Response – `201 Created`:

```json
{
  "success": true,
  "message": "Medical record created successfully",
  "data": {
    "id": "MEDICAL_RECORD_OBJECT_ID",
    "appointment": "APPOINTMENT_OBJECT_ID",
    "diagnosis": "Example diagnosis",
    "prescription": "Example prescription"
  }
}
```

Business Rules:

- Only the doctor assigned to the appointment can create its record.
- The appointment must be approved and consultation must have taken place.
- A completed appointment must not receive duplicate medical records.
- Medical records cannot be created for unrelated patients.

#### 2. Get Patient Medical Records

`GET /api/medical-records/my`

Access: Patient only.

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "MEDICAL_RECORD_OBJECT_ID",
      "doctor": {
        "name": "Dr. Rahul Sharma",
        "specialization": "General Physician"
      },
      "diagnosis": "Example diagnosis",
      "prescription": "Example prescription",
      "createdAt": "2026-12-05T12:00:00.000Z"
    }
  ]
}
```

#### 3. Get Patient History

`GET /api/medical-records/patient/:id`

Access: Doctor with an authorized relationship to the patient.

The backend must verify that the doctor has a legitimate appointment-based relationship with the requested patient before returning records.

#### 4. Get Individual Medical Record

`GET /api/medical-records/:id`

Access: Record owner or authorized doctor.

Response:

```json
{
  "success": true,
  "data": {
    "id": "MEDICAL_RECORD_OBJECT_ID",
    "patient": "PATIENT_OBJECT_ID",
    "doctor": "DOCTOR_OBJECT_ID",
    "symptoms": "Fever and headache",
    "diagnosis": "Example diagnosis",
    "prescription": "Example prescription",
    "notes": "Follow medical instructions",
    "createdAt": "2026-12-05T12:00:00.000Z"
  }
}
```

---

### 8.5 Admin APIs

Base route: `/api/admin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/doctors/pending` | Admin | List unverified doctors |
| PATCH | `/doctors/:id/verify` | Admin | Verify a doctor |
| PATCH | `/doctors/:id/status` | Admin | Activate/deactivate doctor |
| GET | `/users` | Admin | List platform users |
| GET | `/appointments` | Admin | Monitor appointments |

#### 1. Get Pending Doctors

`GET /api/admin/doctors/pending`

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "DOCTOR_OBJECT_ID",
      "name": "Dr. Rahul Sharma",
      "email": "doctor@example.com",
      "specialization": "General Physician",
      "isVerified": false
    }
  ]
}
```

#### 2. Verify Doctor

`PATCH /api/admin/doctors/:id/verify`

Request:

```json
{
  "isVerified": true
}
```

Response:

```json
{
  "success": true,
  "message": "Doctor verified successfully",
  "data": {
    "id": "DOCTOR_OBJECT_ID",
    "isVerified": true
  }
}
```

Only verified and active doctors are listed in the public doctor directory.

#### 3. Activate or Deactivate Doctor

`PATCH /api/admin/doctors/:id/status`

Request:

```json
{
  "isActive": false
}
```

Response:

```json
{
  "success": true,
  "message": "Doctor status updated successfully",
  "data": {
    "isActive": false
  }
}
```

---

## 9. Authentication and Authorization

NabhaCare uses JSON Web Tokens (JWT) for authentication and role-based access control (RBAC) for authorization.

### Authentication Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant B as Express Backend
    participant DB as MongoDB

    U->>F: Enter Email and Password
    F->>B: POST /api/auth/login
    B->>DB: Find User
    DB-->>B: User Details
    B->>B: Compare Password using bcrypt
    B->>B: Generate JWT
    B-->>F: JWT + User Details
    F-->>U: Display Dashboard

    U->>F: Access Protected Resource
    F->>B: Request + Bearer Token
    B->>B: Verify JWT and Role
    B->>DB: Fetch Authorized Data
    DB-->>B: Requested Data
    B-->>F: JSON Response
```

### Middleware Structure

**Authentication Middleware**

- Reads the JWT from the Authorization header.
- Verifies the token.
- Extracts the authenticated user's ID and role.
- Attaches the user information to the request object.

**Authorization Middleware**

- Checks the authenticated user's role.
- Allows or denies access to protected routes.

Example:

```javascript
router.post(
  "/",
  authenticateUser,
  authorizeRoles("PATIENT"),
  createAppointment
);
```

A patient cannot access doctor-only operations even if they manually call the API.

### JWT Header Format

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

For a simple implementation, use a short-lived access token. Prefer an HttpOnly, Secure cookie for browser-based authentication where practical. Do not expose passwords or authentication secrets in API responses.

---

## 10. Appointment State Management

Appointments follow a controlled state-transition model.

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> APPROVED
    PENDING --> REJECTED
    PENDING --> CANCELLED
    APPROVED --> COMPLETED
    APPROVED --> CANCELLED
    REJECTED --> [*]
    CANCELLED --> [*]
    COMPLETED --> [*]
```

### State Descriptions

| Status | Meaning |
|---|---|
| PENDING | Waiting for doctor approval |
| APPROVED | Appointment accepted |
| REJECTED | Appointment declined |
| COMPLETED | Consultation completed |
| CANCELLED | Appointment cancelled |

Invalid transitions must be rejected by the backend.

For example:
- A rejected appointment cannot become approved.
- A completed appointment cannot be cancelled.
- A pending appointment cannot be marked completed directly.

---

## 11. Backend Project Structure

The backend follows a modular, layered architecture to separate routing, business logic, and database operations.

```text
server/
│
├── src/
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Appointment.js
│   │   └── MedicalRecord.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── doctor.routes.js
│   │   ├── appointment.routes.js
│   │   ├── medicalRecord.routes.js
│   │   └── admin.routes.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── doctor.controller.js
│   │   ├── appointment.controller.js
│   │   ├── medicalRecord.controller.js
│   │   └── admin.controller.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── error.middleware.js
│   │   └── validate.middleware.js
│   │
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── ApiResponse.js
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .env.example
└── package.json
```

### Backend Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and middleware |
| Controllers | Handle HTTP requests and responses |
| Models | Define MongoDB schemas |
| Middleware | Authentication, authorization, validation and error handling |
| Config | Database connection and configuration |
| Utils | Shared helper functions |

### Why This Structure?

- Separation of concerns.
- Easier debugging and maintenance.
- Reusable middleware.
- Better organization of API endpoints.
- Easier future feature additions.

For this assignment, a separate service layer is optional. Business logic can remain in controllers initially, provided responsibilities stay clear.

---

## 12. Frontend Project Structure

```text
client/
│
├── public/
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── DoctorCard.jsx
│   │   ├── AppointmentCard.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── patient/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Doctors.jsx
│   │   │   ├── BookAppointment.jsx
│   │   │   ├── MyAppointments.jsx
│   │   │   └── MedicalRecords.jsx
│   │   │
│   │   ├── doctor/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AppointmentRequests.jsx
│   │   │   ├── Consultation.jsx
│   │   │   └── PatientHistory.jsx
│   │   │
│   │   └── admin/
│   │       ├── Dashboard.jsx
│   │       ├── ManageDoctors.jsx
│   │       └── ManageUsers.jsx
│   │
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── hooks/
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .env
└── package.json
```

---

## 13. API Security and Validation

Since the platform handles personal and medical information, access control is important even in an academic MVP.

### Security Measures

1. Passwords are hashed using bcrypt.
2. JWT authentication protects private endpoints.
3. Role-based authorization restricts sensitive operations.
4. Patients can only access their own medical records.
5. Doctors can access records only for authorized patients.
6. Request data is validated on the backend.
7. MongoDB queries use Mongoose models and validated ObjectIds.
8. Environment variables are used for credentials and secrets.
9. CORS is configured to allow the frontend origin.
10. API errors do not expose database credentials, stack traces, or internal implementation details.

### Important Validation Rules

| Resource | Validation |
|---|---|
| User | Valid email, phone and password |
| Doctor | Required professional information |
| Appointment | Valid doctor, future date and valid status |
| Medical Record | Valid appointment and authorized doctor |
| Login | Valid credentials |
| Profile | Only permitted profile fields can be updated |

### Data Privacy

- Do not expose patient medical records through public endpoints.
- Do not store plain-text passwords.
- Do not allow users to change their own roles.
- Do not return password hashes in API responses.
- Use HTTPS for deployment.
- Use dummy patient data for academic demonstrations.

**Disclaimer:** This is an academic demonstration project, not a clinically validated or production-ready healthcare platform. It must not be used to diagnose, prescribe, or manage real patient care.

---

## 14. Error Handling Strategy

All API errors should be handled through centralized Express error middleware.

Example:

```javascript
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});
```

### Common Error Scenarios

| Scenario | Status |
|---|---|
| Missing required fields | 400 |
| Invalid email/password | 400 |
| Invalid or expired JWT | 401 |
| Insufficient permissions | 403 |
| User or appointment not found | 404 |
| Duplicate email | 409 |
| Conflicting appointment slot | 409 |
| Unexpected server failure | 500 |

The actual implementation should avoid returning sensitive internal error information to clients.

---

## 15. Environment Variables

### Backend `.env`

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nabhacare

JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

### Environment Variable Guidelines

- Never commit `.env` files to GitHub.
- Include `.env.example` with placeholder values.
- Never expose MongoDB credentials in frontend code.
- Use a strong random JWT secret.
- Configure production environment variables through hosting provider settings.

---

## 16. Installation and Setup

### Prerequisites

Install the following:

- Node.js (LTS)
- npm
- MongoDB Atlas account or local MongoDB
- Git
- Code editor
- Postman (optional, for API testing)

### Step 1: Clone Repository

```bash
git clone https://github.com/your-username/NabhaCare.git

cd NabhaCare
```

### Step 2: Setup Backend

```bash
cd server

npm install
```

Create a `.env` file and configure MongoDB and JWT credentials.

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### Step 3: Setup Frontend

Open another terminal:

```bash
cd client

npm install
```

Create the frontend `.env` file.

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

### Step 4: Test Application

1. Register a patient account.
2. Register a doctor account.
3. Verify the doctor through the admin account.
4. Log in as a patient.
5. Browse available doctors.
6. Book an appointment.
7. Log in as the assigned doctor.
8. Approve the appointment.
9. Add consultation details and a prescription.
10. Log back in as the patient and view medical records.

---

## 17. Testing Strategy

The application can be tested using Postman and manual frontend testing.

### Authentication Testing

- Register a new patient.
- Register a new doctor.
- Attempt duplicate email registration.
- Login with valid credentials.
- Login with incorrect credentials.
- Access a protected endpoint without a token.
- Access an endpoint using an expired token.

### Appointment Testing

- Book an appointment with a valid doctor.
- Attempt booking with an invalid doctor ID.
- Attempt booking in the past.
- Approve an appointment.
- Reject an appointment.
- Cancel an appointment.
- Attempt invalid status transitions.
- Test conflicting appointment slots.

### Medical Record Testing

- Create a record for an authorized appointment.
- Attempt to create a record as a patient.
- Attempt to access another patient's records.
- Attempt to access an unauthorized appointment.
- Verify that records are associated with the correct doctor and patient.

### Role-Based Access Testing

- Patient cannot access doctor-only APIs.
- Doctor cannot access admin APIs.
- Admin can verify doctors.
- Unverified doctors do not appear in the public directory.

---

## 18. Deployment Architecture

The project can be deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

### Deployment Flow

```text
              GitHub Repository
                     |
             -----------------
             |               |
             v               v
        Vercel            Render
        React App       Express API
                            |
                            v
                      MongoDB Atlas
```

The frontend communicates with the deployed backend through its production API URL.

---

## 19. Future Enhancements

The current version focuses on core functionality. The following features can be considered for future development:

- Real-time video consultations using WebRTC.
- SMS appointment notifications.
- Multilingual interface (Punjabi, Hindi, English).
- Doctor availability calendar.
- Digital prescription downloads.
- Appointment reminders.
- Offline-friendly patient interface.
- Integration with verified healthcare services.

---

## 20. Project Deliverables

The final academic submission will include:

- React-based responsive frontend.
- Node.js and Express REST API.
- MongoDB database integration.
- JWT authentication.
- Role-based authorization.
- Patient and doctor dashboards.
- Appointment management.
- Medical records management.
- API documentation.
- Postman testing collection.
- GitHub repository.
- Project demonstration.

---

## 21. Conclusion

NabhaCare aims to demonstrate how a simple digital healthcare platform can help bridge the accessibility gap between rural patients and healthcare providers.

By combining patient registration, doctor discovery, appointment management, and digital medical records into a single web application, the project provides a practical example of applying full-stack web development to a real-world social problem.

The system is intentionally designed with a modular architecture, clear API contracts, controlled data access, and a manageable MVP scope, making it suitable for an academic software engineering assignment.

---

## 22. Project Information

| Attribute | Details |
|---|---|
| Project Name | NabhaCare |
| Category | Telemedicine / Healthcare |
| Project Type | Academic Assignment |
| Architecture | Three-Tier Architecture |
| Development Approach | Modular MERN Stack |
| Frontend | React.js |
| Backend | Node.js + Express.js |
| Database | MongoDB |
| Authentication | JWT |
| Primary Users | Patients, Doctors, Admin |

**Built as an academic project to explore accessible digital healthcare solutions for rural communities in Nabha, Punjab.**