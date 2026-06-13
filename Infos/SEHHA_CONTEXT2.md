# 🏥 SEHHA — Contexte Projet & État d'Avancement (Mise à Jour Phase 1-2)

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
- React 18 + Vite 8 + TypeScript 6 (strict: `verbatimModuleSyntax`, `erasableSyntaxOnly`)
- **Tailwind CSS v4** (config via `@theme {}` dans le CSS — PAS de `tailwind.config.js`)
- Zustand (state management) avec middleware persist
- React Query (@tanstack/react-query v6)
- Axios (intercepteurs 401/403/429/503 → events DOM)
- React Router DOM v7 (lazy loading + nested layouts `<Outlet />`)
- Laravel Echo + Reverb (WebSockets — stub)
- React Hook Form + Zod v4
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
--color-on-primary-container: #ffffff
--color-surface: #fff8f5
--color-surface-container-low: #fff2ed
--color-surface-container-high: #fce8e1
--color-on-surface-variant: #52443d
--color-background: #fff8f5
--color-tertiary: #4a5a6b
--color-error-container: #ffe0db
--color-on-error-container: #93000a
--color-p1: #b90538
--color-p2: #f97316
--color-p3: #eab308
--color-p4: #22c55e
--color-danger: #b90538
--font-sans: "Inter", system-ui, sans-serif
--shadow-card: 0 2px 8px rgba(0,0,0,0.08)
--animate-pulse-coral: pulse-coral 2s infinite
--spacing-card-gap: 1.25rem
--spacing-gutter-desktop: 2rem
```

Classes Tailwind disponibles : `bg-primary`, `bg-p1`–`bg-p4`, `text-primary`, `bg-background`, `bg-surface-container-low`, `text-on-surface-variant`, `shadow-card`, `animate-pulse-coral`.

---

## 📁 Structure des Dossiers (Mise à Jour)

```
sehha-web/src/
├── components/
│   ├── layouts/
│   │   ├── PatientLayout.tsx   ✅ — Sidebar + bottom nav + Outlet
│   │   ├── DoctorLayout.tsx    ✅ — Sidebar simplifiée + Outlet
│   │   ├── NurseLayout.tsx     ✅ — Sidebar 3 items + Outlet
│   │   └── AdminLayout.tsx     ✅ — Sidebar 2 items + Outlet
│   ├── ui/
│   │   ├── Button.tsx          ✅
│   │   ├── Input.tsx           ✅
│   │   ├── Card.tsx            ✅
│   │   ├── Badge.tsx           ✅
│   │   ├── TriageBadge.tsx     ✅
│   │   ├── Spinner.tsx         ✅
│   │   └── LoadingScreen.tsx   ✅
│   └── shared/
│       ├── PagePlaceholder.tsx ✅
│       └── NotFound.tsx        ✅
├── features/
│   ├── auth/
│   │   ├── services/
│   │   │   └── auth.api.ts        ✅ (login, verifyOtp, me, logout, register, resetPassword)
│   │   ├── hooks/
│   │   │   └── useLogin.ts        ✅ (rewritten: uses authApi, not store)
│   │   └── pages/
│   │       ├── LoginPage.tsx               ✅ (toggle patient/soignant, RHF+Zod)
│   │       ├── OtpPage.tsx                 ✅ (6 inputs, timer, paste, authApi)
│   │       ├── ForgotPasswordPage.tsx       ✅ (email → resetPassword)
│   │       ├── RegisterPatientPage.tsx     ✅ (3-step: identité+médical+OTP)
│   │       └── RegisterProfessionalPage.tsx ✅ (3-step: CIN+spécialité+upload diplôme)
│   ├── patient/
│   │   ├── services/
│   │   │   └── api.ts             ✅ (triage, appointments, documents)
│   │   └── pages/                 ✅ (5 stubs)
│   ├── doctor/
│   │   ├── services/
│   │   │   └── api.ts             ✅ (DME, vitals, consultations, prescriptions, OCR)
│   │   └── pages/                 ✅ (2 stubs)
│   ├── nurse/
│   │   ├── services/
│   │   │   └── api.ts             ✅ (triage queue, beds capacity)
│   │   └── pages/                 ✅ (3 stubs: Home, TriageQueue, Beds)
│   └── admin/
│       ├── services/
│       │   └── api.ts             ✅ (users CRUD, dashboard KPIs, equipment)
│       └── pages/                 ✅ (2 stubs)
├── hooks/
│   ├── useAuthListener.ts    ✅ — écoute auth:logout, auth:forbidden
│   ├── useAuthSession.ts     ✅ — hydrate GET /auth/me au démarrage
│   └── useNetworkErrors.ts   ✅ — toast pour api:ratelimit, api:unavailable
├── lib/
│   ├── axios.ts              ✅ — intercepteurs + events DOM + withCredentials
│   └── api.helpers.ts        ✅ — get/post/put/del/postForm
├── router/
│   ├── index.tsx             ✅ — lazy loading + HomeRedirect + nested layouts
│   ├── ProtectedRoute.tsx    ✅ — RBAC + needsOtp redirect
│   └── routes.ts             ✅ — ROUTES constant (HOME, LOGIN, OTP, FORGOT_PASSWORD, etc.)
├── stores/
│   └── authStore.ts          ✅ — Zustand persist, login/logout/hydrate
├── styles/
│   └── index.css             ✅ — @theme + MD3 tokens + Material Icons
├── types/                    ✅ — 8 fichiers : api, user, triage, appointment, dme, admin, websocket, index
├── utils/
│   ├── cn.ts                 ✅ — tailwind-merge
│   ├── validators.ts         ✅ — CIN marocain, phone Maroc
│   └── formatters.ts         ✅ — date, name, file size
└── App.tsx                   ✅ — useAuthListener + useAuthSession + useNetworkErrors + Toaster + AppRouter
```

---

## ✅ Ce Qui Est FAIT (Mise à Jour)

### Phase 1 — Auth & Services (✅ COMPLÈTE)
- [x] `BrowserRouter` déplacé de `router/index.tsx` → `main.tsx` (évite "hooks outside context")
- [x] Tous les exports de page normalisés en **named** (plus de `export default`)
- [x] 7 stubs remplis (`PagePlaceholder`)
- [x] `@tanstack/react-query` installé + `QueryClientProvider` dans `main.tsx`
- [x] `useLogin.ts` réécrit pour utiliser `authApi` au lieu du store synchrone
- [x] `OtpPage.tsx` réécrit pour utiliser `authApi.verifyOtp` + `location.state.email`
- [x] `auth.api.ts` : `verifyOtp(code, email?)`, `requestOtp()`, `resetPassword(email)` ajoutés
- [x] `RegisterProfessionalPage.tsx` : step 1 avec `cin`, `specialty`, `yearsExperience`, `hospital` + validation Zod

### Phase 2 — Design System & UI (✅ COMPLÈTE)
- [x] 20+ tokens MD3 ajoutés (`--color-surface-container-low`, `--color-on-surface-variant`, `--color-tertiary`, etc.)
- [x] `--shadow-card`, `--animate-pulse-coral`, `--spacing-card-gap`, `--spacing-gutter-desktop`
- [x] Animation `fade-in` et import Material Icons font
- [x] Components UI : `Button`, `Input`, `Card`, `Badge`, `TriageBadge`, `Spinner`, `LoadingScreen`
- [x] Utils : `cn` (tailwind-merge), `validators` (CIN, phone), `formatters` (date, name, file size)
- [x] Barrels exports (`index.ts`) pour `components/ui/` et `utils/`

### Phase 2 — Routing & Navigation (✅ COMPLÈTE)
- [x] Routes ajoutées : `/`, `/auth/otp`, `/auth/forgot-password`, `/auth/waiting-validation`
- [x] `HomeRedirect` — redirige selon `isAuthenticated + user.role` vers le bon dashboard
- [x] `PatientLayout` — sidebar 5 items (Accueil, Triage, RDV, Documents, Paramètres) + bottom nav mobile + `<Outlet />`
- [x] `DoctorLayout` — sidebar (Dashboard) + `<Outlet />`
- [x] `NurseLayout` — sidebar 3 items (Dashboard, File de Triage, Lits) + `<Outlet />`
- [x] `AdminLayout` — sidebar 2 items (Dashboard, Utilisateurs) + `<Outlet />`
- [x] Routes refactorisées en **nested** sous chaque layout (`<Route element={<Layout />}>`)

### Phase 2 — Auth Hydration & Network Events (✅ COMPLÈTE)
- [x] `useAuthSession` — appelle `GET /api/v1/auth/me` silencieusement au montage si `isAuthenticated`
- [x] `useNetworkErrors` — toast pour window events `api:ratelimit` et `api:unavailable`
- [x] `<Toaster />` (react-hot-toast) câblé dans `App.tsx`

### Phase 2 — API Services (✅ COMPLÈTE)
- [x] `features/patient/services/api.ts` — triage, appointments, documents
- [x] `features/doctor/services/api.ts` — DME, vitals, consultations, prescriptions, OCR
- [x] `features/nurse/services/api.ts` — triage queue, beds capacity
- [x] `features/admin/services/api.ts` — users CRUD, dashboard KPIs, equipment

---

## 🔄 Ce Qui Reste À Faire

### Phase 3 — Patient Pages (PROCHAINE PRIORITÉ)
- [ ] PatientHomePage — widget triage IA, prochain RDV, accès rapides
- [ ] TriagePage — chatbot 5 étapes + POST /api/v1/triage + affichage score P1–P4
- [ ] AppointmentsPage — calendrier, créneaux, prise/annulation RDV
- [ ] DocumentsPage — upload OCR, liste PDFs
- [ ] SettingsPage — profil, CIN, santé

### Phase 4 — Médecin
- [ ] DoctorHomePage — KPIs, file d'attente WS, agenda
- [ ] DmePage — 5 onglets (Vitaux, Consultations, Ordonnances, Allergies, Antécédents)
- [ ] Assistant vocal prescription (WEBM → STT → ordonnance)
- [ ] Prescription PDF + QR code HMAC

### Phase 5 — Admin
- [ ] UsersPage — CRUD utilisateurs, validation soignants
- [ ] EquipmentPage — gestion équipements

### Phase 6 — Infirmier
- [ ] TriageQueuePage — file d'attente temps réel (WS), validation scores < 0.70
- [ ] BedsPage — capacité lits par service

### Phase 7 — WebSockets
- [ ] `src/lib/echo.ts` — Laravel Echo + Reverb
- [ ] `useWebSocket` hook
- [ ] Canaux : patient, triage.queue, p1.alert, docteur.agenda, beds.capacity, equipment.alert

---

## 🔗 Endpoints Backend Clés

```
Auth
  POST /api/v1/auth/login
  POST /api/v1/auth/otp/verify
  POST /api/v1/auth/otp/request
  POST /api/v1/auth/register
  POST /api/v1/auth/register/professional
  POST /api/v1/auth/password/reset
  GET  /api/v1/auth/me
  POST /api/v1/auth/logout

