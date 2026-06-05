---
name: Cinematic Gourmet
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#e5bdbe'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#ac8889'
  outline-variant: '#5c3f40'
  surface-tint: '#ffb3b6'
  primary: '#ffb3b6'
  on-primary: '#68001a'
  primary-container: '#e11d48'
  on-primary-container: '#fffaf9'
  inverse-primary: '#be0037'
  secondary: '#ffb690'
  on-secondary: '#552100'
  secondary-container: '#ec6a06'
  on-secondary-container: '#4a1c00'
  tertiary: '#c6c6c7'
  on-tertiary: '#2f3131'
  tertiary-container: '#727474'
  on-tertiary-container: '#fbfbfb'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdada'
  primary-fixed-dim: '#ffb3b6'
  on-primary-fixed: '#40000c'
  on-primary-fixed-variant: '#920028'
  secondary-fixed: '#ffdbca'
  secondary-fixed-dim: '#ffb690'
  on-secondary-fixed: '#341100'
  on-secondary-fixed-variant: '#783200'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c7'
  on-tertiary-fixed: '#1a1c1c'
  on-tertiary-fixed-variant: '#454747'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 72px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '800'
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
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.1em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  bento-gap: 16px
---

## Brand & Style

This design system establishes a high-end, cinematic identity for the gourmet fast-food sector. The aesthetic bridges the gap between premium technology and indulgent culinary art, moving away from traditional "cheap" fast-food tropes toward a luxury lifestyle experience.

The visual direction is rooted in **Minimalism** and **Glassmorphism**. By using deep, expansive blacks and charcoal surfaces, the UI acts as a dark gallery where high-resolution food photography becomes the primary focal point. Elements are layered using translucent surfaces, soft glows, and crisp white typography to evoke a sense of precision and quality. The emotional goal is to make the act of ordering food feel like a premium digital experience—sleek, effortless, and highly appetizing.

## Colors

The palette is designed for high-impact visual hierarchy in a dark-mode environment.

- **Primary & Secondary:** "Juicy" accents of Rose Red and Burnt Orange are used exclusively for calls to action, price points, and interactive states. These colors should feel like neon highlights against the dark canvas.
- **Neutrals:** The foundation is a "True Black" (#0a0a0a) to ensure maximum contrast for OLED displays. Charcoal shades are used for secondary containers.
- **Glassmorphism:** Overlays use a semi-transparent white (typically 4-8% opacity) with a heavy background blur (20px+) to create depth without cluttering the dark aesthetic.
- **Glows:** Food items should utilize a subtle radial gradient glow using the primary or secondary color behind the product image to simulate cinematic lighting.

## Typography

The typography system relies on **Inter** for its modern, neutral, and highly legible characteristics. 

- **Headlines:** Use heavy weights (Bold/ExtraBold) with tight letter spacing to create a cinematic, "billboard" feel. Large display type should be used sparingly for hero sections.
- **Body:** Kept clean and airy to balance the weight of the headlines. 
- **Labels:** **JetBrains Mono** is introduced for technical details (calories, preparation time, SKU numbers) to reinforce the "high-end tech" aspect of the brand identity.
- **Contrast:** Always use pure white (#FFFFFF) for primary text on dark backgrounds to maintain AA/AAA accessibility standards.

## Layout & Spacing

This design system utilizes a **Bento Grid** philosophy for content organization. This allows for a modular, responsive layout that can highlight different product categories or promotions within a structured, geometric framework.

- **Grid System:** A 12-column grid for desktop, a 6-column grid for tablet, and a 2-column grid for mobile.
- **Bento Patterns:** Components within the grid should have varying heights and widths (e.g., a "Featured Burger" card may span 2x2 while a "Side Order" card spans 1x1).
- **Whitespace:** Emphasize generous margins around hero items to create a gallery-like feel. Padding within cards should be significant (minimum 32px) to prevent the UI from feeling "fast" or "cheap."

## Elevation & Depth

Depth is achieved through **Tonal Layering** and **Backdrop Blurs** rather than traditional heavy shadows.

1.  **Base Layer:** True Black (#0a0a0a).
2.  **Surface Layer:** Charcoal (#1a1a1a) for secondary sections.
3.  **Glass Layer:** Semi-transparent containers with `backdrop-filter: blur(24px)`. These elements should have a 1px border with a soft gradient (White at 15% to White at 5%) to simulate a "glass edge."
4.  **Interactive Depth:** When a user interacts with a card, apply a subtle "outer glow" using the primary red or orange color (low opacity, high spread) instead of a black shadow. This creates a "light-emitting" effect consistent with the cinematic theme.

## Shapes

The shape language is sophisticated and modern. 

- **Corner Radius:** Elements use a consistent **0.5rem (8px)** radius for standard buttons and inputs, while larger containers and cards utilize **1rem (16px)** to feel softer and more premium.
- **Bento Containers:** Must always share consistent corner radii to maintain the grid's visual integrity.
- **Food Photography:** Product images should be masked into rounded containers or displayed as "floating" PNGs with no background, allowing them to break the grid slightly for a more dynamic, cinematic look.

## Components

- **Buttons:** Primary buttons use a solid primary red (#e11d48) with white bold text. Secondary buttons are "Ghost" style with a glass background and a 1px white border. 
- **Cards (Bento):** Glassmorphic surfaces with a thin 1px border. Product cards should feature a high-quality food image that scales slightly (1.05x) on hover.
- **Input Fields:** Minimalist design with only a bottom border or a very subtle charcoal fill. Use JetBrains Mono for placeholder text to keep the "tech-luxe" feel.
- **Chips/Badges:** Use these for dietary labels (e.g., "Vegan," "Spicy"). These should be small, capitalized mono-type labels with a very subtle glass background.
- **Progress Indicators:** When ordering, use a sleek, thin horizontal line at the top of the screen in primary orange to show step-by-step progress without cluttering the view.
- **Hero Food Items:** Not a standard component, but these should be treated as "Objects of Desire"—floating, high-detail, and accompanied by a soft colored glow behind them.