---
name: Sehha AI
colors:
  surface: '#fff8f5'
  surface-dim: '#dfd9d6'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f9f2ef'
  surface-container: '#f3ecea'
  surface-container-high: '#ede7e4'
  surface-container-highest: '#e8e1de'
  on-surface: '#1d1b1a'
  on-surface-variant: '#3e4947'
  inverse-surface: '#33302e'
  inverse-on-surface: '#f6efec'
  outline: '#6e7977'
  outline-variant: '#bec9c6'
  surface-tint: '#066a61'
  primary: '#004e47'
  on-primary: '#ffffff'
  primary-container: '#00685f'
  on-primary-container: '#93e4d8'
  inverse-primary: '#85d5c9'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#d7dff9'
  on-secondary-container: '#5a6278'
  tertiary: '#8e0028'
  on-tertiary: '#ffffff'
  tertiary-container: '#b90538'
  on-tertiary-container: '#ffc7ca'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#a1f1e5'
  primary-fixed-dim: '#85d5c9'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#dae2fc'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3e465b'
  tertiary-fixed: '#ffdadb'
  tertiary-fixed-dim: '#ffb2b7'
  on-tertiary-fixed: '#40000d'
  on-tertiary-fixed-variant: '#920029'
  background: '#fff8f5'
  on-background: '#1d1b1a'
  surface-variant: '#e8e1de'
  error-red: '#ba1a1a'
  surface-white: '#ffffff'
  surface-variant-1: '#f6ece6'
  surface-variant-2: '#f0e6e0'
  text-primary: '#1f1b17'
  text-secondary: '#3d4947'
  border-subtle: '#eae1da'
  ai-gradient-start: '#00685f'
  ai-gradient-end: '#008378'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
  headline-sm:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter-mobile: 16px
  gutter-tablet: 20px
  gutter-desktop: 24px
  margin-mobile: 20px
  margin-tablet: 32px
  margin-desktop: 48px
  section-gap: 64px
  card-gap: 24px
---

## Brand & Style

The design system for this AI-driven hospital solution is rooted in the "Humanizing Innovation" narrative. It bridges the gap between high-tech AI capabilities and the empathetic, grounded nature of medical care. The brand personality is **Trustworthy, Innovative, and Accessible**.

The chosen design style is a blend of **Corporate Modern** and **Glassmorphism**.
- **Corporate Modern:** Provides the structural integrity and professional reliability required for medical environments.
- **Glassmorphism:** Used strategically in headers and AI-specific widgets (like the Sehha AI assistant) to signify transparency and the "ethereal" intelligence of the AI layer.
- **Tactile Comfort:** Utilizing "rounded-3xl" surfaces and warm background tones ensures the interface feels approachable rather than clinical or cold.

The emotional response should be one of "Informed Calm"—the patient feels cared for by advanced tech, and the clinician feels empowered by efficient tools.

## Colors

The palette is anchored by **Medical Teal**, representing health and vitality, balanced with **Deep Blue** for professional authority.

- **Primary (Teal):** Used for primary actions, success states, and health-related badges.
- **Secondary (Deep Blue):** Used for structural navigation elements and high-level information hierarchy.
- **Tertiary (Emergency Coral):** Reserved strictly for P1 alerts, SOS functions, and immediate medical risks.
- **Neutral (Warm Beige):** A departure from sterile "hospital white," this warm background reduces eye strain for clinicians and provides a comforting environment for patients.
- **Semantic Colors:** Use Error Red specifically for destructive actions or system failures, distinct from the Medical Emergency Coral.

## Typography

This design system utilizes **Inter** exclusively to ensure maximum legibility across dense medical data and varied screen sizes. 

- **Hierarchy:** Use `display-lg` for welcome screens and hero stats. For mobile, transition to `display-lg-mobile` to prevent text wrapping issues.
- **Medical Precision:** `label-md` uses increased letter-spacing to ensure that critical labels in the DME (Electronic Medical Record) are distinguishable at a glance.
- **Readability:** `body-lg` is the default for patient-facing content to improve accessibility for users who may be in distress or have visual impairments.

## Layout & Spacing

The layout follows a **Fluid Grid** system that adapts to the specific needs of medical workflows.

- **Mobile (375px):** 4-column grid. Focused on single-column stacks for easy thumb interaction.
- **Desktop (1366px):** 12-column grid. For the Doctor’s Dashboard, the layout is split into a fixed sidebar (48px - 240px) and a multi-pane content area to allow for side-by-side comparison of patient history and current vitals.
- **Rhythm:** A 4px/8px base scaling system is used. Use `section-gap` (64px) for major vertical transitions and `card-gap` (24px) for related content groupings.

## Elevation & Depth

Visual hierarchy is achieved through a mix of **Tonal Layers** and **Ambient Shadows**.

1.  **Level 0 (Background):** `#fff8f5` (Warm Beige). This is the canvas for all interactions.
2.  **Level 1 (Cards):** Surface White (`#ffffff`) with a soft, diffused shadow (`0 10px 30px -5px rgba(0,0,0,0.05)`). This level is used for the majority of content.
3.  **Level 2 (Glassmorphism):** Used for persistent headers and AI widgets. These elements use a semi-transparent white background with a 20px backdrop blur, creating a "lens" effect that suggests intelligence and focus.
4.  **Interactions:** On hover, cards should lift slightly (translation -4px) and increase shadow depth to signify interactivity.

## Shapes

The shape language is exceptionally soft to reduce the "clinical" feel and make the software feel more organic.

- **Main Cards:** Use `rounded-3xl` (24px) to create a friendly, safe container for data.
- **Secondary UI:** Use `rounded-2xl` (16px) for nested elements or list items.
- **Action Elements:** Buttons and Status Badges (P1-P4) use a **Pill-shape** (`rounded-full`) to differentiate them clearly from content containers.
- **Input Fields:** Use `rounded-xl` (12px) to maintain a modern, friendly aesthetic while retaining enough structure for data entry.

## Components

### Buttons & Chips
- **Primary Button:** Gradient from `#00685f` to `#008378`. Pill-shaped with white text.
- **SOS Button:** High-contrast Emergency Coral (`#b90538`) with an icon prefix. 
- **Status Badges (P1-P4):** Pill-shaped indicators. P1 (Red), P2 (Orange), P3 (Yellow), P4 (Green).

### Input Fields
- **Standard Field:** White background, `border-subtle` (`#eae1da`), and `rounded-xl`.
- **AI Assistant Input:** Integrated into the glassmorphism widget with a distinct pulse animation when active.

### Cards
- **DME Quick View:** 5-column layout for vitals. Each vital includes a `ProgressBarJauge` showing the current value relative to a green-tinted "safe zone."
- **Timeline Accordion:** Used for consultation history. Uses `surface-variant-1` for collapsed states and White for expanded focus.

### Specialized Medical Components
- **WaveformRecorder:** A visualization component for doctors using the voice assistant. Displays a fluctuating teal wave during recording.
- **PendingDocumentsBadge:** A notification overlay for the document icon, using a small red circle with a white numeral to drive immediate action.
- **Triage Chat:** Stylized chat bubbles. AI bubbles use a subtle glassmorphism effect; user bubbles are solid Medical Teal.