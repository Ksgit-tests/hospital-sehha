# Documentation API — Sehha Hospital Platform

> Ce document décrit **tous les endpoints** que le frontend Sehha attend du backend.
> Base URL : `http://localhost:8000/api/v1`
> Format : JSON — `Content-Type: application/json` (sauf `multipart/form-data` pour uploads)
> Auth : Cookie HttpOnly (web) ou `Authorization: Bearer <token>` (mobile)

---

## 1. Authentification — `/api/v1/auth/*`

### POST /api/v1/auth/login
Connexion patient ou soignant.

```json
// Request
{ "email": "patient@sehha.ma", "password": "password", "remember": true }

// Response — Patient (succès direct)
{ "success": true, "token": "jwt...", "user": { ...User }, "otp_required": false }

// Response — Soignant (2FA requis)
{ "success": true, "otp_required": true, "message": "OTP envoyé à votre email", "email": "dr...@mail.com" }

// Errors
401 → { "message": "Identifiants incorrects" }
403 → { "message": "Compte en attente de validation" }
429 → { "message": "Trop de tentatives" }
```

### POST /api/v1/auth/otp/verify
Validation du code OTP (2FA soignant ou vérification email).

```json
// Request
{ "otp": "123456", "email": "dr.benali@clinique.ma" }

// Response — Login complet avec utilisateur et token
{ "success": true, "token": "jwt...", "user": { ...User } }
```

### POST /api/v1/auth/otp/request
Demander un nouveau code OTP.

```json
// Request
{}
```

### GET /api/v1/auth/me
Retourne l'utilisateur connecté.

```json
// Response
{
  "uuid": "...", "firstName": "...", "lastName": "...", "email": "...",
  "phone": "06...", "role": "patient|medecin|infirmier|admin",
  "status": "active|pending|rejected",
  "createdAt": "2025-01-01T00:00:00Z", "updatedAt": "..."
}
```

Pour un `patient`, ajouter : `cin`, `weight`, `height`, `bloodGroup`, `allergies`, `medicalHistory`.
Pour un `medecin|infirmier` (Caregiver), ajouter : `specialty`, `yearsExperience`, `hospital`, `cin`.

### POST /api/v1/auth/logout
Déconnexion (invalide la session côté serveur).

```json
// Request
{}
```

### POST /api/v1/auth/register
Inscription patient (3 étapes).

```json
// Request
{
  "firstName": "Youssef", "lastName": "Alami",
  "cin": "AB123456", "email": "youssef@example.com",
  "phone": "0612345678", "password": "password",
  "password_confirmation": "password",
  "weight": 70, "height": 175,
  "bloodGroup": "A+", "allergies": ["Pénicilline"],
  "medicalHistory": "Diabète type 2"
}

// Response
{ "message": "Inscription réussie. Vérifiez votre email." }
```

### POST /api/v1/auth/register/professional
Inscription professionnel de santé (3 étapes, multipart).

```json
// Request — Content-Type: multipart/form-data
// Champs : firstName, lastName, cin, email, phone, password, password_confirmation, role (medecin|infirmier), specialty, yearsExperience, hospital (optionnel)
// Fichier : diploma (PDF/JPG/PNG, max 10 Mo)

// Response
{ "message": "Demande soumise. Validation sous 24-48h." }
```

### POST /api/v1/auth/password/reset
Demande de réinitialisation de mot de passe.

```json
// Request
{ "email": "user@example.com" }

// Response
{ "message": "Email envoyé si le compte existe" }
```

### POST /api/v1/auth/password/change
Changement de mot de passe (docteur connecté).

```json
// Request
{ "oldPassword": "...", "newPassword": "...", "confirmPassword": "..." }
```

### PUT /api/v1/auth/me
Mise à jour du profil utilisateur (utilisé par le médecin).

```json
// Request
{ "firstName": "...", "lastName": "...", "email": "...", "phone": "...", "specialty": "..." }
```

---

## 2. Patient — `/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/triage`, `/api/v1/documents`

### GET /api/v1/doctors
Liste des médecins disponibles (pour prise de RDV).

