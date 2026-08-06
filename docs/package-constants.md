# 📦 Shared Constants v1.0

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Create a centralized and reusable **Shared Constants System** for the entire Niirola application.

The goal is to eliminate repeated hardcoded values and establish a single source of truth for application-wide constants shared across the **Customer App**, **Admin App**, and **API**.

Using shared constants improves:

- Consistency
- Maintainability
- Scalability
- Readability
- Developer Experience

---

# 🌿 Design Philosophy

A constant should exist only once.

If a value is used in multiple places, it belongs inside the **Shared Constants Package**, not inside components, services, or business logic.

The system follows three principles:

- Reusable
- Predictable
- Centralized

---

# 🏗️ Architecture

```text
Application
      ↓
Shared Packages
      ↓
Constants
      ↓
Application Modules
```

Every application imports constants from a single shared package.

---

# 📁 Folder Structure

```text
packages/
└── constants/
    ├── index.ts
    ├── app.ts
    ├── api.ts
    ├── auth.ts
    ├── roles.ts
    └── routes.ts
```

As the project grows, additional constant files may be added.

---

# 📦 Application Constants

**File**

```text
app.ts
```

Stores application-wide metadata.

Example:

```ts
export const APP_NAME = 'Niirola';

export const APP_TAGLINE = 'Glow. Smile. Repeat.';

export const APP_VERSION = '1.0.0';
```

### Usage

- Website Title
- Metadata
- Footer
- About Page
- Documentation

---

# 🌐 API Constants

**File**

```text
api.ts
```

Stores API-related constants.

Example:

```ts
export const API_VERSION = 'v1';

export const API_PREFIX = '/api/v1';
```

### Rules

Do **not** store environment-specific URLs here.

❌ Wrong

```ts
export const API_URL = 'http://localhost:5000';
```

✅ Correct

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

API URLs belong inside environment variables.

---

# 👤 User Roles

**File**

```text
roles.ts
```

Defines application roles.

Example:

```ts
export const USER_ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
} as const;
```

### Usage

- Authorization
- RBAC
- Route Protection
- Dashboard Permissions

---

# 🔐 Authentication Constants

**File**

```text
auth.ts
```

Stores supported authentication providers.

Example:

```ts
export const AUTH_PROVIDER = {
  EMAIL: 'email',
  GOOGLE: 'google',
} as const;
```

### Future Providers

Possible future additions:

```text
Facebook

Apple

GitHub
```

---

# 🛣 Route Constants

**File**

```text
routes.ts
```

Stores application route paths.

Example:

```ts
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  LOGIN: '/login',
  REGISTER: '/register',
} as const;
```

### Benefits

- Prevent typos
- Easier refactoring
- Centralized routing
- Better autocomplete

---

# 📦 Barrel Export

**File**

```text
index.ts
```

Export all constants from one place.

```ts
export * from './app';
export * from './api';
export * from './auth';
export * from './roles';
export * from './routes';
```

Now imports become cleaner.

```ts
import { APP_NAME, ROUTES, USER_ROLES } from '@niirola/constants';
```

Workspace aliases will be configured later.

---

# 📚 Future Expansion

As Niirola grows, additional constant files will be added.

Example:

```text
status.ts

pagination.ts

payment.ts

order.ts

inventory.ts

review.ts

theme.ts

validation.ts

storage.ts

messages.ts
```

Each file should have a single responsibility.

---

# 📏 Naming Convention

Constants should follow UPPER_SNAKE_CASE.

Examples:

```ts
APP_NAME;

API_VERSION;

DEFAULT_PAGE_SIZE;

MAX_UPLOAD_SIZE;

DEFAULT_LANGUAGE;
```

Objects should also use UPPER_SNAKE_CASE.

```ts
USER_ROLES;

AUTH_PROVIDER;

ORDER_STATUS;

PAYMENT_METHODS;
```

---

# 📖 Usage Principles

Use constants whenever a value:

- Appears more than once
- Represents application configuration
- Is unlikely to change frequently
- Is shared across multiple applications

Constants help eliminate duplicated values.

---

# 🚫 Rules

## ❌ Never

- Hardcode repeated values.
- Duplicate route strings.
- Duplicate role names.
- Duplicate API version strings.
- Store secrets inside constants.
- Store environment-specific values inside constants.

Examples:

```ts
'/products';

'/login';

'customer';

'admin';

'v1';
```

These should always come from shared constants.

---

## ✅ Always

Use constants.

Example:

```ts
ROUTES.PRODUCTS;

USER_ROLES.ADMIN;

API_VERSION;

APP_NAME;
```

Environment-specific values must come from:

```text
.env

.env.local

.env.production
```

---

# 🌍 Environment Separation

Shared constants and environment variables have different responsibilities.

| Shared Constants | Environment Variables       |
| ---------------- | --------------------------- |
| Fixed Values     | Environment-specific Values |
| Route Names      | API URL                     |
| User Roles       | Database URI                |
| API Version      | JWT Secret                  |
| Status Values    | Cloudinary Keys             |
| Application Name | Firebase Credentials        |

Never mix these two concepts.

---

# 📄 Documentation

Documentation file:

```text
docs/
└── engineering/
    └── shared-constants.md
```

Documentation should explain:

- Purpose
- Folder Structure
- Naming Convention
- Usage Rules
- Best Practices

---

# 🎯 Best Practices

- Create constants only for reusable values.
- Keep files small and focused.
- Group constants by responsibility.
- Avoid giant constant files.
- Export through a single barrel file.
- Use TypeScript `as const` where appropriate.
- Share constants across Customer, Admin, and API.

---

# 🔒 Locked Decisions

The following decisions are finalized.

- ✅ Centralized Shared Constants Package
- ✅ One Responsibility Per Constant File
- ✅ UPPER_SNAKE_CASE Naming
- ✅ Barrel Export (`index.ts`)
- ✅ Shared Across Customer, Admin & API
- ✅ No Hardcoded Repeated Values
- ✅ Environment Values Stay in `.env`
- ✅ API URLs Never Stored in Constants

---

# 🎯 Final Decision

**Shared Constants v1.0** is the official constant management strategy for the Niirola project.

Every reusable, fixed application value must be defined inside the **Shared Constants Package**.

Environment-specific values must remain inside **Environment Variables**, ensuring a clear separation between configuration and application constants.

This approach guarantees a clean, scalable, and maintainable codebase across the entire Niirola ecosystem.
