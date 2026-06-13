# 🏥 SEHHA — Contexte Projet & État d'Avancement

> **Utilisation** : Colle ce fichier en début de nouvelle conversation pour reprendre exactement où on s'est arrêtés.

---

## 📋 Contexte Global

**Projet** : Sehha — Plateforme IA Hospitalière Intégrée  
**Événement** : Hackathon (Youth Nexus Cyber AI Challenge — ENSA Kénitra)  
**Rôle dev** : Frontend uniquement (React Web + React Native Mobile)  
**Équipe** : 5 devs — 2 backend (Laravel), 2 frontend, 1 IA/triage  
**OS dev** : Windows

---

## 🛠️ Stack Technique

### Web (`sehha-web/`)
- React 18 + Vite + TypeScript
- **Tailwind CSS v4** (config via `@theme {}` dans le CSS — PAS de `tailwind.config.js`)
- Zustand (state management)
- React Query (@tanstack/react-query)
- Axios
- React Router DOM
- Laravel Echo + pusher-js (WebSockets)
- React Hook Form + Zod
- Recharts, date-fns, react-hot-toast

### Mobile (`sehha-mobile/`)
- Expo + React Native + TypeScript
- React Navigation (stack + bottom tabs)
- Axios, Zustand, React Query
- expo-secure-store (tokens), expo-av (audio), expo-document-picker

---

## 🎨 Design System (tokens Tailwind v4)

Défini dans `src/index.css` via `@theme {}` :

```css
--color-primary: #004e47
--color-primary-container: #00685f
--color-background: #fff8f5
--color-p1: #b90538   /* Triage P1 Rouge */
--color-p2: #f97316   /* Triage P2 Orange */
--color-p3: #eab308   /* Triage P3 Jaune */
--color-p4: #22c55e   /* Triage P4 Vert */
--color-danger: #b90538
--font-sans: "Inter", system-ui, sans-serif
```

Classes Tailwind disponibles : `bg-primary`, `bg-p1`, `bg-p2`, `bg-p3`, `bg-p4`, `text-primary`, `bg-background`, etc.

---

## 📁 Structure des Dossiers

```
sehha-web/src/
├── assets/
├── components/
│   ├── ui/
│   └── shared/
│       ├── PagePlaceholder.tsx  ✅
│       └── NotFound.tsx         ✅
├── features/
│   ├── auth/
│   │   ├── services/
│   │   │   └── auth.api.ts      ✅ FAIT
│   │   ├── hooks/
│   │   │   └── useLogin.ts      ✅ FAIT
│   │   └── pages/
│   │       ├── LoginPage.tsx              ✅ FAIT
│   │       ├── OtpPage.tsx                ✅ FAIT
│   │       ├── RegisterPatientPage.tsx    ✅ FAIT
│   │       └── RegisterProfessionalPage.tsx ✅ FAIT
│   ├── patient/     # stubs ✅
│   ├── doctor/      # stubs ✅
│   ├── nurse/       # stubs ✅
│   └── admin/       # stubs ✅
├── hooks/
│   └── useAuthListener.ts  ✅
├── lib/
│   ├── axios.ts        ✅
│   └── api.helpers.ts  ✅
├── router/
│   ├── index.tsx          ✅
│   ├── ProtectedRoute.tsx ✅
│   └── routes.ts          ✅
├── stores/
│   └── authStore.ts  ✅
├── styles/
│   └── index.css     ✅
├── types/            ✅ (7 fichiers)
└── App.tsx           ✅
```

---

## ✅ Ce Qui Est FAIT

### Setup & Config
- [x] Projet Vite + React + TypeScript initialisé
- [x] Tailwind v4 configuré avec `@tailwindcss/vite`
- [x] Tokens design dans `@theme {}`
- [x] Alias `@/` → `src/`
- [x] Structure Feature-Sliced complète
- [x] Proxy backend → `http://localhost:8000`
- [x] `.env` configuré
- [x] Projet Expo mobile initialisé

