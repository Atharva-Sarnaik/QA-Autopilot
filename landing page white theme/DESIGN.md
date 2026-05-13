---
name: QA Autopilot Design System
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#5a4138'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#8e7166'
  outline-variant: '#e2bfb2'
  surface-tint: '#a73a00'
  primary: '#a33900'
  on-primary: '#ffffff'
  primary-container: '#cc4900'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb599'
  secondary: '#5c5f61'
  on-secondary: '#ffffff'
  secondary-container: '#e0e3e5'
  on-secondary-container: '#626567'
  tertiary: '#545c72'
  on-tertiary: '#ffffff'
  tertiary-container: '#6c748b'
  on-tertiary-container: '#fefcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbce'
  primary-fixed-dim: '#ffb599'
  on-primary-fixed: '#370e00'
  on-primary-fixed-variant: '#7f2b00'
  secondary-fixed: '#e0e3e5'
  secondary-fixed-dim: '#c4c7c9'
  on-secondary-fixed: '#191c1e'
  on-secondary-fixed-variant: '#444749'
  tertiary-fixed: '#dae2fd'
  tertiary-fixed-dim: '#bec6e0'
  on-tertiary-fixed: '#131b2e'
  on-tertiary-fixed-variant: '#3f465c'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-bold:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
  code:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.6'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  gutter: 24px
  margin: 32px
  max_width: 1440px
---

## Brand & Style

The design system is engineered for high-performance technical environments, prioritizing clarity, authority, and precision. It adopts a **Cinematic Minimalism** aesthetic—a style that leverages expansive whitespace and dramatic accent hits to create a premium, editorial feel for developer tools. 

The personality is sophisticated and reliable. It avoids the playfulness of consumer apps in favor of a "command center" atmosphere. This is achieved through a combination of ultra-sharp borders, soft ambient shadows, and a restricted color palette that allows the vibrant sunset orange to signal critical path actions and system intelligence.

## Colors

This design system utilizes a high-contrast light mode palette to ensure maximum legibility for dense technical data.

- **Primary (#ea580c):** A vibrant Sunset Orange used exclusively for primary actions, success states, and indicating "Autopilot" active moments.
- **Surface Primary (#ffffff):** Pure white backgrounds for main content areas to maximize the "light" cinematic effect.
- **Surface Secondary (#f8fafc):** A subtle Slate-50 used for sidebars, code blocks, and secondary layout containers to provide structural depth without visual noise.
- **Text Primary (#0f172a):** Deep charcoal/slate for headings and body text to maintain an authoritative, ink-on-paper feel.
- **Text Secondary (#64748b):** Mid-tone slate for metadata, labels, and placeholder text.
- **Border (#e2e8f0):** Refined Slate-200 for crisp, hairline dividers.

## Typography

The typography system relies on **Inter** for its neutral, systematic utility. 

- **Headings:** Utilize bold weights and tight letter-spacing to create a "dense" and authoritative look. 
- **Data Display:** For code snippets or technical logs, the system bridges to a monospaced font (JetBrains Mono) to ensure character alignment.
- **Labels:** Small caps or bolded 12px labels are used for technical metadata to differentiate "system information" from "user content."
- **Scale:** On mobile devices, `display` and `headline-lg` scale down by 20% to maintain visual balance while preserving weight.

## Layout & Spacing

The layout philosophy follows a **Fixed-Fluid Hybrid** model. The main application shell uses a fixed 280px sidebar on the left, with the primary workspace utilizing a 12-column fluid grid.

- **Rhythm:** A 4px baseline grid ensures vertical consistency.
- **Negative Space:** Generous 48px (xl) padding is used between major sections to reinforce the cinematic, airy aesthetic.
- **Responsive Behavior:** 
  - **Desktop:** 12 columns, 24px gutters.
  - **Tablet:** 8 columns, 16px gutters.
  - **Mobile:** 4 columns, 16px gutters, margins reduced to 16px.

## Elevation & Depth

This design system rejects heavy glassmorphism in favor of **Luminous Layering**. 

1.  **Base Layer:** Pure #ffffff (Level 0).
2.  **Raised Surfaces:** Subtle Slate-50 background with a 1px Slate-200 border.
3.  **Shadows:** Use a "Natural Ambient" shadow profile. Instead of dark gray, use a tint of the secondary slate: `box-shadow: 0 4px 12px rgba(15, 23, 42, 0.03), 0 1px 2px rgba(15, 23, 42, 0.06)`.
4.  **Glass-like Elements:** Used only for secondary buttons or overlays. These feature a semi-transparent #ffffff background with a `backdrop-filter: blur(8px)` and a white 1.5px border at 40% opacity.

## Shapes

The shape language is consistently **Rounded**, providing a modern, approachable feel to an otherwise rigid technical tool.

- **Standard (8px):** Buttons, input fields, and small cards.
- **Large (16px):** Main content containers, modal windows, and primary dashboard panels.
- **Extra Large (24px):** Used sparingly for large "hero" style promotional cards or empty state containers.
- **Interaction:** On hover, borders should not thicken; instead, the shadow depth increases slightly to simulate the element "lifting" toward the user.

## Components

- **Buttons:** 
  - *Primary:* Solid #ea580c with white text. No gradient. High-contrast.
  - *Secondary:* Pure white background, 1px Slate-200 border, Slate-900 text. Subtle shadow on hover.
- **Input Fields:** Pure white background, 1px Slate-200 border. Focus state uses a 2px #ea580c outer glow (ring) with 20% opacity.
- **Cards:** White background, 1px Slate-100 border, and the "Natural Ambient" shadow. Titles in `headline-md`.
- **Chips/Badges:** 
  - *Status:* Use a soft tint of the status color (e.g., Orange-50 for 'Running') with Orange-700 text.
  - *Technical:* Slate-100 background with Slate-600 text, 4px border radius.
- **Navigation:** Vertical sidebar with "Active" states indicated by a 3px vertical Sunset Orange bar on the left edge of the menu item.
- **Code Blocks:** Slate-950 background for maximum contrast against the white UI, using JetBrains Mono.