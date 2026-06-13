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
│   ├── ui/          # Composants atomiques réutilisables
│   └── shared/      # Composants métier partagés
├── features/
│   ├── auth/        # components/, hooks/, services/, store/
│   ├── patient/     # components/, hooks/, services/, pages/
│   ├── doctor/
│   ├── nurse/
│   └── admin/
├── hooks/           # Hooks globaux
├── lib/
│   ├── axios.ts     ✅ FAIT
│   ├── api.helpers.ts ✅ FAIT
│   └── echo.ts      ← À faire (WebSockets)
├── router/          # index.tsx, ProtectedRoute.tsx, routes.ts
├── stores/          # authStore.ts, themeStore.ts
├── styles/
│   └── index.css    ✅ FAIT (tokens Tailwind v4)
├── types/           ✅ FAIT (7 fichiers)
└── utils/           # validators.ts, formatters.ts, cn.ts
```

---

## ✅ Ce Qui Est FAIT

### Setup & Config
- [x] Projet Vite + React + TypeScript initialisé
- [x] Tailwind v4 configuré avec `@tailwindcss/vite`
- [x] Tokens design Sehha dans `@theme {}`
- [x] Alias `@/` → `src/` dans `vite.config.ts` et `tsconfig.json`
- [x] Structure Feature-Sliced créée (tous les dossiers)
- [x] Proxy backend dans `vite.config.ts` → `http://localhost:8000`
- [x] Fichier `.env` créé (`VITE_API_URL`, `VITE_REVERB_HOST`, etc.)
- [x] Projet Expo mobile initialisé avec dépendances

### Types TypeScript (`src/types/`)
- [x] `api.types.ts` — ApiResponse, PaginatedResponse, pagination cursor-based
- [x] `user.types.ts` — Patient, Caregiver, Admin + payloads Auth complets
- [x] `triage.types.ts` — TriageScore P1-P4, chatbot 5 étapes, TriageResult
- [x] `appointment.types.ts` — Appointment, slots, création RDV
- [x] `dme.types.ts` — Vitaux, Consultations, Ordonnances, OCR
- [x] `admin.types.ts` — CRUD admin, équipements, KPIs, capacité lits
- [x] `websocket.types.ts` — Tous les canaux Reverb (patient, triage, doctor, beds, equipment)
- [x] `index.ts` — Export centralisé

### Service Axios (`src/lib/`)
- [x] `axios.ts` — Instance unique, `withCredentials: true`, timeout 15s
  - Intercepteur requêtes : inject token Bearer (`Authorization`)
  - Intercepteur réponses : 401→logout, 403→forbidden, 429→ratelimit, 503→unavailable
  - Helpers token mémoire : `setStoredToken`, `getStoredToken`, `clearStoredToken`
- [x] `api.helpers.ts` — `get<T>`, `post<T>`, `put<T>`, `del<T>`, `postForm<T>`, `extractValidationErrors`

---

## 🔄 Ce Qui Reste À Faire (dans l'ordre)

### Phase 1 — Fondations (IMMÉDIAT)
- [ ] **Store Zustand Auth** (`src/stores/authStore.ts`)
  - State : `user`, `token`, `isAuthenticated`, `isLoading`
  - Actions : `login`, `logout`, `setUser`
  - Persist avec middleware Zustand
- [ ] **ProtectedRoute** (`src/router/ProtectedRoute.tsx`)
  - Garde RBAC par rôle (`patient` | `medecin` | `infirmier` | `admin`)
- [ ] **Router** (`src/router/index.tsx`)
  - Routes publiques : `/login`, `/register/patient`, `/register/professional`
  - Routes protégées par rôle

### Phase 2 — Auth (Priorité Haute)
- [ ] **Page Login** (`features/auth/`)
  - Switch Patient / Soignant
  - Formulaire email + password
  - Flow OTP 2FA soignant (6 champs individuels + timer 5min)
  - Gestion erreurs : 401, 403, 422, 429
- [ ] **Inscription Patient** — stepper 3 étapes
  - Étape 1 : Identité (CIN, email, phone, password)
  - Étape 2 : Données médicales (groupe sanguin, allergies, antécédents)
  - Étape 3 : Vérification OTP email
  - Validation CIN marocain : `/^[A-Z]{1,2}[0-9]{6,7}$/i`
- [ ] **Inscription Soignant** — stepper 3 étapes
  - Upload diplôme (PDF/JPG/PNG, max 10Mo) via `postForm`
  - Écran "En attente de validation"

### Phase 3 — Patient
- [ ] Accueil patient (widget IA, prochain RDV, accès rapides)
- [ ] Chatbot triage 5 étapes (`features/patient/pages/TriagePage`)
- [ ] Prise de RDV (calendrier + créneaux)
- [ ] Documents + OCR
- [ ] Paramètres

### Phase 4 — Médecin
- [ ] Dashboard (KPIs, file d'attente WebSocket, agenda)
- [ ] DME complet 5 onglets
- [ ] Assistant vocal (enregistrement WEBM → `/speech-to-text` → ordonnance)
- [ ] Prescription PDF + QR code (HMAC-SHA256)

### Phase 5 — Admin
- [ ] Gestion utilisateurs (CRUD, rôles, soft-delete)
- [ ] Validation soignants en attente
- [ ] Gestion équipements

### Phase 6 — Infirmier
- [ ] Capacité lits par service (barres de progression)
- [ ] File de triage (validation scores IA < 0.70)
- [ ] Alertes P1 (toast/modal temps réel)

### Phase 7 — WebSockets & Intégration
- [ ] `src/lib/echo.ts` — Configuration Laravel Echo + Reverb
- [ ] Hook `useWebSocket` — abonnement aux canaux
- [ ] Tests flux complets bout en bout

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

1. **Tailwind v4** — Ne jamais créer `tailwind.config.js`. Tout est dans `@theme {}` du CSS.
2. **Cookies HttpOnly** (web) — `withCredentials: true` dans Axios, le cookie est géré automatiquement par le navigateur.
3. **Token mémoire** (web) — Stocké dans `_memoryToken` (variable JS). Perdu au refresh → prévoir refetch `/auth/me` au démarrage.
4. **Pagination cursor-based** — Les en-têtes `Link` et `X-Has-Next-Page` sont dans `response.headers`, pas dans `response.data`.
5. **2FA obligatoire** — Médecins, infirmiers et admins doivent valider un OTP email après login. Patients = connexion directe.
6. **Score IA < 0.70** — Déclenche validation manuelle par l'infirmier.
7. **Score P1** — Déclenche alerte immédiate SMS + email + WebSocket.

---

## 🚀 Prochaine Action Immédiate

**Créer le Store Zustand Auth** dans `src/stores/authStore.ts` :
- Gère l'état de l'utilisateur connecté
- Écoute l'événement `auth:logout` dispatché par l'intercepteur Axios
- Persiste l'état (refresh de page)
- Expose les actions `login`, `logout`, `setUser`, `setToken`

