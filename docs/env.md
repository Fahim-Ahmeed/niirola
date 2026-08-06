# 🌿 Configure Environment Variables

> **Status:** 🔒 Locked  
> **Version:** v1.0  
> **Last Updated:** August 2026

---

# 🎯 Objective

Keep all project secrets and configurable values outside the source code by using **Environment Variables**.

Environment variables allow the application to behave differently across **Development**, **Testing**, and **Production** environments without changing the application's code.

This approach improves:

- Security
- Maintainability
- Deployment
- Scalability
- Team Collaboration

Professional applications should **never** store sensitive information directly in the source code.

---

# 🌿 Why Environment Variables?

Configuration values change depending on the environment.

Examples include:

- API URL
- Database URL
- JWT Secret
- Firebase Credentials
- Payment Gateway Keys
- Cloudinary Credentials

Instead of hardcoding these values, they should be loaded from environment files.

---

# 🏗️ Environment Strategy

Niirola separates configuration into two categories.

```text
Public Variables
        ↓
Backend Secrets
```

---

# 🌐 Public Variables (Frontend)

Public variables are safe to expose in the browser.

In **Next.js**, these variables must begin with:

```text
NEXT_PUBLIC_
```

Examples:

```text
NEXT_PUBLIC_APP_NAME

NEXT_PUBLIC_APP_URL

NEXT_PUBLIC_API_URL
```

These variables can be accessed from both:

- Client Components
- Server Components

---

# 🔐 Backend Variables

Sensitive variables should only exist on the backend.

Examples:

```text
PORT

MONGODB_URI

JWT_SECRET

JWT_EXPIRES_IN

COOKIE_SECRET
```

These values must **never** be exposed to the frontend.

---

# 📁 Step 1 — Create `.env.local`

Inside the customer application root:

```text
apps/
└── customer/
    ├── .env.local
```

Example:

```env
NEXT_PUBLIC_APP_NAME=Niirola
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

---

# 📁 Step 2 — Create `.env.example`

Create another file in the same location.

```text
apps/
└── customer/
    ├── .env.example
```

Example:

```env
NEXT_PUBLIC_APP_NAME=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_API_URL=
```

### Purpose

`.env.example` serves as documentation.

When another developer clones the project, they immediately know which environment variables are required.

**Never store real secrets inside `.env.example`.**

---

# 📁 Step 3 — Verify `.gitignore`

Ensure the environment files are ignored by Git.

Example:

```gitignore
.env*
```

or at minimum

```gitignore
.env.local
```

This prevents sensitive configuration from being committed to the repository.

---

# 🧪 Step 4 — Verify the Configuration

Temporarily test an environment variable.

```tsx
export default function HomePage() {
  console.log(process.env.NEXT_PUBLIC_APP_NAME);

  return <main>Niirola</main>;
}
```

Open the browser console.

Expected output:

```text
Niirola
```

After confirming it works, remove the temporary test code.

---

# 📂 Project Structure

### Frontend

```text
apps/
└── customer/
    ├── .env.example
    ├── .env.local
```

### Backend (Future)

```text
api/
├── .env
├── .env.example
```

---

# 🧩 Environment Variable Naming Convention

The project follows a consistent naming strategy.

## Frontend

```text
NEXT_PUBLIC_APP_NAME

NEXT_PUBLIC_APP_URL

NEXT_PUBLIC_API_URL
```

---

## Backend

```text
PORT

MONGODB_URI

JWT_SECRET

JWT_EXPIRES_IN

COOKIE_SECRET
```

Future variables may include:

```text
FIREBASE_PROJECT_ID

FIREBASE_PRIVATE_KEY

SSL_STORE_ID

SSL_STORE_PASSWORD

CLOUDINARY_CLOUD_NAME

CLOUDINARY_API_KEY

CLOUDINARY_API_SECRET
```

---

# 📏 Best Practices

- Store all configurable values in environment files.
- Keep secrets out of the source code.
- Use descriptive variable names.
- Separate frontend and backend configurations.
- Use `.env.example` to document required variables.
- Validate required environment variables during application startup.
- Use different environment files for different environments.

---

# 🌍 Environment Files

Depending on the environment, different files may be used.

```text
.env.local

.env.development

.env.production

.env.test

.env.example
```

Each environment can have its own configuration without modifying application code.

---

# 🚫 Rules

## ❌ Never

- Commit `.env.local` to Git.
- Store API keys inside components.
- Hardcode secrets in source code.
- Share production credentials publicly.
- Expose backend secrets using `NEXT_PUBLIC_`.

Example (Incorrect):

```ts
const JWT_SECRET = 'my-secret-key';
```

---

## ✅ Always

Store configuration in environment files.

Example:

```ts
process.env.NEXT_PUBLIC_API_URL;

process.env.NEXT_PUBLIC_APP_NAME;
```

Backend example:

```ts
process.env.JWT_SECRET;

process.env.MONGODB_URI;
```

---

# 🔒 Security Guidelines

Sensitive values should remain on the server.

Never expose:

- JWT Secret
- Database URI
- Cookie Secret
- Payment Gateway Secret
- Firebase Admin SDK Credentials
- Cloudinary Secret Keys

Only expose variables intended for public use.

---

# 🚀 Future Expansion

As the project grows, additional services will be configured through environment variables.

Examples include:

- Firebase Authentication
- MongoDB Atlas
- Cloudinary
- SSLCommerz
- Email Service
- Analytics
- Error Monitoring
- CDN Configuration

No application code should require modification when changing deployment environments.

---

# 🔒 Locked Decisions

The following environment configuration decisions are finalized.

- ✅ Environment Variables for All Configurable Values
- ✅ Public Variables Must Use `NEXT_PUBLIC_`
- ✅ Backend Secrets Remain Server-Side
- ✅ `.env.local` Ignored by Git
- ✅ `.env.example` Required
- ✅ No Hardcoded Secrets
- ✅ Separate Frontend & Backend Environment Files
- ✅ Environment-Based Configuration Strategy

---

# 🎯 Final Decision

**Environment Variables v1.0** is the official configuration strategy for the Niirola project.

Every configurable value must be managed through environment files rather than hardcoded in the source code.

This ensures the project remains **secure, maintainable, scalable, and deployment-ready** across all environments.
