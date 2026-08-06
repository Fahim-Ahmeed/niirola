# 📐 Niirola Theme Border Radius v1.0

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Create a consistent, scalable, and token-based border radius system for the **Niirola Design System**.

The border radius system should reinforce the Niirola brand identity by delivering a soft, calm, and premium visual experience across every page and component.

A consistent radius system helps maintain visual harmony while eliminating random border radius values throughout the application.

---

# 🌿 Design Philosophy

The Niirola Border Radius System reflects the brand's core personality.

Every component should communicate:

- 🌿 Calm
- ✨ Elegant
- 🤝 Friendly
- 🖥 Modern
- 🤍 Minimal

The interface should never feel:

- Too Sharp
- Too Rounded
- Childish
- Overdesigned

Instead, every component should maintain a **Soft Premium Balance**.

---

# 🏗️ Radius Architecture

The border radius system is built around semantic design tokens rather than raw pixel values.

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
   ↓
2xl
   ↓
full
```

Each token has a specific responsibility within the design system.

---

# 📏 Radius Scale

## none

**Token**

```text
radius.none
```

**Size**

```text
0px
```

**Usage**

- Dividers
- Tables
- Special Layout Cases

---

## xs

**Token**

```text
radius.xs
```

**Size**

```text
2px
```

**Usage**

- Badge
- Status Indicator
- Tiny UI Elements

---

## sm

**Token**

```text
radius.sm
```

**Size**

```text
4px
```

**Usage**

- Small Tags
- Chips
- Compact Components

---

## md

**Token**

```text
radius.md
```

**Size**

```text
8px
```

**Usage**

- Input Fields
- Select Boxes
- Textareas
- Form Components

---

## lg

**Token**

```text
radius.lg
```

**Size**

```text
12px
```

**Usage**

- Buttons
- Dropdown Menus
- Small Cards

---

## xl

**Token**

```text
radius.xl
```

**Size**

```text
16px
```

**Usage**

- Product Cards
- Information Cards
- Containers
- Image Cards

---

## 2xl

**Token**

```text
radius.2xl
```

**Size**

```text
24px
```

**Usage**

- Modals
- Large Banners
- Hero Cards
- Floating Panels

---

## full

**Token**

```text
radius.full
```

**Size**

```text
9999px
```

**Usage**

- Avatars
- Profile Images
- Pill Buttons
- Notification Dots
- Circular Elements

---

# 🌿 Component Radius Guidelines

## Button

```text
12px
```

Characteristics:

- Soft
- Modern
- Comfortable
- Premium

Avoid fully rounded buttons unless intentionally designed as pill buttons.

---

## Input Field

```text
8px
```

Characteristics:

- Clean
- Professional
- Easy to Scan

---

## Card

```text
16px
```

Characteristics:

- Premium
- Spacious
- Elegant

---

## Modal

```text
24px
```

Characteristics:

- Floating
- Soft
- Calm
- Modern

---

## Avatar

```text
9999px
```

Characteristics:

- Perfect Circle

---

# 🧩 Radius Token Naming

Border radius should always be referenced through semantic tokens.

### Examples

```text
radius.none

radius.xs

radius.sm

radius.md

radius.lg

radius.xl

radius.2xl

radius.full
```

Never reference raw pixel values inside components.

---

# 📏 Usage Principles

The border radius system should provide:

- Consistency
- Soft Visual Language
- Premium Appearance
- Predictable Component Design
- Better User Experience

Every reusable component should consume existing radius tokens.

---

# 🚫 Rules

## ❌ Never

```css
border-radius: 13px;

border-radius: 7px;

border-radius: 19px;
```

Never use arbitrary border radius values.

---

## ✅ Always

Using CSS Variables

```css
border-radius: var(--radius-lg);

border-radius: var(--radius-xl);

border-radius: var(--radius-full);
```

Or using Tailwind Theme Tokens

```html
rounded-none

rounded-xs

rounded-sm

rounded-md

rounded-lg

rounded-xl

rounded-2xl

rounded-full
```

---

# 🎯 Best Practices

- Use semantic radius tokens.
- Maintain consistency across similar components.
- Keep buttons slightly softer than inputs.
- Use larger radius values only for large surfaces.
- Use `rounded-full` exclusively for circular or pill-shaped elements.
- Extend the existing radius scale before introducing new values.

---

# ♿ Accessibility

Border radius should support usability without reducing accessibility.

- Maintain clear component boundaries.
- Avoid excessive rounding that reduces recognizability.
- Ensure focus outlines remain visible.
- Preserve sufficient clickable areas for interactive components.

---

# 🔒 Locked Decisions

The following border radius decisions are finalized and should remain consistent throughout the project.

- ✅ Token-based Border Radius System
- ✅ Semantic Radius Naming
- ✅ No Random Radius Values
- ✅ Soft Premium Radius Scale
- ✅ Shared Radius Tokens Across the Entire Application
- ✅ Consistent Component Radius Rules

---

# 🚀 Implementation Roadmap

After locking the border radius system, implementation should follow this order.

### Phase 1 — Radius Tokens

Define semantic radius tokens.

```text
radius.none
radius.xs
radius.sm
radius.md
radius.lg
radius.xl
radius.2xl
radius.full
```

---

### Phase 2 — CSS Variables

Create global CSS variables.

```css
--radius-none
--radius-xs
--radius-sm
--radius-md
--radius-lg
--radius-xl
--radius-2xl
--radius-full
```

---

### Phase 3 — Tailwind Configuration

Configure the Tailwind theme.

Example:

```ts
borderRadius: {
  none: "...",
  xs: "...",
  sm: "...",
  md: "...",
  lg: "...",
  xl: "...",
  "2xl": "...",
  full: "...",
}
```

---

### Phase 4 — Component Integration

Apply radius tokens consistently across:

- Buttons
- Inputs
- Cards
- Modals
- Dropdowns
- Drawers
- Tables
- Product Cards
- Navigation
- Dashboard
- Future Components

---

# 🎯 Final Decision

**Niirola Theme Border Radius v1.0** is the official border radius foundation of the project.

All layouts, reusable components, forms, cards, modals, dashboards, and future features must follow this radius system to maintain a consistent, calm, elegant, and premium user experience throughout the application.

Future enhancements should extend this system rather than introduce arbitrary border radius values.