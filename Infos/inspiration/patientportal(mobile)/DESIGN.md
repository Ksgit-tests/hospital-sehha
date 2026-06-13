---
name: Sehha Health AI
colors:
  surface: '#ffffff'
  surface-dim: '#e1d8d2'
  surface-bright: '#fff8f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fcf2eb'
  surface-container: '#f6ece5'
  surface-container-high: '#f0e6e0'
  surface-container-highest: '#eae1da'
  on-surface: '#1f1b17'
  on-surface-variant: '#3e4947'
  inverse-surface: '#34302b'
  inverse-on-surface: '#f9efe8'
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
  background: '#fff8f4'
  on-background: '#1f1b17'
  surface-variant: '#eae1da'
  background-warm: '#fff8f5'
  surface-variant-light: '#f6ece6'
  surface-variant-dark: '#f0e6e0'
  text-secondary: '#3d4947'
  border-subtle: '#eae1da'
  p1-emergency: '#b90538'
  p2-urgent: '#ff8c00'
  p3-stable: '#ffd700'
  p4-routine: '#00a86b'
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
    letterSpacing: -0.01em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  section-gap: 64px
  card-gap: 24px
  mobile-gutter: 16px
  mobile-padding: 20px
  desktop-gutter: 24px
  desktop-padding: 48px
---

## Brand & Style

The design system is engineered for the future of AI-powered healthcare in Africa, balancing high-tech precision with a deeply reassuring, human-centric warmth. The brand personality is authoritative yet approachable—acting as a reliable medical partner that reduces anxiety through clarity and intelligence.

The visual style is a sophisticated blend of **Corporate Modern** and **Glassmorphism**. It utilizes a clean, systematic layout inherited from modern SaaS platforms, but softens the industrial edges with organic, high-radius shapes and warm background tones. Glassmorphism is applied strategically to headers and primary widgets to signify the "AI layer"—a translucent, always-present intelligence that assists both patients and providers. The overall aesthetic should feel "breathable," with generous whitespace to ensure that critical medical data is never overwhelming.

## Colors

The palette is anchored by **Medical Teal**, chosen for its historical association with health and its modern, digital-first vibrance. This is complemented by **Deep Blue** for hierarchical stability and **Emergency Coral** for high-priority clinical alerts.

The background uses a **Warm Beige** instead of a sterile hospital white to evoke comfort and accessibility. 
- **Primary:** Used for main actions, active navigation states, and health badges.
- **Secondary:** Used for structural text and secondary UI headers.
- **Tertiary/Emergency:** Reserved exclusively for P1 alerts, SOS triggers, and critical warnings.
- **Surface Tiers:** Use the surface variants (`#f6ece6`, `#f0e6e0`) for card backgrounds or to separate different modules within a single dashboard view without using heavy borders.

## Typography

This design system relies on **Inter** for its exceptional legibility in data-dense medical environments. 
- **Headlines:** Use tight letter-spacing on larger sizes to maintain a modern, "app-like" feel.
- **Body Text:** Uses a slightly increased line height (1.5x) to ensure medical instructions and clinical notes are easy to read under stress.
- **Labels:** Use Medium weight and slight tracking for high-visibility metadata (e.g., patient IDs, timestamps).
- **Mobile Adaptation:** For mobile interfaces, `display-lg` should be swapped for `display-lg-mobile` to prevent text wrapping issues.

## Layout & Spacing

The layout employs a **Fluid Grid** system that adapts to the specific needs of the user role:
- **Mobile (Patients):** A 4-column grid optimized for one-handed use, with 20px safe-area margins.
- **Desktop (Doctors/Admin):** A 12-column grid designed for data density. Dashboards should utilize a "Fixed Sidebar / Fluid Content" model to maximize the width of clinical tables and charts.

**Spacing Rhythm:**
A base unit of 8px is used. Section headers are separated by 64px to create clear mental breaks between different functional areas. Cards within a module use a consistent 24px gap.

## Elevation & Depth

Hierarchy is established through a mix of **Tonal Layers** and **Ambient Shadows**.

1.  **Level 0 (Background):** The Warm Beige surface.
2.  **Level 1 (Cards):** Pure White (`#ffffff`) surfaces with a soft, diffused shadow (`0 10px 30px -5px rgba(0,0,0,0.05)`). These cards represent primary interactive containers.
3.  **Level 2 (Active/Hover):** When a card is hovered or focused, it should translate -4px vertically and increase shadow spread to imply physical lift.
4.  **The "AI Layer" (Glassmorphism):** Sticky headers and AI widgets use a white semi-transparent background with a 20px backdrop-blur and a 1px border using `border-subtle`. This creates a sense of "floating" intelligence over the medical records.

## Shapes

The shape language is exceptionally soft to counter the coldness often associated with medical software. 
- **Primary Cards:** Use a `3xl` (1.5rem / 24px) radius to feel welcoming.
- **Interactive Elements:** Buttons and status badges use a `full` (pill) radius to signify "touchability" and modern fluid design.
- **Input Fields:** Use an `xl` (0.75rem / 12px) radius, providing a professional yet soft container for user data.

## Components

### Buttons
- **Primary:** Linear gradient from `#00685f` to `#008378`. Pill-shaped. Subtle drop shadow to match elevation.
- **SOS/Emergency:** Tertiary red (`#b90538`), high-contrast white icon and text. Pulse animation recommended for active emergencies.

### Cards
All cards use the `#ffffff` surface and 3xl roundedness. Clinical cards for doctors may use the `surface-variant` colors for header areas to distinguish "Read-only" from "Editable" data.

### Clinical Status Badges (P1-P4)
- **P1:** Emergency Coral background, white text.
- **P2-P4:** Uses the respective colors defined in the Palette, maintaining a consistent pill-shape.

### AI Assistant (Sehha AI)
The AI widget should always feature a Glassmorphic background and a distinctive teal-to-blue glow effect around its borders to separate it from standard human-input forms.

### Input Fields & Controls
- **Inputs:** White background, `border-subtle` outline, `xl` rounding.
- **Vocal Recorder:** Visualized with a live teal waveform that fluctuates during input, housed in a rounded-xl container.
- **Jauge (Clinical Sliders):** Horizontal bars with a light grey track, a green "Normal Range" highlight, and a primary teal handle for the current value.