# Niroola – Cosmetics E-commerce Platform

A full-stack cosmetics e-commerce platform designed to simplify online shopping and streamline business operations through centralized product, order, inventory, and shipping management.

🌐 **Live Website:** https://www.niroolabd.com  
🌐 **Admin dashboard:** https://admin.niroolabd.com
📂 **GitHub Repository:** https://github.com/Fahim-Ahmeed/niroola

---

## 🚀 Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| State Management | Redux Toolkit, RTK Query |
| Authentication | Firebase Authentication, JWT |
| Styling | Tailwind CSS |
| Image Storage | Cloudinary |
| Deployment | Vercel, Render |

## ✨ Key Features

### Customer Storefront
- Responsive and user-friendly shopping experience.
- Product browsing, filtering, and variant selection.
- Shopping cart and checkout functionality.
- Customer profile and order history.
- Order tracking and status updates.

### Admin Dashboard
- Centralized dashboard for business operations.
- Product, category, and variant management.
- Order processing and management.
- Inventory tracking and stock management.
- Shipping zones, policies, and rate management.
- Courier assignment and shipment management.

### Backend & System Features
- RESTful API architecture.
- Secure authentication and authorization.
- MongoDB transaction-based inventory management.
- Automated stock deduction during order processing.
- Third-party courier service integration.
- Shipment status synchronization and webhook handling.
- Cloudinary-based image management.

## 🏗️ Project Architecture

The application follows a separated frontend and backend architecture.

```text
Niroola/
│
├── apps/
│   ├── customer/       # Customer storefront
│   └── admin/          # Admin dashboard
│
├── api/                # Express.js backend
│   └── src/
│       ├── controllers/
│       ├── services/
│       ├── models/
│       ├── routes/
│       └── middlewares/
│
└── README.md
```

## 🔧 Core Engineering Implementations

- **Inventory Consistency:** Implemented transaction-based stock deduction to maintain inventory accuracy during order processing.
- **Order Management:** Developed order lifecycle management with structured status transitions.
- **Shipping Integration:** Integrated courier providers and developed shipment creation, tracking, and webhook processing.
- **Authentication:** Implemented secure authentication and protected administrative operations.
- **Media Management:** Integrated Cloudinary for product and category image uploads.

## ⚙️ Local Development Setup

### Prerequisites
- Node.js
- npm
- MongoDB
- Firebase project credentials

### 1. Clone the Repository

```bash
git clone https://github.com/Fahim-Ahmeed/niroola.git
cd niroola
```

### 2. Install Dependencies

```bash
npm install
```

Install dependencies in the API directory separately if required by its package configuration.

### 3. Configure Environment Variables

Create the required `.env` files using the provided `.env.example` files.

Configure the necessary credentials for:
- MongoDB
- Firebase
- JWT
- Cloudinary
- Courier API providers
- Frontend API configuration

Never commit actual secrets or credentials.

### 4. Run Development Servers

Run the customer frontend, admin frontend, and backend using their respective package scripts.

### 5. Production Build

Use the build scripts defined in the respective package configurations.

---

## 👨‍💻 Developer

**Fahim Ahmed**  
Full Stack Developer

- GitHub: https://github.com/Fahim-Ahmeed

---

*Built with a focus on scalability, maintainability, secure operations, and real-world e-commerce workflows.*
