# NabhaCare Medical Documents API

Base path: `/api/medical-documents`

All endpoints require:
- Valid JWT Bearer token (`protect`)
- Completed user profile (`requireCompleteProfile`)
- Role `PATIENT` or `DOCTOR` (`ADMIN` has no access to clinical medical documents)

---

## Security & Storage Architecture

- **Private Cloudinary storage**: Files are uploaded with `type: 'authenticated'` (`image` for JPG/JPEG/PNG, `raw` for PDF). No public URLs are stored in MongoDB or returned in API responses.
- **File validation**:
  - Allowed formats: `JPG`, `JPEG`, `PNG`, `PDF`
  - Max size: `10 MB` (empty files rejected)
  - Single file per request under form field `file`
  - Validated via extension, MIME type consistency, and binary magic bytes (`FF D8 FF`, PNG header, `%PDF-`)
- **Ownership & Integrity**:
  - `patient`, `doctor`, and `uploadedBy` are derived server-side from the appointment and authenticated user.
  - Uploads are allowed only for appointments with status `PENDING`, `APPROVED`, or `COMPLETED`.
  - If MongoDB persistence fails after Cloudinary upload succeeds, the uploaded Cloudinary asset is automatically deleted.

---

## Endpoints

### 1. Upload Medical Document

`POST /api/medical-documents/upload`

- **Access**: `PATIENT` (must own appointment) or `DOCTOR` (must be assigned to appointment)
- **Content-Type**: `multipart/form-data`
- **Form Fields**:
  - `file`: Binary file (`.jpg`, `.jpeg`, `.png`, `.pdf`, max 10 MB)
  - `appointmentId`: Appointment ObjectId
  - `documentType`:
    - Patient allowed: `PATIENT_ATTACHMENT`, `LAB_REPORT`, `OTHER`
    - Doctor allowed: `PRESCRIPTION`, `LAB_REPORT`, `OTHER`

**Response (`201 Created`)**:
```json
{
  "success": true,
  "message": "Medical document uploaded successfully.",
  "data": {
    "id": "664f...",
    "appointment": {
      "_id": "664e...",
      "appointmentDate": "2026-12-01T10:00:00.000Z",
      "status": "APPROVED",
      "consultationMode": "PHONE"
    },
    "patient": {
      "_id": "664a...",
      "name": "Patient Name",
      "email": "patient@nabha.care"
    },
    "doctor": {
      "_id": "664b...",
      "specialization": "General Medicine",
      "qualification": "MBBS",
      "user": {
        "_id": "664c...",
        "name": "Dr. Name"
      }
    },
    "uploadedBy": {
      "_id": "664a...",
      "name": "Patient Name",
      "role": "PATIENT"
    },
    "documentType": "LAB_REPORT",
    "resourceType": "raw",
    "deliveryType": "authenticated",
    "format": "pdf",
    "mimeType": "application/pdf",
    "originalFilename": "blood-report.pdf",
    "bytes": 184320,
    "createdAt": "2026-11-30T09:15:00.000Z",
    "updatedAt": "2026-11-30T09:15:00.000Z"
  }
}
```

---

### 2. Get Documents for an Appointment

`GET /api/medical-documents/appointment/:appointmentId`

- **Access**: `PATIENT` (owner) or `DOCTOR` (assigned)
- **Query Params**: `page` (default `1`), `limit` (default `10`, max `50`)

**Response (`200 OK`)**:
```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "pages": 1,
  "data": [ ... ]
}
```

---

### 3. Get Patient's Own Documents

`GET /api/medical-documents/my`

- **Access**: `PATIENT`
- **Query Params**: `page`, `limit`, `documentType` (optional)

---

### 4. Get Doctor's Assigned Appointment Documents

`GET /api/medical-documents/doctor/my`

- **Access**: `DOCTOR`
- **Query Params**: `page`, `limit`, `documentType` (optional)

---

### 5. Get Single Document Metadata

`GET /api/medical-documents/:id`

- **Access**: `PATIENT` (owner) or `DOCTOR` (assigned)

---

### 6. Get Temporary Authorized Access URL

`GET /api/medical-documents/:id/access`

- **Access**: `PATIENT` (owner) or `DOCTOR` (assigned)
- **Query Params**: `download=true` (optional, sets Content-Disposition attachment)

Generates a short-lived signed Cloudinary download URL (`expiresInSeconds: 300`).

**Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "id": "664f...",
    "originalFilename": "blood-report.pdf",
    "mimeType": "application/pdf",
    "format": "pdf",
    "expiresAt": "2026-11-30T09:20:00.000Z",
    "expiresInSeconds": 300,
    "url": "https://api.cloudinary.com/v1_1/..."
  }
}
```

---

### 7. Delete Document

`DELETE /api/medical-documents/:id`

- **Access**: Original uploader (`uploadedBy === req.user.id`)

Removes the asset from Cloudinary and deletes the MongoDB metadata record.

---

## Common Error Codes

| Status | Meaning |
|---|---|
| `400` | Invalid ID, unsupported file format, magic-byte mismatch, empty file, >10 MB file, or disallowed appointment status |
| `401` | Missing or invalid JWT token |
| `403` | Incomplete profile, unauthorized role (e.g. `ADMIN`), disallowed `documentType` for role, or non-owner access |
| `404` | Appointment or MedicalDocument not found |
