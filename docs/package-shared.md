# 📦 Shared Package v1.0

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Provide a **framework-independent shared package** for the Niirola monorepo.

The purpose of this package is to host reusable modules that can be consumed across multiple applications without depending on any specific framework or runtime.

The Shared Package serves as the foundation for future cross-project code reuse.

---

# 🌿 Design Philosophy

The Shared Package follows a simple principle:

> **Only code that can be reused across multiple applications belongs here.**

It should remain:

- Generic
- Lightweight
- Independent
- Reusable
- Easy to maintain

The package should never become a dumping ground for miscellaneous code.

---

# 🧠 Engineering Decision

During the initial planning phase, it was considered to place helpers, validators, and utility functions inside the Shared Package.

After reviewing the project architecture, this approach has been intentionally postponed.

### Why?

At this stage:

- Express.js architecture is not finalized.
- Validation library (Zod/Joi) has not been selected.
- Shared utilities have not yet been identified.
- Business requirements are still evolving.

Creating unnecessary modules now would likely introduce future refactoring.

Instead, the project follows the **YAGNI (You Aren't Gonna Need It)** principle.

> **Don't build something until there is a real need for it.**

This keeps the architecture clean and avoids premature abstraction.

---

# 🏗️ Package Architecture

```text
Customer App
        │
        │
Admin App
        │
        │
Backend API
        │
        ▼
Shared Package
```

Only truly reusable, framework-agnostic modules should flow into this package.

---

# 📁 Folder Structure

During Week 1, the Shared Package intentionally remains minimal.

```text
packages/
└── shared/
    ├── index.ts
    ├── README.md
    └── .gitkeep
```

This establishes the package structure without introducing unnecessary code.

---

# 📄 README.md

The package README should describe its purpose.

Example:

```md
# Shared Package

## Objective

The shared package contains reusable code that is framework-agnostic and can be consumed by:

- Customer App
- Admin App
- Backend API

## Rules

- Do not place business logic here.
- Do not place React components here.
- Do not place Express-specific code here.
- Only reusable cross-project modules belong here.

## Planned Modules

- Helpers
- Validators
- Formatters
- Shared Utilities
```

---

# 📦 Entry Point

**File**

```text
index.ts
```

Current implementation:

```ts
// Shared package entry point
```

At this stage, the file intentionally remains empty.

Exports will be added only when reusable modules exist.

---

# 🧩 Planned Modules

The following modules are planned for future development.

```text
Helpers

Validators

Formatters

Shared Utilities
```

These modules should only be created when the project actually requires them.

---

# 📖 Documentation

Documentation location:

```text
docs/
└── engineering/
    └── shared-package.md
```

Suggested content:

- Purpose
- Consumers
- Architecture
- Engineering Principles
- Best Practices
- Future Expansion

---

# 👥 Consumers

The Shared Package is intended to be consumed by:

```text
Customer Application

↓

Admin Application

↓

Backend API
```

Every consumer should import reusable modules from a single shared source.

---

# 📏 Package Principles

The Shared Package follows these engineering principles.

### Framework Independent

The package must not depend on:

- React
- Next.js
- Express
- MongoDB
- Browser APIs

---

### Generic

Modules should solve common problems, not application-specific ones.

---

### Reusable

If a module is only used once, it probably doesn't belong here.

---

### Maintainable

Small, focused modules are preferred over large utility collections.

---

# 🚫 Rules

## ❌ Never

- Place business logic inside the Shared Package.
- Add React Components.
- Add Express Middleware.
- Add Controllers.
- Add Services.
- Add Database Models.
- Add Framework-specific code.
- Create utilities "just in case."

---

## ✅ Always

- Keep modules framework-agnostic.
- Build reusable abstractions only when needed.
- Follow the YAGNI principle.
- Prefer composition over duplication.
- Keep the package lightweight.
- Export through a single entry point.

---

# 🧠 YAGNI Principle

Niirola officially adopts the **YAGNI (You Aren't Gonna Need It)** principle for the Shared Package.

This means:

- Do not build features before they are needed.
- Avoid premature abstractions.
- Delay implementation until a clear use case exists.
- Refactor only when duplication becomes meaningful.

This approach reduces technical debt and keeps the architecture simple.

---

# 🚀 Future Expansion

As the project matures, the Shared Package may include modules such as:

```text
helpers/

validators/

formatters/

date/

number/

string/

array/

object/

math/

currency/

slug/

storage/
```

These modules should only be introduced when they are required by more than one application.

---

# 🎯 Best Practices

- Keep the package minimal.
- Export through `index.ts`.
- Write framework-independent code.
- Reuse before creating new modules.
- Avoid unnecessary abstractions.
- Document every shared module.
- Review new additions carefully before placing them here.

---

# 🔒 Locked Decisions

The following engineering decisions are finalized.

- ✅ Shared Package Starts Empty
- ✅ Framework-independent Architecture
- ✅ No Business Logic
- ✅ No React Components
- ✅ No Express-specific Code
- ✅ Future-ready Structure
- ✅ YAGNI Principle Adopted
- ✅ Composition Over Duplication
- ✅ Single Entry Point (`index.ts`)

---

# 🎯 Final Decision

**Shared Package v1.0** is the official cross-project package for the Niirola monorepo.

During Week 1, the package intentionally contains only its foundational structure.

Reusable modules will be introduced gradually as genuine cross-project needs emerge, ensuring the package remains clean, maintainable, and aligned with professional software engineering practices.
