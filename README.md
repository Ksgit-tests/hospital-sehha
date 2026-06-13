
<p align="center">
  <img src="sehha-web/public/vite.svg" alt="Sehha AI" width="80" />
</p>

<h1 align="center">Sehha AI — Hospital Platform</h1>

<p align="center">
  <strong>Plateforme hospitalière intelligente avec triage IA, DME, téléconsultation et CRM de prospection.</strong>
  <br />
  Projet réalisé dans le cadre du <strong>Youth Nexus Cyber AI Challenge</strong> — ENSA Kenitra, Maroc.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?logo=react" alt="React 19.2" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript" alt="TypeScript 6.0" />
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite" alt="Vite 8.0" />
  <img src="https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwindcss" alt="Tailwind v4" />
  <img src="https://img.shields.io/badge/Expo-56-000020?logo=expo" alt="Expo 56" />
</p>

---

## Équipe

| Rôle | Membres |
|------|---------|
| **Backend Laravel** | 2 développeurs |
| **Frontend Web** | 2 développeurs |
| **IA / Triage** | 1 développeur |

---

## Architecture du projet

```
hospital-sehha/
├── Infos/                        # Documentation & design inspirations
│   └── inspiration/              # Maquettes HTML/CSS par rôle
├── sehha-web/                    # 🖥️ Application web (React + Vite)
│   ├── src/
│   │   ├── components/           # UI atomiques + layouts par rôle
│   │   ├── features/             # Modules par rôle (auth, patient, doctor, nurse, admin, crm)
│   │   ├── hooks/                # Hooks partagés (auth, network)
│   │   ├── lib/                  # Axios, i18n, helpers API
│   │   ├── router/               # Routes lazy-loadées + guard RBAC
│   │   ├── stores/               # Zustand (auth, theme, locale, search, notifications)
│   │   ├── types/                # TypeScript types (API, user, triage, appointment, DME, admin, websocket, CRM)
│   │   └── utils/                # cn(), formatters, validators
│   └── public/                   # Assets statiques
├── sehha-mobile/                 # 📱 Application mobile (Expo + React Native)
│   ├── App.tsx                   # Point d'entrée
│   └── assets/                   # Icônes
```

---

## Stack technique

### Web (`sehha-web/`)

| Technologie | Version |
|-------------|---------|
| React | 19.2 |
| TypeScript | 6.0 |
| Vite | 8.0 |
| Tailwind CSS | 4.3 |
| TanStack Query | 5.101 |
| Zustand | 5.0 |
| React Router | 7.17 |
| Axios | 1.17 |
| Zod | 4.4 |
| react-hook-form | 7.78 |
| react-hot-toast | 2.6 |
| date-fns | 4.4 |

### Mobile (`sehha-mobile/`)

| Technologie | Version |
|-------------|---------|
| Expo | 56 |
| React Native | 0.85 |
| TypeScript | 6.0 |
| React Navigation | Stack + Bottom Tabs |
| Axios + Zustand + TanStack Query | ✓ |

---

## Fonctionnalités

### 👤 Patient
- Inscription avec CIN, groupe sanguin, antécédents
- **Triage IA** — questionnaire intelligent avec score P1-P4
- Prise de rendez-vous (téléconsultation, présentiel, domicile)
- Consultation du DME (dossier médical électronique)
- Upload de documents médicaux avec OCR
- SOS Urgence (SAMU 15, Pompiers 18, Police 17)

### 👨‍⚕️ Médecin
- File d'attente en temps réel avec prise en charge
- Agenda + création de créneaux
- DME complet (signes vitaux, consultations, prescriptions, allergies, antécédents)
- Assistant IA intégré
- Tableau de bord avec KPIs

### 👩‍⚕️ Infirmier
- File de triage avec validation/réorientation
- Gestion des lits par service
- Tableau de bord avec KPIs

### 🔧 Admin
- CRUD utilisateurs avec validation des inscriptions soignants
- Gestion des patients
- Gestion des équipements médicaux
- **CRM Prospection** — suivi des leads, campagnes marketing, conversion

---

## Démarrer le projet

```bash
# Web
cd sehha-web
cp .env.example .env
npm install
npm run dev        # → http://localhost:3000

# Mobile
cd sehha-mobile
npm install
npx expo start
```

### Variables d'environnement

```env
VITE_API_URL=http://localhost:8000      # API Laravel backend
VITE_REVERB_HOST=localhost              # WebSocket (Laravel Reverb)
VITE_REVERB_PORT=8080
VITE_REVERB_APP_KEY=sehha-app-keys
```

---

## Scripts disponibles

### Web

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de développement (port 3000) |
| `npm run build` | Build production (TypeScript + Vite) |
| `npm run preview` | Prévisualisation du build |
| `npm run lint` | ESLint |

### Mobile

| Commande | Description |
|----------|-------------|
| `npx expo start` | Serveur de développement Expo |
| `npx expo run:android` | Build Android |
| `npx expo run:ios` | Build iOS |

---

## API — Endpoints

Le frontend communique avec un backend Laravel via 49 endpoints REST :

| Module | Endpoints |
|--------|-----------|
| Auth | Login, OTP 2FA, Register (patient/professionnel), Password reset |
| Patient | Triage IA, Rendez-vous, Documents, OCR |
| Médecin | File d'attente, Agenda, DME, Prescriptions, KPIs |
| Infirmier | File de triage, Lits, KPIs |
| Admin | Utilisateurs, Patients, Équipements, **CRM** (leads, campagnes) |

---

## Routes

| Rôle | Accès |
|------|-------|
| **Public** | `/login`, `/auth/otp`, `/register/patient`, `/register/professional` |
| **Patient** | `/patient/*` (home, triage, appointments, documents, settings) |
| **Médecin** | `/doctor/*` (home, queue, agenda, dme, settings) |
| **Infirmier** | `/nurse/*` (home, triage-queue, beds) |
| **Admin** | `/admin/*` (home, users, patients, equipment, dme, crm) |

---

## Design

- **Système de design** Material Design 3 avec tokens Tailwind personnalisés
- **Mode sombre** complet avec variables CSS custom
- **Responsive** desktop → tablet → mobile
- **Animations** glassmorphism, pulse AI, transitions fluides
- **Police** Inter + Material Symbols (Google Fonts)

---

## License

Projet académique — Youth Nexus Cyber AI Challenge 2026
