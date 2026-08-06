🚀 Task: Configure packages/types
🎯 Objective

পুরো Monorepo-তে Common Type Definitions Share করা।

এই Package ব্যবহার করবে:

Customer App
Admin App
API
📂 Folder Structure

packages/types-এর ভিতরে:

packages/
└── types/
├── index.ts
├── common.ts
├── api.ts
├── pagination.ts
└── status.ts
Step 1 — common.ts
export type ID = string;

export type Timestamp = string;
Step 2 — status.ts
export type Status =
| "idle"
| "loading"
| "success"
| "error";
Step 3 — pagination.ts
export interface Pagination {
page: number;
limit: number;
total: number;
totalPages: number;
}
Step 4 — api.ts
export interface ApiResponse<T> {
success: boolean;
message: string;
data: T;
}

export interface ApiError {
success: false;
message: string;
}

পরে Backend এবং Frontend—দুটোই একই Response Shape Follow করবে।

Step 5 — index.ts
export * from "./common";
export * from "./status";
export * from "./pagination";
export * from "./api";
📖 Documentation

নতুন File:

docs/engineering/shared-types.md

Content:

# Shared Types

## Objective

Provide reusable TypeScript types shared across Customer, Admin and API.

## Rules

- Keep domain-specific types separate.
- Share only reusable types.
- Avoid duplicate type definitions.
  🧠 Engineering Rule (Locked)

আমরা Type-গুলো তিন ভাগে ভাগ করব:

1. Shared Types ✅ (এখন)
   ID
   Pagination
   ApiResponse
   Status
2. Domain Types (Week 2)
   User
   Product
   Category
   Brand
   Order
   Cart
   Wishlist
   Review
3. Backend Types (পরে)
   JWT Payload
   Request Context
   Database Models

এতে Architecture পরিষ্কার থাকবে এবং Type গুলো অযথা পরিবর্তন করতে হবে না।

📝 Git Commit
git add .
git commit -m "feat(shared): establish shared types package"
git push
📊 Progress

Shared Foundation:

✅ Constants
✅ Config
✅ Types
⏳ Shared