### Types TypeScript
- [x] `api.types.ts`, `user.types.ts`, `triage.types.ts`, `appointment.types.ts`
- [x] `dme.types.ts`, `admin.types.ts`, `websocket.types.ts`, `index.ts`

### Lib
- [x] `axios.ts` — instance, intercepteurs, helpers token mémoire
- [x] `api.helpers.ts` — get/post/put/del/postForm/extractValidationErrors

### Auth (Phase 2 COMPLÈTE ✅)
- [x] `authStore.ts` — Zustand persist, login/verifyOtp/logout/hydrate, needsOtp
- [x] `useAuthListener.ts` — écoute `auth:logout` et `auth:forbidden`
- [x] `auth.api.ts` — service : login, verifyOtp, requestOtp, me, logout, registerPatient, registerProfessional, verifyEmailOtp
- [x] `useLogin.ts` — hook : submit, isLoading, errorCode, errorMessage, clearError
- [x] `LoginPage.tsx` — split Patient/Soignant, RHF+Zod, erreurs 401/403/422/429/503, spinner
- [x] `OtpPage.tsx` — 6 champs individuels, timer 5min, auto-submit, paste, renvoi, erreurs
- [x] `RegisterPatientPage.tsx` — stepper 3 étapes : identité (CIN marocain) + médical + OTP email
- [x] `RegisterProfessionalPage.tsx` — stepper 3 étapes : infos pro (rôle/INPE/spécialité) + upload diplôme drag&drop (PDF/JPG/PNG 10Mo) + écran attente validation

### Router & Navigation
- [x] `routes.ts` — constantes typées
- [x] `ProtectedRoute.tsx` — RBAC par rôle + redirect needsOtp vers /auth/otp
- [x] `router/index.tsx` — lazy loading + Suspense, routes publiques + 4 rôles

### App.tsx
- [x] Branché Router + QueryClient + Toaster + AuthListener + hydrate au démarrage

---

## 🔄 Ce Qui Reste À Faire (dans l'ordre)

### Phase 3 — Patient (PRIORITÉ SUIVANTE)
- [ ] **Layout patient** (`features/patient/components/PatientLayout.tsx`)
  - Sidebar ou bottom nav selon viewport
  - Liens : Accueil, Triage IA, Rendez-vous, Documents, Paramètres
- [ ] **Accueil patient** (`features/patient/pages/PatientHomePage.tsx`)
  - Widget IA (bouton "Démarrer le triage")
  - Prochain RDV (GET /api/v1/appointments)
  - Accès rapides : Triage, RDV, Documents
- [ ] **Chatbot triage** (`features/patient/pages/TriagePage.tsx`)
  - 5 étapes : Symptômes → Durée → Intensité → Contexte → Confirmation
  - POST /api/v1/triage → afficher score P1/P2/P3/P4 avec couleur
  - TriageScore type déjà dans `triage.types.ts`
- [ ] **Prise de RDV** (`features/patient/pages/AppointmentsPage.tsx`)
  - Calendrier (date picker) → créneaux dispo (GET /api/v1/appointments/slots)
  - POST /api/v1/appointments → confirmation
  - Liste RDV existants + annulation
- [ ] **Documents** (`features/patient/pages/DocumentsPage.tsx`)
  - Upload ordonnance → OCR (POST /api/v1/ocr/scan)
  - Liste ordonnances + PDF viewer
- [ ] **Paramètres** (`features/patient/pages/PatientSettingsPage.tsx`)

