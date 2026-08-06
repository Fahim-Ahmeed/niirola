# ✍️ Niirola Theme Typography v1.0

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Create a consistent, scalable, and accessible typography system for the **Niirola Design System**.

The typography system should reflect the Niirola brand identity while establishing a clear visual hierarchy, improving readability, and delivering a calm, premium, and minimalist user experience across the entire application.

---

# 🌿 Design Philosophy

Typography is one of the strongest visual elements of the Niirola design system.

Every piece of text should communicate the brand personality:

- 🌿 Calm
- ✨ Elegant
- 💎 Premium
- 🖥 Modern
- 🤍 Minimal

Typography should never feel:

- Loud
- Decorative
- Overwhelming
- Difficult to read

Instead, it should always emphasize:

- Clarity
- Elegance
- Readability
- Comfort

---

# 🎨 Font Strategy

Niirola follows a **Two-Font System** to balance branding and readability.

---

## Primary Font

### Plus Jakarta Sans

Used for interface elements that require strong visual presence.

### Usage

- Display Text
- Headings (H1–H6)
- Navigation
- Buttons
- Cards
- Badges
- Section Titles
- UI Components

### Why?

- Modern
- Clean
- Friendly
- Premium
- Excellent Display Typeface

---

## Secondary Font

### Inter

Used for reading-focused content.

### Usage

- Body Text
- Paragraphs
- Product Descriptions
- Forms
- Tables
- Blog Content
- Documentation
- Long-form Content

### Why?

- Highly Readable
- Comfortable for Long Reading
- Optimized for Digital Interfaces
- Clean and Minimal

---

# 📝 Typography Hierarchy

The typography system follows a structured hierarchy to maintain consistency across the application.

## Display

Used exclusively for:

- Hero Sections
- Landing Pages
- Promotional Banners

---

## Headings

- H1
- H2
- H3
- H4
- H5
- H6

Used for:

- Page Titles
- Section Titles
- Card Titles
- Component Headings

---

## Body Text

- Body Large
- Body Medium
- Body Small

Used for:

- Paragraphs
- Product Descriptions
- Documentation
- Forms
- General Content

---

## Supporting Text

- Caption
- Label
- Button Text

Used for supporting information and interface elements.

---

# ⚖️ Font Weight System

A limited font-weight scale ensures visual consistency.

| Weight | Value | Usage |
|---------|------:|-------|
| Regular | 400 | Body Text |
| Medium | 500 | Labels, Buttons |
| SemiBold | 600 | Headings, Cards |
| Bold | 700 | Hero Titles, Important Content |

### Principles

- Avoid unnecessary font weights.
- Consistency is more important than variety.

---

# 📏 Line Height System

Proper line height improves readability and visual rhythm.

| Typography | Line Height |
|------------|-------------|
| Display | 120% |
| Heading | 130% |
| Body | 160% |
| Caption | 150% |

Body text should always prioritize comfortable reading.

---

# 🔠 Letter Spacing

Letter spacing should remain subtle and balanced.

| Typography | Letter Spacing |
|------------|----------------|
| Display | Slightly Tight |
| Heading | Normal |
| Body | Normal |
| Caption | Normal |
| Button | Slightly Wide |

Avoid exaggerated letter spacing.

---

# 📐 Typography Scale

The project follows a consistent typography hierarchy.

```text
Display
    ↓
H1
    ↓
H2
    ↓
H3
    ↓
H4
    ↓
H5
    ↓
H6
    ↓
Body Large
    ↓
Body Medium
    ↓
Body Small
    ↓
Caption
    ↓
Label
    ↓
Button
```

Each typography level has a single, well-defined purpose.

---

# 📏 Typography Rules

## Headings

- Use only one **H1** per page.
- H1 is reserved for Hero Sections or Main Page Titles.
- H2 represents primary page sections.
- H3 represents card titles and subsections.
- H4–H6 should only be used when necessary.

---

