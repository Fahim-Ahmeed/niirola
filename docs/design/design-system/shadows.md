# 🌿 Niroola Theme Shadows v1.0

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Create a consistent, scalable, and token-based shadow system for the **niroola Design System**.

The purpose of the shadow system is to provide subtle depth, visual hierarchy, and elevation throughout the interface while preserving the brand's calm, minimal, and premium aesthetic.

Shadows should never become the primary visual focus. Instead, they should gently separate UI elements from the background and improve usability.

---

# 🌿 Design Philosophy

The niroola Shadow System is designed around the brand's core personality.

Every shadow should communicate:

- 🌿 Calm
- ✨ Elegant
- 💎 Premium
- 🤍 Minimal

Our shadows should feel:

- Soft
- Natural
- Lightweight
- Low Contrast

The interface should never feel heavy or overly elevated.

Unlike Material Design's stronger elevation model, niroola embraces a more subtle and refined approach.

---

# 🏗️ Shadow Architecture

The shadow system is built using semantic design tokens.

```text
none
   ↓
xs
   ↓
sm
   ↓
md
   ↓
lg
   ↓
xl
```

Each elevation level has a dedicated purpose.

---

# 📏 Shadow Scale

## none

**Token**

```text
shadow.none
```

**Usage**

- Flat UI
- Borders Only
- Minimal Sections
- Navigation Background

---

## xs

**Token**

```text
shadow.xs
```

**Usage**

- Badge
- Chip
- Small Tag
- Tiny Floating Elements

Characteristics:

- Very subtle
- Almost invisible
- Soft separation

---

## sm

**Token**

```text
shadow.sm
```

**Usage**

- Button Hover
- Icon Button Hover
- Small Interactive Components

Characteristics:

- Gentle feedback
- Soft interaction
- Minimal elevation

---

## md

**Token**

```text
shadow.md
```

**Usage**

- Product Cards
- Information Cards
- Form Containers
- Dashboard Widgets

Characteristics:

- Default card elevation
- Premium appearance
- Comfortable depth

---

## lg

**Token**

```text
shadow.lg
```

**Usage**

- Dropdown Menus
- Popovers
- Floating Menus
- Tooltips

Characteristics:

- Floating effect
- Clear separation
- Still lightweight

---

## xl

**Token**

```text
shadow.xl
```

**Usage**

- Modals
- Drawers
- Dialogs
- Large Floating Panels

Characteristics:

- Highest elevation
- Soft floating feel
- Focused interaction

---

# 🌿 Component Shadow Guidelines

## Button

### Default

```text
No Shadow
```

### Hover

```text
shadow.sm
```

Buttons should rely primarily on color and motion rather than heavy shadows.

---

## Card

### Default

```text
shadow.md
```

Cards should feel elevated without appearing detached from the page.

---

## Dropdown

```text
shadow.lg
```

Dropdown menus should clearly separate themselves from surrounding content while remaining visually light.

---

## Modal

```text
shadow.xl
```

Modals should have the highest elevation within the interface, emphasizing focus without creating excessive visual weight.

---

## Drawer

```text
shadow.xl
```

Side panels and drawers should follow the same elevation as modals.

---

# 🧩 Shadow Token Naming

All shadows should be referenced using semantic design tokens.

### Examples

```text
shadow.none

shadow.xs

shadow.sm

shadow.md

shadow.lg

shadow.xl
```

Never reference raw CSS shadow values directly inside components.

---

# 📏 Usage Principles

The shadow system should:

- Establish visual hierarchy.
- Indicate elevation.
- Improve component separation.
- Enhance interaction feedback.
- Maintain a calm and premium appearance.

Shadows should always be secondary to spacing, color, and typography.

---

# 🚫 Rules

## ❌ Never

```css
box-shadow: 0 3px 9px rgba(0, 0, 0, 0.28);

box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);

box-shadow: 5px 5px 20px rgba(...);
```

Never use arbitrary shadow values.

Never create custom shadows inside individual components.

---

## ✅ Always

Using CSS Variables

```css
box-shadow: var(--shadow-md);

box-shadow: var(--shadow-lg);

box-shadow: var(--shadow-xl);
```

Or using Tailwind Theme Tokens

```html
shadow-none shadow-xs shadow-sm shadow-md shadow-lg shadow-xl
```

---

# 🎯 Best Practices

- Use semantic shadow tokens.
- Keep shadows subtle and elegant.
- Prefer spacing over stronger shadows to create separation.
- Use higher elevation only when necessary.
- Ensure interactive elements provide gentle hover feedback.
- Reuse existing shadow tokens before introducing new elevation levels.

---

# ♿ Accessibility

Shadows should improve usability without reducing accessibility.

- Maintain sufficient contrast between components and backgrounds.
- Avoid shadows that reduce readability.
- Do not rely solely on shadows to indicate focus.
- Combine elevation with borders, spacing, or color changes where appropriate.

---

# 🔒 Locked Decisions

The following shadow decisions are finalized and should remain consistent throughout the project.

- ✅ Token-based Shadow System
- ✅ Semantic Shadow Naming
- ✅ No Random Box Shadows
- ✅ Soft Premium Elevation Model
- ✅ Low Contrast Shadow Style
- ✅ Shared Shadow Tokens Across the Entire Application

---

# 🚀 Implementation Roadmap

After locking the shadow system, implementation should follow this order.

### Phase 1 — Shadow Tokens

Define semantic shadow tokens.

```text
shadow.none
shadow.xs
shadow.sm
shadow.md
shadow.lg
shadow.xl
```

---

### Phase 2 — CSS Variables

Create global CSS variables.

```css
--shadow-none
--shadow-xs
--shadow-sm
--shadow-md
--shadow-lg
--shadow-xl
```

---

### Phase 3 — Tailwind Configuration

Configure the Tailwind theme.

Example:

```ts
boxShadow: {
  none: "...",
  xs: "...",
  sm: "...",
  md: "...",
  lg: "...",
  xl: "...",
}
```

---

### Phase 4 — Component Integration

Apply shadow tokens consistently across:

- Buttons
- Cards
- Product Cards
- Inputs (when focused if applicable)
- Dropdowns
- Popovers
- Modals
- Drawers
- Navigation Panels
- Dashboard Components
- Future UI Components

---

# 🎯 Final Decision

**niroola Theme Shadows v1.0** is the official elevation system for the project.

All components must use the predefined semantic shadow tokens to ensure a calm, elegant, lightweight, and premium visual experience across the entire niroola application.

Future enhancements should extend this system rather than introduce arbitrary shadow values.