Triage
  POST /api/v1/triage
  GET  /api/v1/triage/{uuid}
  GET  /api/v1/triage/queue
  PUT  /api/v1/triage/{uuid}/validate

Rendez-vous
  GET  /api/v1/appointments/slots
  POST /api/v1/appointments
  GET  /api/v1/appointments
  POST /api/v1/appointments/{uuid}/cancel

DME
  GET  /api/v1/patients/{uuid}/dme
  GET  /api/v1/patients/{uuid}/vitals
  POST /api/v1/patients/{uuid}/vitals
  GET  /api/v1/patients/{uuid}/consultations
  GET  /api/v1/patients/{uuid}/documents
  POST /api/v1/ocr/scan
  POST /api/v1/prescriptions
  GET  /api/v1/prescriptions

Admin
  GET  /api/v1/admin/users
  POST /api/v1/admin/users
  PUT  /api/v1/admin/users/{uuid}
  PUT  /api/v1/admin/users/{uuid}/validate
  DELETE /api/v1/admin/users/{uuid}
  GET  /api/v1/admin/dashboard/kpi
  GET  /api/v1/admin/equipment
  PUT  /api/v1/admin/equipment/{id}

Infirmier
  GET  /api/v1/beds/capacity
```

### WebSocket Canaux (Laravel Reverb)
```
private-patient.{uuid}       → notifications patient
triage.queue                 → file triage temps réel
triage.p1.alert              → alertes P1 urgentes
private-doctor.{uuid}.agenda → agenda médecin
beds.capacity                → capacité lits
equipment.alert              → alertes équipement
```

---

## ⚠️ Points d'Attention (Mise à Jour)

1. **Tailwind v4** — Ne jamais créer `tailwind.config.js`. Tout dans `@theme {}`.
2. **TypeScript 6 strict** — `verbatimModuleSyntax` (utiliser `import type`), `erasableSyntaxOnly` (pas de `enum`).
3. **Zod v4** — `z.enum()` n'accepte pas `required_error` ; `z.coerce.number()` retourne `unknown`.
4. **Named exports** — toutes les pages/UI utilisent `export function`, pas `export default`.
5. **Router** — `BrowserRouter` est dans `main.tsx`, PAS dans `router/index.tsx`.
6. **Auth hydration** — `useAuthSession()` dans `App.tsx` appelle `GET /auth/me` silencieusement au mount si `isAuthenticated` est true (token localStorage mais pas en mémoire après refresh).
7. **Network errors** — Toast pour 429 (ratelimit) et 503 (unavailable) via `useNetworkErrors()`.
8. **Layouts** — Les layouts utilisent le pattern `<Route element={<Layout />}>` avec `<Outlet />` pour les pages enfants.
9. **Token mémoire** — Stocké dans `_memoryToken` (JS module privé) + fallback localStorage. Perdu au refresh → hydrate via `/auth/me`.
10. **2FA** — Soignants uniquement. Flow : login → `otp_required: true` → `/auth/otp` → verifyOtp → dashboard.
11. **Score IA < 0.70** → validation manuelle infirmier obligatoire.
12. **CIN marocain** — regex : `/^[A-Z]{1,2}[0-9]{6,7}$/i`
13. **Cookies HttpOnly** — `withCredentials: true` dans Axios pour les cookies Laravel Sanctum.
14. **MD3 tokens** — `--color-surface-container-low`, `--color-on-surface-variant`, etc. sont dans `@theme` — utiliser `bg-surface-container-low`, `text-on-surface-variant` en classes Tailwind.

---

## 🚀 Prochaine Action Immédiate

**Phase 3 — Pages Patient** :

1. `PatientHomePage.tsx`
   - Widget triage IA (card avec bouton "Démarrer le triage")
   - Prochain RDV (useQuery `GET /api/v1/appointments?status=upcoming&limit=1`)
   - Accès rapides : Triage, RDV, Documents, Paramètres
2. `TriagePage.tsx`
   - Chatbot 5 étapes : Symptômes → Durée → Intensité → Contexte → Confirmation
   - POST /api/v1/triage → affichage score P1/P2/P3/P4 avec `TriageBadge`
3. `AppointmentsPage.tsx`
   - Calendrier + créneaux (GET /api/v1/appointments/slots)
   - Prise de RDV + annulation
4. `DocumentsPage.tsx`
   - Upload fichier → POST /api/v1/ocr/scan
   - Liste ordonnances