```json
// Response : Caregiver[]
[{ "uuid": "...", "firstName": "Dr. Marc", "lastName": "Lefebvre", "specialty": "Cardiologue", "yearsExperience": 15, "hospital": "CHU Ibn Sina" }]
```

### GET /api/v1/appointments
Liste des rendez-vous du patient connecté.

```
Query params : status (upcoming|completed|cancelled|no_show), limit, cursor
```

```json
// Response : Appointment[]
[{
  "uuid": "...", "patientUuid": "...", "doctorUuid": "...",
  "doctorName": "Dr. Marc Lefebvre", "specialty": "Cardiologie",
  "datetime": "2025-06-15T14:30:00Z", "location": "Salle 3, CHU Ibn Sina",
  "status": "upcoming", "waitMinutes": 4, "notes": "...", "createdAt": "..."
}]
```

### GET /api/v1/appointments/slots
Créneaux disponibles pour un médecin.

```json
// Query : ?doctorUuid=...&date=2025-06-15
// Response : AppointmentSlot[]
[{ "datetime": "2025-06-15T09:00:00Z", "doctorUuid": "...", "doctorName": "Dr. Marc Lefebvre", "specialty": "Cardiologie", "available": true }]
```

### POST /api/v1/appointments
Créer un rendez-vous.

```json
// Request
{ "doctorUuid": "...", "datetime": "2025-06-15T14:30:00Z", "notes": "Suivi annuel" }

// Response : Appointment
```

### POST /api/v1/appointments/{uuid}/cancel
Annuler un rendez-vous.

### POST /api/v1/triage
Soumettre un triage IA (5 étapes chatbot).

```json
// Request
{ "patientUuid": "...", "symptoms": ["fièvre", "toux"], "additionalInfo": "..." }

// Response
{ "success": true, "data": { "uuid": "...", "score": "P2", "confidence": 0.85, "symptoms": [...], "recommendation": "...", "status": "pending" }, "alertTriggered": false }
```

### GET /api/v1/triage/{uuid}
Récupérer un résultat de triage.

```json
// Response : TriageResult
```

### GET /api/v1/documents
Documents du patient connecté.

```json
// Response : MedicalDocument[]
[{ "uuid": "...", "patientUuid": "...", "title": "Ordonnance", "type": "prescription", "fileUrl": "/storage/...", "status": "validé", "uploadedAt": "..." }]
```

### POST /api/v1/ocr/scan
Upload de document (multipart).

```json
// Request — Content-Type: multipart/form-data
// Champs : file, patientUuid (optionnel)
```

---

## 3. Docteur — `/api/v1/doctor/*`, `/api/v1/patients/**`

### GET /api/v1/doctor/queue
File d'attente du médecin connecté.

```json
// Response : DoctorQueueItem[]
[{ "uuid": "...", "name": "Jean Dupont", "age": 45, "reason": "Douleurs thoraciques", "waitMinutes": 4, "score": "P1", "initials": "JD" }]
```

### POST /api/v1/doctor/queue/{patientUuid}/take-charge
Prendre en charge un patient dans la file.

### GET /api/v1/doctor/agenda
Agenda du médecin connecté.

```json
// Query : ?date=2025-06-15
// Response : AgendaSlot[]
[{ "uuid": "...", "time": "14:30", "title": "Consultation", "patient": "Léa Durand", "type": "consultation", "color": "#004e47" }]
```

### POST /api/v1/doctor/agenda
Ajouter un créneau à l'agenda.

```json
// Request
{ "date": "2025-06-15", "startTime": "09:00", "endTime": "10:00", "type": "consultation" }
```

### GET /api/v1/doctor/dashboard/kpi
KPIs du dashboard médecin.

```json
// Response : DoctorDashboardKPI[]
[{ "label": "RDV du jour", "value": 12, "icon": "event_note", "color": "primary" }]
```

### GET /api/v1/patients/{uuid}/dme
Dossier Médical Électronique complet.

```json
// Response : PatientDME
{
  "patient": { ...Patient },
  "vitals": [ { "uuid": "...", "bloodPressure": "120/80", "heartRate": 72, "temperature": 36.7 } ],
  "consultations": [ { "uuid": "...", "doctorName": "Dr. Martin", "diagnosis": "Hypertension", "consultedAt": "..." } ],
  "prescriptions": [ { "uuid": "...", "doctorName": "Dr. Sehha", "medications": [...], "issuedAt": "...", "expiresAt": "..." } ],
  "documents": [ { ...MedicalDocument } ],
  "allergies": ["Pénicilline", "Arachides"],
  "medicalHistory": "Asthme modéré, Hyperthyroïdie"
}
```

