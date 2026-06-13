---
name: PulseAI
colors:
  surface: '#fff8f5'
  surface-dim: '#e2d8d2'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fcf2eb'
  surface-container: '#f6ece6'
  surface-container-high: '#f0e6e0'
  surface-container-highest: '#eae1da'
  on-surface: '#1f1b17'
  on-surface-variant: '#3d4947'
  inverse-surface: '#342f2b'
  inverse-on-surface: '#f9efe8'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#b90538'
  on-tertiary: '#ffffff'
  tertiary-container: '#dc2c4f'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#ffdadb'
  tertiary-fixed-dim: '#ffb2b7'
  on-tertiary-fixed: '#40000d'
  on-tertiary-fixed-variant: '#92002a'
  background: '#fff8f5'
  on-background: '#1f1b17'
  surface-variant: '#eae1da'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 42px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.01em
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
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding-mobile: 20px
  container-padding-desktop: 48px
  gutter: 24px
  section-gap: 64px
---

## Brand & Style
The design system is built on the philosophy of **Human-Centered Intelligence**. It balances the clinical precision of medical technology with the warmth of a wellness companion. The goal is to evoke a sense of calm authority and proactive care.

The visual direction is **Modern Empathy**, blending the structured reliability of Stripe with the soft, meditative atmosphere of Headspace. We utilize high-end **Glassmorphism** and **Soft-Minimalism** to create a layered, non-intimidating interface. High-quality whitespace, breathable layouts, and subtle depth transitions distinguish this system from traditional, rigid healthcare software.

## Colors
The palette is rooted in a "Warm Healthcare" aesthetic. We move away from sterile, cold blues toward a foundational layer of **Warm White** and **Soft Beige** to reduce user anxiety.

- **Primary (Medical Teal):** Used for primary actions, health indicators, and brand presence. It signals healing and professionalism.
- **Secondary (Deep Blue):** Reserved for deep information hierarchy, dark-mode text, and grounding elements.
- **Tertiary (Soft Coral):** An empathetic alternative to standard red, used for urgency and health alerts without inducing panic.
- **Functional Gradients:** Use soft linear gradients between Medical Teal and Emerald for AI-driven components to signify "active intelligence."

## Typography
We utilize **Inter** for its exceptional legibility and systematic weight distribution. 

Headlines should be set with tight letter-spacing to appear confident and modern. Body text maintains a generous line height (1.5x+) to ensure medical data remains readable and stress-free. Labels use a slightly increased letter-spacing and medium weight to differentiate them from body content. For AI insights, use `body-lg` to give the AI's "voice" more prominence and warmth.

## Layout & Spacing
The layout follows a **Fluid Grid** model with a maximum content width of 1440px. 

- **Desktop:** 12-column grid with 24px gutters.
- **Tablet:** 8-column grid with 20px gutters.
- **Mobile:** 4-column grid with 16px gutters.

We prioritize "Premium Spacing"—intentionally over-padding containers to create a sense of luxury and calm. Large 64px+ vertical gaps should separate major functional blocks (e.g., Vitals Summary vs. AI Insights). Cards should never feel crowded; inner padding for cards starts at a minimum of 24px.

## Elevation & Depth
Depth is created through **Tonal Layering** and **Glassmorphism** rather than traditional heavy shadows.

- **Level 1 (Base):** Warm White background.
- **Level 2 (Floating Cards):** Pure White surface with a very soft, diffused shadow (15% opacity Deep Blue, 30px blur, 10px Y-offset).
- **Level 3 (Modals/AI Widgets):** Glassmorphic surfaces using a background blur of 20px and 80% opacity White. Add a subtle 1px inner border (white, 40% opacity) to simulate light catching the edge of the glass.
- **Active State:** Elements should "lift" slightly on hover using a 4px negative Y-translation and a slightly more intense shadow.

## Shapes
The shape language is defined by extreme **Softness**. 

Standard components (buttons, small inputs) use `rounded-md` (0.5rem). However, the primary structural containers and "Floating Cards" must use `rounded-xl` (1.5rem) or higher to evoke the approachable aesthetic of modern consumer health apps. 

AI-driven widgets should utilize "Squircle" shapes where possible, moving away from perfect geometric corners to something more organic and biological.

## Components
- **Buttons:** Primary buttons use the Medical Teal to Emerald gradient. They feature a soft "bounce" micro-interaction on press.
- **AI Pulse Widget:** A special container for AI responses featuring a subtle, rhythmic "glow" animation on its border, mimicking a heartbeat.
- **Urgency Badges:** Use Soft Coral for high urgency and Light Sand for moderate updates. Badges are pill-shaped with 500-weight text.
- **Medical Charts:** Clean, line-based charts with Deep Blue axes. Data points use Medical Teal with a soft outer glow. Area charts should use a vertical gradient from Primary to transparent.
- **Glassmorphic Headers:** Persistent top navigation with a `backdrop-filter: blur(20px)` and a thin bottom-border in Warm Gray (20% opacity).
- **Inputs:** Soft Beige backgrounds with 0px borders that transition to a 2px Teal border on focus.