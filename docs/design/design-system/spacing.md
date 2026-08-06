# 📏 Niirola Theme Spacing System v1.0

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Create a consistent, scalable, and predictable spacing system for the **Niirola Design System**.

The goal is to ensure every page, layout, and component follows the same spacing principles, resulting in a clean, balanced, and premium user experience.

The spacing system should eliminate:

- Random Margins
- Random Padding
- Inconsistent Gaps
- Crowded Layouts

Every screen should feel visually balanced and easy to navigate.

---

# 🌿 Design Philosophy

The spacing system is inspired by the Niirola Brand Identity.

Every layout should communicate:

- 🌿 Calm
- ✨ Elegant
- 🤍 Minimal
- 💎 Premium

Spacing should create a feeling of openness rather than density.

The interface should always feel:

- Spacious
- Clean
- Breathable
- Comfortable

Users should never feel overwhelmed by tightly packed content.

---

# 📐 Spacing Strategy

Niirola follows an **8px Base Spacing System**.

Every spacing value is based on multiples of **8px**.

### Base Scale

```text
4px
8px
16px
24px
32px
40px
48px
64px
80px
96px
128px
```

This creates consistency throughout the entire application.

---

# 💡 Why an 8px Spacing System?

Using an 8px grid provides several benefits:

- Industry-standard design practice
- Better visual consistency
- Easier responsive layouts
- Predictable spacing for developers
- Shared design language between designers and developers
- Improved scalability as the project grows

---

# 🏗️ Spacing Scale

## XS

**Token**

```text
spacing.xs
```

**Size**

```text
4px
```

**Usage**

- Icon Gap
- Small Inline Space
- Badge Padding

---

## SM

**Token**

```text
spacing.sm
```

**Size**

```text
8px
```

**Usage**

- Button Icon Gap
- Input Internal Gap
- Small Component Padding

---

## MD

**Token**

```text
spacing.md
```

**Size**

```text
16px
```

**Usage**

- Card Padding
- Form Field Gap
- List Item Gap
- Small Layout Spacing

---

## LG

**Token**

```text
spacing.lg
```

**Size**

```text
24px
```

**Usage**

- Component Padding
- Card Internal Spacing
- Section Content Gap

---

## XL

**Token**

```text
spacing.xl
```

**Size**

```text
32px
```

**Usage**

- Component Separation
- Grid Gap
- Form Sections

---

## 2XL

**Token**

```text
spacing.2xl
```

**Size**

```text
48px
```

**Usage**

- Section Gap
- Large Component Spacing

---

## 3XL

**Token**

```text
spacing.3xl
```

**Size**

```text
64px
```

**Usage**

- Large Section Padding
- Hero Content Gap
- Desktop Layout Separation

---

## 4XL

**Token**

```text
spacing.4xl
```

**Size**

```text
80px
```

**Usage**

- Large Hero Sections
- Premium Layout Sections

---

## 5XL

**Token**

```text
spacing.5xl
```

**Size**

```text
96px
```

**Usage**

- Page-Level Section Padding
- Homepage Layout
- Landing Page Sections

---

# 📏 Standard Usage Guidelines

## Section

### Desktop

```css
padding-top: 96px;
padding-bottom: 96px;
```

### Mobile

```css
padding-top: 64px;
padding-bottom: 64px;
```

---

## Card

```css
padding: 24px;
```

---

## Button

### Horizontal Padding

```css
24px
```

### Vertical Padding

```css
12px
```

---

## Form Fields

Recommended Gap

```css
16px
```

---

## Grid Layout

Recommended Gap

```css
24px
```

---

## Page Container

Recommended Horizontal Padding

Desktop

```css
32px
```

Mobile

```css
16px
```

---

# 📱 Responsive Spacing

Spacing should scale down appropriately on smaller devices.

| Device | Section Padding |
|---------|----------------:|
| Desktop | 96px |
| Tablet | 80px |
| Mobile | 64px |

The visual rhythm should remain consistent across all screen sizes.

---

# 🧩 Spacing Token Naming

All spacing values should be referenced using semantic spacing tokens.

### Examples

```text
spacing.xs

spacing.sm

spacing.md

spacing.lg

spacing.xl

spacing.2xl

spacing.3xl

spacing.4xl

spacing.5xl
```

Never reference raw pixel values inside components.

---

# 📖 Spacing Principles

Good spacing improves readability and user experience.

Every layout should maintain:

- Clear Visual Hierarchy
- Comfortable Reading Flow
- Balanced Component Separation
- Consistent Rhythm
- Plenty of White Space

Spacing should guide users naturally through the interface.

---

# 🚫 Rules

## Never

```css
margin-top: 13px;

padding: 27px;

gap: 19px;
```

Avoid arbitrary spacing values.

---

## Always

Use spacing tokens.

```css
padding: var(--spacing-lg);

margin-top: var(--spacing-xl);

gap: var(--spacing-md);
```

Or use Tailwind spacing utilities based on the design system.

```text
p-6

px-6

py-3

gap-4

mt-8
```

---

# 🎯 Best Practices

- Use spacing tokens throughout the project.
- Maintain consistent spacing between similar components.
- Prefer white space over visual clutter.
- Keep layouts breathable.
- Reduce spacing proportionally on smaller screens.
- Reuse existing spacing values before introducing new ones.

---

# 🔒 Locked Decisions

The following spacing decisions are finalized:

- ✅ 8px Base Spacing System
- ✅ Semantic Spacing Tokens
- ✅ Responsive Spacing Scale
- ✅ No Random Margin or Padding
- ✅ Consistent Section Rhythm
- ✅ Premium White Space Strategy
- ✅ Shared Design Tokens Across the Entire Application

---

# 🚀 Next Step

After finalizing the spacing system, the implementation roadmap is:

1. Create CSS Spacing Variables
2. Configure Tailwind Spacing Scale
3. Define Global Layout Container
4. Configure Responsive Breakpoints
5. Apply Spacing Tokens Across All Components

---

# 🔒 Final Spacing Decision

**Niirola Theme Spacing System v1.0** is now the official spacing foundation for the project.

All layouts, pages, reusable components, forms, cards, sections, dashboards, and future features must use this spacing system to maintain a consistent, elegant, and premium user experience throughout the application.