### Phase 4 — Médecin
- [ ] Layout médecin + Dashboard (KPIs, file d'attente WS, agenda)
- [ ] DME 5 onglets (Vitaux, Consultations, Ordonnances, Allergies, Antécédents)
- [ ] Assistant vocal (WEBM → /speech-to-text → ordonnance)
- [ ] Prescription PDF + QR code HMAC-SHA256

### Phase 5 — Admin
- [ ] CRUD utilisateurs + rôles + soft-delete
- [ ] Validation soignants en attente
- [ ] Gestion équipements

### Phase 6 — Infirmier
- [ ] Capacité lits par service (barres de progression)
- [ ] File de triage (validation scores IA < 0.70)
- [ ] Alertes P1 temps réel (toast/modal)

### Phase 7 — WebSockets
- [ ] `src/lib/echo.ts` — Laravel Echo + Reverb
- [ ] Hook `useWebSocket`
- [ ] Tests flux complets

---

## 🔗 Endpoints Backend Clés

```
Auth
  POST /api/v1/auth/login
  POST /api/v1/auth/otp/verify
  POST /api/v1/auth/otp/request
  POST /api/v1/auth/register
  POST /api/v1/auth/register/professional
  GET  /api/v1/auth/me
  POST /api/v1/auth/logout

Triage
  POST /api/v1/triage
  GET  /api/v1/triage/queue
  PUT  /api/v1/triage/{uuid}/validate

Rendez-vous
  GET  /api/v1/appointments/slots
  POST /api/v1/appointments
  GET  /api/v1/appointments
  DELETE /api/v1/appointments/{uuid}

DME
  GET  /api/v1/patients/{uuid}/dme
  GET  /api/v1/patients/{uuid}/vitals
  POST /api/v1/patients/{uuid}/vitals
  POST /api/v1/ocr/scan
  POST /api/v1/prescriptions
  GET  /api/v1/prescriptions/{uuid}/pdf

Admin
  GET  /api/v1/admin/users
  POST /api/v1/admin/users
  PUT  /api/v1/admin/users/{uuid}
  DELETE /api/v1/admin/users/{uuid}
  PUT  /api/v1/admin/users/{uuid}/validate
  GET  /api/v1/admin/equipment
```

### WebSocket Canaux (Laravel Reverb)
```
private-patient.{uuid}       → notifications patient
triage.queue                  → file triage temps réel
triage.p1.alert               → alertes P1 urgentes
private-doctor.{uuid}.agenda  → agenda médecin
beds.capacity                 → capacité lits
equipment.alert               → alertes équipement
```

---

## ⚠️ Points d'Attention

1. **Tailwind v4** — Ne jamais créer `tailwind.config.js`. Tout dans `@theme {}`.
2. **Noms couleurs** — `bg-p1`, `bg-p2` (pas `bg-triage-p1`).
3. **Cookies HttpOnly** — `withCredentials: true` dans Axios.
4. **Token mémoire** — `_memoryToken` perdu au refresh → `hydrate()` dans `main.tsx` revalide via `/auth/me`.
5. **Pagination cursor-based** — headers `Link` et `X-Has-Next-Page`, pas dans `response.data`.
6. **2FA** — Soignants uniquement. Flow : login → `needsOtp: true` → `/auth/otp` → `verifyOtp` → dashboard.
7. **Score IA < 0.70** → validation manuelle infirmier.
8. **Score P1** → alerte immédiate SMS + email + WebSocket.
9. **CIN marocain** — regex : `/^[A-Z]{1,2}[0-9]{6,7}$/i`
10. **Upload diplôme** — multipart via `postForm`, max 10Mo, PDF/JPG/PNG.

---

## 🚀 Prochaine Action Immédiate

**Phase 3 — Layout patient + Accueil patient** :

1. `features/patient/components/PatientLayout.tsx`
   - Sidebar responsive (desktop) + bottom nav (mobile)
   - Avatar + nom utilisateur depuis `useAuthStore`
   - Lien logout
2. `features/patient/pages/PatientHomePage.tsx`
   - Widget triage IA (card avec bouton CTA)
   - Prochain RDV (useQuery sur GET /api/v1/appointments)
   - 4 accès rapides : Triage, RDV, Documents, Paramètres
