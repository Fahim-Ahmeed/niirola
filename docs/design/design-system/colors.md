🎨 Niirola Theme Colors v1.0

Status: 🔒 Locked
Version: v1.0
Last Updated: August 2026

🎯 Objective

Create a scalable, consistent, and token-based color system for the Niirola Design System.

The primary goal is to eliminate hardcoded colors and ensure every UI element follows a centralized theme, making the design easier to maintain, update, and scale.

🌿 Design Philosophy

The Niirola Color System is inspired by the brand's core identity.

Every color should communicate one or more of the following emotions:

🌿 Nature
🍃 Freshness
🤍 Calmness
💎 Premium Quality
✨ Minimalism

Colors should never feel loud, overwhelming, or distracting.

The overall experience must remain soft, elegant, and comfortable.

🏗️ Color Architecture

The color system is organized into semantic categories rather than individual hex values.

Brand Colors
      ↓
Neutral Colors
      ↓
Semantic Colors
      ↓
Background Colors
      ↓
Surface Colors
      ↓
Border Colors
      ↓
Text Colors

Each category has a specific responsibility within the design system.

🌿 Brand Colors

These colors define the visual identity of Niirola and should only be used for brand-related elements.

Tokens
Primary
Secondary
Accent
Usage
Logo
Primary Buttons
Active Navigation
Highlights
Important CTAs
Brand Identity Elements
⚪ Neutral Colors

Neutral colors form the foundation of the interface and should represent approximately 70–80% of the overall UI.

Scale
50
100
200
300
400
500
600
700
800
900
950
Usage
Layout
Cards
Containers
Dividers
Shadows
Disabled States
🚦 Semantic Colors

Semantic colors communicate application status and user feedback.

Tokens
Success
Warning
Error
Info
Usage
Alerts
Toast Notifications
Validation Messages
Status Badges
Form Feedback
🏠 Background Colors

Background colors define the visual hierarchy of pages and sections.

Tokens
background
backgroundSecondary
backgroundMuted
Usage
Page Background
Alternate Sections
Dashboard Layouts
🪟 Surface Colors

Surface colors are used for elevated UI elements.

Tokens
surface
surfaceHover
surfaceActive
Usage
Cards
Modals
Dropdowns
Drawers
Navigation Panels
🔲 Border Colors

Border colors create separation without adding visual noise.

Tokens
border
borderLight
borderStrong
Usage
Input Fields
Cards
Tables
Dividers
Containers
✍️ Text Colors

Text colors establish readability and information hierarchy.

Tokens
textPrimary
textSecondary
textMuted
textInverse
Usage
Headings
Paragraphs
Captions
Labels
Buttons
Dark Background Text
🧩 Color Token Naming Convention

All colors must be referenced using semantic design tokens.

Example
theme.colors.primary

theme.colors.background

theme.colors.textPrimary

theme.colors.success

theme.colors.border

Avoid using color names (green, blue, gray) in components. Always reference the semantic token instead.

📏 Usage Principles

The color system should maintain a clear visual hierarchy:

Brand colors attract attention.
Neutral colors create balance.
Semantic colors provide feedback.
Background colors define page structure.
Surface colors separate UI elements.
Border colors improve clarity.
Text colors maximize readability.
🚫 Rules
Never do this
color: #ffffff;

background: #365845;

border: rgb(255,255,255);
Always do this
color: var(--color-text-primary);

background: var(--color-brand-primary);

border-color: var(--color-border);

অথবা Tailwind Token ব্যবহার করলে:

bg-brand-primary

text-text-primary

border-border

bg-surface

text-success
🎯 Best Practices
Never hardcode HEX colors inside components.
Never use RGB values directly in UI components.
Always use semantic color tokens.
Brand colors should only represent the Niirola identity.
Keep color usage consistent across the entire application.
Ensure sufficient contrast for accessibility (WCAG compliant).
Every new component must consume existing theme tokens before introducing new colors.


🔒 Locked Decisions

The following decisions are finalized and should remain consistent throughout the project:

✅ Token-based Color System
✅ Semantic Color Naming
✅ No Hardcoded Colors
✅ Brand-first Color Architecture
✅ Accessible & Scalable Color Palette
✅ Shared Theme Tokens for the Entire Application