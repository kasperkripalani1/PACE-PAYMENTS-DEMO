# PACE Inkasso Platform - Technology Overview

## 1. Project Overview
PACE is a modern, comprehensive Debt Collection (Inkasso) Management Platform designed for the German market. It streamlines the entire debt collection lifecycle from case creation to dunning, legal escalation, and payment processing.

## 2. Core Features

### 🏛️ Dashboard & Analytics
- Real-time KPIs (Collection Rate, Active Cases, Revenue)
- Visual analytics using Recharts
- Quick action shortcuts

### 📁 Case Management
- **Centralized Case Files:** Full history, timeline, notes, and documents per case
- **Status Tracking:** Workflow from Open -> In Progress -> Legal -> Closed
- **Priority System:** Automated scoring to highlight high-value/risk cases
- **Bulk Operations:** CSV import for mass case creation

### 👥 Debtor Management
- **360° Profiles:** Contact history, multiple addresses, communication preferences
- **Risk Assessment:** Integrated risk scoring and insolvency flags
- **Blacklist Management:** Tracking of restricted debtors
- **Traceability:** History of all changes and interactions

### 🏢 Client (Creditor) Management
- **Client Portals:** Dedicated views for creditors
- **Custom Fee Structures:** Percentage, fixed, or tiered pricing models
- **SLA Tracking:** Monitoring of configured service level agreements
- **Automated Reporting:** Scheduled performance reports
- **Branding:** White-label options with client logos and colors

### ⚠️ Dunning Process (Mahnwesen)
- **Configurable Levels:** Flexible dunning strategies (e.g., 3-stage process)
- **Templates:** Dynamic PDF/Email generation
- **Automation:** Batch runs for due dunning letters
- **Financials:** Automatic interest and late fee calculation

### 💬 Communication & AI
- **Multi-channel:** Email, SMS, Letter support
- **AI Agents:** Automated negotiation and debtor support
- **Templates:** Standardized legal wording

## 3. Technology Stack

### 🎨 Frontend (Client)
- **Framework:** [React 19](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v3](https://tailwindcss.com/) with `tailwindcss-animate`
- **Component Library:** [shadcn/ui](https://ui.shadcn.com/) (based on Radix UI)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Data Fetching:** [TanStack Query](https://tanstack.com/query)
- **Routing:** [React Router v7](https://reactrouter.com/)
- **Visualization:** [Recharts](https://recharts.org/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Validation:** [Zod](https://zod.dev/)

### ⚙️ Backend (Server)
- **Language:** [Rust](https://www.rust-lang.org/) (Edition 2021)
- **Web Framework:** [Axum 0.7](https://github.com/tokio-rs/axum)
- **Runtime:** [Tokio](https://tokio.rs/)
- **Database Interface:** [SQLx 0.8](https://github.com/launchbadge/sqlx) (Async, compile-time checked queries)
- **Serialization:** [Serde](https://serde.rs/)
- **Authentication:** JWT with `jsonwebtoken`, password hashing with `argon2`
- **Error Handling:** `thiserror` & `anyhow`
- **Logging:** `tracing` & `tracing-subscriber`

### 🗄️ Database & Infrastructure
- **Database:** PostgreSQL
- **Containerization:** Docker & Docker Compose
- **Migrations:** SQLx Migrations

## 4. Architecture Standards
- **RESTful API:** Clean resource-oriented endpoints
- **Type Safety:** End-to-end type safety from DB to Frontend
- **Security:** JWT Auth, Input Validation, Parametrized SQL queries
- **Performance:** Async runtime, compiled Rust backend, optimized frontend bundle
