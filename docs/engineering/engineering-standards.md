Niirola Engineering Standards v1.0
🎯 Purpose

একটি Consistent, Scalable এবং Maintainable Codebase তৈরি করা।

📁 Project Structure Rules

একটি Folder = একটি Responsibility।

✅ ভালো

components/
    ui/
    layout/
    business/

❌ খারাপ

components/
    misc/
    new/
    temp/
📄 File Naming Convention
Type	Convention	Example
React Component	PascalCase	ProductCard.tsx
Hook	camelCase	useCart.ts
Utility	camelCase	formatPrice.ts
Constant	camelCase	routes.ts
Type	camelCase	product.types.ts
CSS	kebab-case	globals.css
Assets	kebab-case	hero-banner.webp
📂 Folder Naming

সব Folder

kebab-case

উদাহরণ:

product-card/
checkout-summary/
📦 Component Structure

প্রতিটি বড় Component:

ProductCard/

index.ts

ProductCard.tsx

ProductCard.types.ts

ProductCard.constants.ts (Optional)

ProductCard.utils.ts (Optional)

Small Component হলে শুধু

Button.tsx

যথেষ্ট।

📤 Export Rules

আমি Final Recommendation দিচ্ছি:

✅ Named Export
export function Button() {}

❌

export default Button

কেন?

Auto Import ভালো কাজ করে।
Rename Safe।
Refactoring সহজ।
Large Project-এর জন্য Best Practice।

Exception: শুধুমাত্র Next.js App Router-এর বিশেষ File (page.tsx, layout.tsx, loading.tsx, error.tsx, not-found.tsx) এ Default Export ব্যবহার হবে। এটা Next.js-এর নিয়ম।

📥 Import Order

সব File-এ একই Rule।

1. React / Next

2. Third-party

3. Internal Aliases (@/)

4. Relative Imports

5. Types

6. CSS
🏷 Import Alias

সবসময়

@/

ব্যবহার করব।

@/components

@/lib

@/theme

@/hooks
🎯 Component Rules

একটি Component

↓

একটি Responsibility।

Button

↓

Button

Card

↓

Card

Business Logic থাকবে না।

📜 Function Rules

Arrow Function।

const formatPrice = () => {}

Component

export function ProductCard(){}
🔤 Variable Naming
Item	Convention
Variable	camelCase
Function	camelCase
Component	PascalCase
Interface	PascalCase
Type	PascalCase
Enum	PascalCase
🧩 TypeScript Rules

Interface vs Type

Final Recommendation
Domain Model → interface

Union / Utility → type

Example

interface Product {}

type Status = "draft" | "published"
❌ any ব্যবহার

Rule:

Never

Prefer

unknown

Generics

Proper Types
📝 Comments

Comment কেন লিখব?

Business Logic Explain করতে।

Comment লিখব না

Code Explain করতে।

⚠ Error Handling

সব Async Code

try

↓

catch

↓

central handler
🌐 API Rules

API Call

↓

services/

Component-এর ভিতরে Axios Call না।

🪝 Hook Rules

সব Custom Hook

hooks/

থাকবে।

নাম

useCart

useAuth

useWishlist
🧪 Testing Strategy

Version 1

Unit Test Optional

Version 2

Vitest + React Testing Library

📦 Git Commit Convention

আমরা Conventional Commit Follow করব।

feat:
fix:
refactor:
style:
docs:
test:
build:
ci:
chore:
perf:

উদাহরণ:

feat(customer): add product card

fix(api): resolve order validation

docs(project): update architecture
🌿 Git Branch Strategy

Version 1

main

শুধু Main Branch।

Version 2

main

develop

feature/*
🔀 Pull Request

বর্তমানে প্রয়োজন নেই।

Future Team-এর জন্য থাকবে।

🎨 Formatting Rules
ESLint বাধ্যতামূলক
Prettier বাধ্যতামূলক
Auto Format On Save
📱 Responsive Rule

সব Component

Mobile First।

♿ Accessibility
Semantic HTML
Keyboard Support
Focus Visible
Alt Text

Mandatory।

📚 Documentation Rule

প্রতিটি বড় Module শেষ হলে:

README Update
Architecture Update (যদি পরিবর্তন হয়)
Git Commit
Notion Progress Update
🚫 Strictly Forbidden

❌ Inline Style

❌ Hardcoded Color

❌ Hardcoded Spacing

❌ Business Logic in UI

❌ Duplicate Components

❌ Circular Import

❌ console.log() Commit করা (Debug শেষ হলে Remove)

❌ TODO রেখে Feature Complete ঘোষণা করা

🏗 Development Workflow

প্রতিটি Feature Follow করবে:

Requirement
        ↓
Architecture
        ↓
Implementation
        ↓
Responsive Test
        ↓
Accessibility Check
        ↓
Refactor
        ↓
Git Commit
        ↓
Documentation
🔒 Engineering Standards (Locked)
Single Responsibility
Named Exports (Next.js special files ব্যতীত)
Mobile First
Token Driven UI
Conventional Commits
ESLint + Prettier
Strong TypeScript
Reusable Components
Clean Architecture
Documentation First