### GET /api/v1/patients/{uuid}/vitals
Signes vitaux d'un patient.

### POST /api/v1/patients/{uuid}/vitals
Ajouter des signes vitaux.

```json
// Request
{ "bloodPressure": "120/80", "heartRate": 72, "temperature": 36.7, "oxygenSat": 98, "weight": 62, "height": 168 }
```

### GET /api/v1/patients/{uuid}/consultations
Consultations d'un patient.

### POST /api/v1/patients/{uuid}/consultations
Créer une consultation.

```json
// Request
{ "type": "general", "reason": "Douleurs thoraciques", "notes": "Patient stable" }
```

### GET /api/v1/prescriptions
Liste des prescriptions.

```json
// Query : ?patientUuid=...
```

### POST /api/v1/prescriptions
Créer une prescription.

```json
// Request
{ "patientUuid": "...", "transcriptionText": "...", "medications": [{ "name": "Ventoline", "dosage": "100µg", "frequency": "2x/jour", "duration": "7 jours" }] }
```

### GET /api/v1/patients/{uuid}/documents
Documents d'un patient (vue médecin).

### POST /api/v1/ocr/scan
Scan OCR de document (multipart, voir plus haut).

---

## 4. Infirmier — `/api/v1/triage/*`, `/api/v1/beds/*`, `/api/v1/nurse/**`

### GET /api/v1/triage/queue
File d'attente triage (vue infirmier).

```json
// Response : TriageQueueItem[]
[{ "uuid": "...", "patient": { "uuid": "...", "firstName": "Sophie", "lastName": "Robert" }, "score": "P2", "confidence": 0.82, "status": "pending", "createdAt": "...", "waitMinutes": 15 }]
```

### GET /api/v1/triage/{uuid}
Détail d'un triage.

### PUT /api/v1/triage/{uuid}/validate
Valider ou réorienter un triage.

```json
// Request
{ "approved": true, "score": "P2", "notes": "Confirmation infirmier" }
```

### GET /api/v1/beds/capacity
Capacité des lits par service.

```json
// Response : BedCapacity[]
[{ "service": "Cardiologie", "totalBeds": 20, "occupiedBeds": 15, "availableBeds": 5, "occupancyRate": 0.75 }]
```

### GET /api/v1/nurse/dashboard/kpi
KPIs du dashboard infirmier.

```json
// Response : NurseDashboardKPI[]
[{ "label": "Patients en attente", "value": 8, "icon": "hourglass_empty", "color": "secondary" }]
```

---

## 5. Admin — `/api/v1/admin/*`

### GET /api/v1/admin/users
Liste paginée des utilisateurs.

```json
// Query : ?search=...&role=medecin&status=pending&cursor=...&limit=20
// Response : User[]
```

### GET /api/v1/admin/users/{uuid}
Détail d'un utilisateur.

### POST /api/v1/admin/users
Créer un utilisateur (admin).

```json
// Request
{ "firstName": "...", "lastName": "...", "email": "...", "role": "medecin", "service": "Cardiologie" }
```

### PUT /api/v1/admin/users/{uuid}
Modifier un utilisateur.

```json
// Request
{ "role": "infirmier", "service": "Urgences", "status": "active" }
```

### PUT /api/v1/admin/users/{uuid}/validate
Valider ou rejeter un soignant auto-inscrit.

```json
// Request
{ "approved": true, "reason": "Diplôme vérifié" }
```

### DELETE /api/v1/admin/users/{uuid}
Supprimer un utilisateur.

### GET /api/v1/admin/dashboard/kpi
KPIs du dashboard admin.

```json
// Response : DashboardKPI[]
[{ "label": "Utilisateurs Total", "value": 1284, "trend": "up", "color": "primary" }]
```

### GET /api/v1/admin/patients
Liste des patients (admin).

