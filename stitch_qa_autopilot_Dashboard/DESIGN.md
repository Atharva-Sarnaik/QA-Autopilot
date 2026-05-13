---
name: Cinematic Developer Aesthetic
colors:
  surface: '#121314'
  surface-dim: '#121314'
  surface-bright: '#393939'
  surface-container-lowest: '#0d0e0f'
  surface-container-low: '#1b1c1c'
  surface-container: '#1f2020'
  surface-container-high: '#292a2a'
  surface-container-highest: '#343535'
  on-surface: '#e3e2e2'
  on-surface-variant: '#e2bfb2'
  inverse-surface: '#e3e2e2'
  inverse-on-surface: '#303031'
  outline: '#a98a7e'
  outline-variant: '#5a4138'
  surface-tint: '#ffb599'
  primary: '#ffb599'
  on-primary: '#5a1c00'
  primary-container: '#f66018'
  on-primary-container: '#4f1700'
  inverse-primary: '#a73a00'
  secondary: '#c8c6c5'
  on-secondary: '#303030'
  secondary-container: '#474746'
  on-secondary-container: '#b7b5b4'
  tertiary: '#c9c6c5'
  on-tertiary: '#313030'
  tertiary-container: '#929090'
  on-tertiary-container: '#2a2a29'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdbce'
  primary-fixed-dim: '#ffb599'
  on-primary-fixed: '#370e00'
  on-primary-fixed-variant: '#7f2b00'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1b1b1c'
  on-secondary-fixed-variant: '#474746'
  tertiary-fixed: '#e5e2e1'
  tertiary-fixed-dim: '#c9c6c5'
  on-tertiary-fixed: '#1c1b1b'
  on-tertiary-fixed-variant: '#474646'
  background: '#121314'
  on-background: '#e3e2e2'
  surface-variant: '#343535'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md-mobile:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: '500'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  body-base:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: 0em
  code-sm:
    fontFamily: jetbrainsMono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0em
  label-caps:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
  container-max: 1440px
---

## Brand & Style

This design system is engineered for high-performance environments where focus and technical precision are paramount. The aesthetic merges the immersive qualities of modern cinema with the utilitarian rigor of high-fidelity developer tools. It targets power users who value density, speed, and a sophisticated visual environment.

The design style is a hybrid of **Minimalism** and **Glassmorphism**, specifically optimized for dark modes. It utilizes deep blacks to minimize eye strain and uses high-transparency glass layers to create a sense of structural depth without adding visual bulk. The emotional response is one of "command and control"—providing the user with a powerful, specialized instrument rather than a generic interface.

## Colors

The palette is anchored in "Obsidian Space"—a deep, near-black canvas that allows vibrant accents to pop with cinematic intensity. 

- **Primary Accent:** Vibrant Orange (#ea580c) is used sparingly for critical actions, active states, and focus indicators. It represents "energy" and "execution."
- **Backgrounds:** The base layer is a true black or very deep charcoal. Surfaces use a hierarchical darkening strategy: the further back an element is, the darker it becomes.
- **Glass Layers:** Surfaces use high-transparency slates with a `backdrop-filter: blur(12px)`.
- **Functional Colors:** Success (Emerald), Warning (Amber), and Error (Rose) should be desaturated to maintain the technical vibe, only reaching full saturation on hover or interaction.

## Typography

Typography in this design system is functional and rhythmic. **Geist** provides the clean, neo-grotesque foundation for the interface, while **JetBrains Mono** is introduced for technical data, metadata, and code snippets to reinforce the developer-centric aesthetic.

- **Tracking:** Headlines should feature tight tracking (-0.02em to -0.04em) for a high-end editorial feel. Labels and small metadata should feature increased tracking (+0.1em) for legibility at small scales.
- **Hierarchy:** Use font weight and color (white vs. muted grey) rather than massive size differences to establish hierarchy, maintaining a dense, information-rich environment.

## Layout & Spacing

This design system utilizes a **Fixed Grid** on desktop (12 columns) and a **Fluid Grid** on mobile (4 columns). The system is built on a strict **4px baseline grid** to ensure technical alignment.

- **Density:** Elements are packed relatively tightly to accommodate complex data.
- **Gaps:** Use a standard 16px (4 units) gutter between major layout blocks. 
- **Internal Padding:** Components should use generous internal padding (e.g., 12px or 16px) to ensure that even within a dense layout, the content remains breathable.

## Elevation & Depth

Depth is not communicated through heavy shadows, but through **Tonal Layering** and **Glassmorphism**.

1.  **Level 0 (Base):** Deepest charcoal/black (#020617).
2.  **Level 1 (Panels):** Glass surfaces with 1px inner borders (white at 10% opacity) to catch the light.
3.  **Level 2 (Popovers/Modals):** Increased backdrop blur (20px) and a subtle "Outer Glow" using the primary accent color at 5% opacity to simulate light emitting from the element.
4.  **Borders:** Instead of shadows, use "Ghost Borders"—thin, 1px lines with low-opacity strokes (rgba(255,255,255,0.1)) to define edges in the dark environment.

## Shapes

The shape language is "Soft-Technical." Elements use a **4px (0.25rem)** standard radius. This subtle rounding maintains a professional, rigid structure while avoiding the harshness of sharp 90-degree corners.

- **Standard (4px):** Buttons, inputs, and small cards.
- **Large (8px):** Main layout containers and modals.
- **Interactive States:** When focused, use a sharp 1px offset ring in the primary accent color (#ea580c) to provide high-visibility feedback.

## Components

- **Buttons:** Primary buttons use a solid #ea580c fill with black text. Secondary buttons are "Ghost" style: transparent background, 1px white/10% border, white text.
- **Inputs:** Darker than the panel background. On focus, the border transitions to #ea580c and a subtle 4px outer glow of the same color appears.
- **Cards:** High-transparency glass. Headers should have a subtle bottom border (1px white/5%).
- **Chips:** Monospaced font (JetBrains Mono). Small 2px radius. Backgrounds should be highly desaturated versions of their status color.
- **Scrollbars:** Custom-styled to be ultra-thin (4px), dark grey, and only visible on hover.
- **Data Tables:** Row lines should be 1px white at 5% opacity. Header cells use the `label-caps` typography style.