## Body Text

- Never use body text smaller than **14px**.
- Prioritize readability over density.
- Avoid excessively long lines of text.

---

## Buttons

- Always use **Medium (500)** font weight.
- Keep button labels concise.
- Use **Sentence Case** for button text.

---

## Labels & Forms

- Labels should remain clear and readable.
- Maintain consistent spacing above form fields.
- Preserve proper alignment throughout forms.

---

# 🧩 Typography Token Naming

Typography should always be referenced through semantic tokens instead of raw font values.

### Examples

```text
font-display

font-heading

font-body

font-caption

font-label

font-button
```

Never hardcode font families or font sizes directly inside components.

---

# 📖 Readability Principles

Typography should always enhance user experience.

The system should provide:

- High Readability
- Clear Visual Hierarchy
- Consistent Spacing
- Comfortable Reading Experience
- Minimal Cognitive Load

Typography should never compete with content—it should help users understand it effortlessly.

---

# ♿ Accessibility Guidelines

Typography must follow accessibility best practices.

- Maintain sufficient font sizes.
- Use appropriate line heights.
- Preserve adequate color contrast.
- Avoid extremely thin font weights.
- Keep paragraphs easy to scan.
- Ensure readability across all screen sizes.

---

# 🚫 Rules

## ❌ Never

- Use more than two font families.
- Use decorative fonts.
- Use random font sizes.
- Mix inconsistent font weights.
- Reduce body text below **14px**.
- Use excessive letter spacing.

---

## ✅ Always

- Use typography tokens.
- Maintain visual hierarchy.
- Follow the predefined typography scale.
- Keep spacing consistent.
- Prioritize readability over decoration.

---

# 🎯 Best Practices

- Use **Plus Jakarta Sans** for branding and interface elements.
- Use **Inter** for reading-focused content.
- Maintain a consistent heading hierarchy.
- Keep paragraphs concise and scannable.
- Align typography with the minimalist design language.
- Use typography to guide attention—not distract users.

---

# ♿ Responsive Typography

Typography should adapt gracefully across different screen sizes.

### Principles

- Scale headings proportionally.
- Maintain readable body text.
- Preserve line height consistency.
- Avoid oversized typography on small screens.
- Ensure visual hierarchy remains intact on mobile, tablet, and desktop devices.

---

# 🔒 Locked Decisions

The following typography decisions are finalized and should remain consistent throughout the project.

- ✅ Two-Font System
- ✅ Plus Jakarta Sans as Primary Font
- ✅ Inter as Secondary Font
- ✅ Fixed Typography Hierarchy
- ✅ Semantic Typography Tokens
- ✅ Consistent Font Weight System
- ✅ Accessible Typography Standards
- ✅ Minimal & Premium Reading Experience

---

# 🚀 Implementation Roadmap

After locking the typography system, implementation should follow this order.

### Phase 1 — Font Setup

- Install Google Fonts
- Configure Next.js Fonts

---

### Phase 2 — Typography Tokens

Create semantic typography tokens.

```text
font-display
font-heading
font-body
font-caption
font-label
font-button
```

---

### Phase 3 — Global Typography

- Configure Global CSS
- Define Font Variables
- Configure Base Typography

---

### Phase 4 — Tailwind Configuration

Configure:

- Font Families
- Font Sizes
- Font Weights
- Line Heights
- Letter Spacing

---

### Phase 5 — Component Integration

Apply typography tokens consistently across:

- Navbar
- Hero
- Buttons
- Forms
- Cards
- Product Pages
- Dashboard
- Documentation
- Footer
- All Future Components

---

# 🎯 Final Decision

**Niirola Theme Typography v1.0** is the official typography foundation of the project.

All layouts, pages, reusable components, dashboards, documentation, and future features must follow this typography system to ensure a consistent, elegant, accessible, and premium reading experience throughout the entire application.

Future typography enhancements should extend this system rather than introduce new, inconsistent styles.