```json
// Query : ?search=...
// Response : Patient[]
[{ "uuid": "...", "firstName": "Sophie", "lastName": "Laurent", "email": "...", "phone": "...", "role": "patient", "status": "active", "weight": 62, "bloodGroup": "A+", ... }]
```
> **Note** : Idéalement, ajouter un endpoint `GET /api/v1/admin/patients/{uuid}/dme` pour le DME admin.

### GET /api/v1/admin/equipment
Liste des équipements.

```json
// Response : Equipment[]
[{ "id": 1, "name": "Scanner IRM", "type": "Imagerie", "service": "Radiologie", "status": "available", "lastMaintenance": "2025-01-15T00:00:00Z" }]
```

### PUT /api/v1/admin/equipment/{id}
Modifier un équipement.

```json
// Request
{ "name": "...", "type": "...", "service": "...", "status": "maintenance", "notes": "..." }
```

---

## 6. WebSockets — Laravel Reverb / Echo

Le frontend utilise `laravel-echo` + `pusher-js` pour les canaux suivants :

| Canal | Événement | Usage |
|-------|-----------|-------|
| `private-patient.{uuid}` | `triage_result`, `appointment_reminder`, `prescription_ready` | Notifications patient |
| `triage.queue` | `new_patient`, `patient_validated`, `patient_removed` | File triage temps réel |
| `triage.p1.alert` | Score P1 avec infos patient | Alerte urgence vitale |
| `private-doctor.{uuid}.agenda` | `new_appointment`, `appointment_cancelled` | Agenda médecin |
| `beds.capacity` | Stats par service | Capacité lits live |
| `equipment.alert` | `maintenance_due`, `broken` | Alertes équipement |

---

## 7. Conventions de réponse API

```json
// Succès (200/201)
{ "success": true, "data": { ... }, "message": "..." }

// Erreur validation (422)
{ "success": false, "message": "Données invalides", "errors": { "email": ["L'email est requis."] } }

// Erreur générique (4xx/5xx)
{ "success": false, "message": "..." }
```

### Enveloppe API
Toutes les réponses sont wrappées dans `ApiResponse<T>` :
```typescript
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}
```

### Authentification
- **Web** : Cookie HttpOnly (`laravel_session`), géré automatiquement par Laravel Sanctum — pas de header manuel.
- **Mobile** : Token Bearer envoyé via `Authorization: Bearer <token>`.
- Le token est stocké en mémoire côté frontend et synchronisé via l'intercepteur Axios.

### Pagination cursor-based
```json
// Headers
{ "Link": "</api/v1/admin/users?cursor=abc>; rel=\"next\"", "X-Has-Next-Page": "true" }

// Response body
{ "data": [...], "meta": { "current_page": 1, "total": 50 } }
```

---

## 8. Types principaux (résumé)

```typescript
type UserRole = "patient" | "medecin" | "infirmier" | "admin";
type AccountStatus = "pending" | "active" | "rejected" | "inactive";
type TriageScore = "P1" | "P2" | "P3" | "P4";
type AppointmentStatus = "upcoming" | "completed" | "cancelled" | "no_show";
type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-" | "AS";

interface User {
  uuid: string; firstName: string; lastName: string; email: string;
  phone: string; role: UserRole; status: AccountStatus;
  avatarUrl?: string; createdAt: string; updatedAt: string;
}

interface Patient extends User {
  role: "patient"; cin: string; weight?: number; height?: number;
  bloodGroup?: BloodGroup; allergies?: string[]; medicalHistory?: string;
}

interface Caregiver extends User {
  role: "medecin" | "infirmier"; specialty?: string;
  yearsExperience?: number; hospital?: string; cin?: string;
}
```

---

## 9. Notes complémentaires

- **CORS** : Autoriser `http://localhost:3000` en dev.
- **Timeout** : Le frontend attend 15s max par requête.
- **Laravel Sanctum** : Utilisé pour l'auth web (cookie) + API tokens (mobile).
- **Multipart** : Les uploads de fichiers (diplôme, OCR) utilisent `Content-Type: multipart/form-data`.
- **Codes HTTP** : 401 → logout auto, 403 → redirection validation, 422 → erreurs champ, 429 → rate limit toast, 503 → service indisponible.
