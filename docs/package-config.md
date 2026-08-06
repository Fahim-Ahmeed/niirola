# ⚙️ Shared Configuration v1.0

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Create a centralized **Shared Configuration System** for the Niirola project.

Unlike constants, configuration values may depend on the runtime environment or application behavior.

The primary goal is to provide a single, reliable entry point for accessing application configuration while keeping runtime values organized, maintainable, and scalable.

---

# 🌿 Design Philosophy

Niirola separates **Constants** from **Configuration**.

```text
Constants
        ↓
Fixed Values
        ↓
Never Change

Configuration
        ↓
Runtime Values
        ↓
May Change Per Environment
```

This separation improves maintainability and keeps responsibilities clear.

---

# 🧠 Constants vs Configuration

| Constants    | Configuration         |
| ------------ | --------------------- |
| Fixed Values | Runtime Values        |
| APP_NAME     | API URL               |
| USER_ROLES   | Environment Variables |
| ROUTES       | Feature Flags         |
| API_VERSION  | Runtime Settings      |
| ORDER_STATUS | Upload Limits         |

**Rule:**

- **Constants** describe the application.
- **Configuration** controls how the application behaves.

---

# 🏗️ Configuration Architecture

```text
Environment Variables
            ↓
Configuration Layer
            ↓
Application
            ↓
Features & Components
```

Every application should access runtime values through the **Configuration Layer**, never directly from environment variables.

---

# 📁 Folder Structure

```text
packages/
└── config/
    ├── index.ts
    ├── app.ts
    ├── env.ts
    ├── feature-flags.ts
    └── runtime.ts
```

Each configuration file has a single responsibility.

---

# 📦 Application Configuration

**File**

```text
app.ts
```

Stores application metadata.

Example:

```ts
export const appConfig = {
  name: 'Niirola',
  version: '1.0.0',
  tagline: 'Glow. Smile. Repeat.',
} as const;
```

### Usage

- Metadata
- Header
- Footer
- SEO
- Documentation

---

# 🌍 Environment Configuration

**File**

```text
env.ts
```

Centralizes access to public environment variables.

Example:

```ts
export const envConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME,
  appUrl: process.env.NEXT_PUBLIC_APP_URL,
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
} as const;
```

---

## Engineering Decision

The entire application should **never access `process.env` directly**.

❌ Avoid

```ts
process.env.NEXT_PUBLIC_API_URL;
```

✅ Always use

```ts
import { envConfig } from '@niirola/config';

envConfig.apiUrl;
```

This creates a single source of truth for all environment variables.

---

# 🚩 Feature Flags

**File**

```text
feature-flags.ts
```

Feature Flags allow functionality to be enabled or disabled without changing business logic.

Example:

```ts
export const featureFlags = {
  wishlist: true,
  reviews: true,
  coupons: false,
  socialLogin: true,
} as const;
```

### Benefits

- Progressive Rollout
- A/B Testing
- Feature Toggle
- Temporary Disable
- Faster Deployment

---

# ⚙️ Runtime Configuration

**File**

```text
runtime.ts
```

Stores runtime settings that affect application behavior.

Example:

```ts
export const runtimeConfig = {
  paginationLimit: 12,
  maxUploadSizeMB: 5,
} as const;
```

### Examples

- Pagination
- Upload Limits
- Cache Duration
- Retry Count
- Session Timeout

---

# 📦 Barrel Export

**File**

```text
index.ts
```

Export all configuration from a single entry point.

```ts
export * from './app';
export * from './env';
export * from './feature-flags';
export * from './runtime';
```

Now configuration becomes easy to import.

```ts
import { appConfig, envConfig, runtimeConfig, featureFlags } from '@niirola/config';
```

---

# 🔒 Environment Variable Access Policy

The project follows a strict engineering rule.

```text
Environment Variables

        ↓

env.ts

        ↓

Application
```

Environment variables should only be accessed inside **env.ts**.

Every other file should consume `envConfig`.

---

# 📖 Documentation

Documentation location:

```text
docs/
└── engineering/
    └── shared-config.md
```

The documentation should describe:

- Configuration Strategy
- Folder Structure
- Runtime Configuration
- Feature Flags
- Environment Access Policy
- Best Practices

---

# 📏 Configuration Rules

## Runtime Configuration

Store values that may differ across environments.

Examples:

- API URL
- Feature Flags
- Pagination Limit
- Upload Size
- Timeout Values

---

## Never Store

- JWT Secret
- MongoDB URI
- Cloudinary Secret
- Payment Secret
- Firebase Admin Credentials

Backend secrets belong exclusively to the backend.

---

# 🌍 Frontend vs Backend Configuration

### Frontend

```text
NEXT_PUBLIC_APP_NAME

NEXT_PUBLIC_APP_URL

NEXT_PUBLIC_API_URL
```

Accessible through:

```ts
envConfig;
```

---

### Backend

```text
JWT_SECRET

MONGODB_URI

COOKIE_SECRET

SMTP_PASSWORD
```

Accessible only inside the backend.

---

# 🚀 Future Expansion

The configuration package may later include:

```text
analytics.ts

storage.ts

cache.ts

payment.ts

firebase.ts

cloudinary.ts

email.ts

security.ts

theme.ts
```

Each file should remain focused on a single concern.

---

# 🎯 Best Practices

- Access environment variables through `envConfig`.
- Keep configuration centralized.
- Separate runtime configuration from constants.
- Keep configuration files small and focused.
- Use TypeScript `as const`.
- Validate required environment variables during application startup.
- Make configuration predictable and discoverable.

---

# 🚫 Rules

## ❌ Never

- Access `process.env` throughout the application.
- Hardcode runtime values.
- Store secrets inside the frontend.
- Mix constants with configuration.
- Duplicate runtime settings.

Example (Incorrect)

```ts
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
```

---

## ✅ Always

```ts
import { envConfig } from '@niirola/config';

const apiUrl = envConfig.apiUrl;
```

Configuration should always flow through the shared configuration layer.

---

# 🧩 Engineering Decision

The project adopts a centralized environment access strategy.

```text
process.env

        ↓

env.ts

        ↓

envConfig

        ↓

Entire Application
```

### Why?

- Single Source of Truth
- Easier Refactoring
- Better Maintainability
- Simpler Testing
- Centralized Validation
- Future Zod Integration
- Cleaner Codebase

This pattern is commonly used in large-scale production applications.

---

# 🔒 Locked Decisions

The following configuration decisions are finalized.

- ✅ Dedicated Shared Configuration Package
- ✅ Runtime Values Stored in Configuration
- ✅ Constants & Configuration Separated
- ✅ Feature Flags Supported
- ✅ Centralized Environment Variable Access
- ✅ No Direct `process.env` Usage Across the App
- ✅ Barrel Export (`index.ts`)
- ✅ Future-ready for Environment Validation (Zod)
- ✅ Secrets Never Stored in Frontend Configuration

---

# 🎯 Final Decision

**Shared Configuration v1.0** is the official runtime configuration strategy for the Niirola project.

All runtime values must flow through the **Shared Configuration Package**, ensuring a clean separation between **Constants**, **Configuration**, and **Environment Variables**.

This architecture provides a scalable, maintainable, and enterprise-ready foundation for the entire Niirola ecosystem.
