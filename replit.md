# Overview

This Telegram Mini App platform allows users to earn points through various activities such as watching ads, completing tasks, participating in quests, and referring friends. These points can then be converted into real money (USD/EGP). The platform also features a comprehensive admin panel for managing tasks, quests, investments, and withdrawal requests, alongside a new proof-based "Big Task" system.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
The frontend is built with React and TypeScript using Vite, styled with Radix UI primitives and shadcn/ui via Tailwind CSS. State management uses TanStack Query for aggressive server state refetching, and Wouter handles client-side routing. The design emphasizes a component-based architecture, bottom navigation, and optimistic UI updates for a responsive mobile experience.

## Backend
The backend utilizes Node.js with Express.js and TypeScript, exposing a RESTful API for authentication, task management, quests, investments, and withdrawal/deposit handling. Express sessions with PostgreSQL storage manage user sessions. A key design includes an abstraction layer for database operations and Telegram Bot integration for notifications.

## Database
Drizzle ORM with Neon serverless PostgreSQL manages the database. The schema includes tables for users (with denormalized balances), various task types (app, link, ad), quests, investment packages, financial transactions (deposits, withdrawals), referral tracking, and administrative settings for points exchange, support, and withdrawal notifications.

## Authentication & Authorization
Authentication is handled via Telegram Web App's `initData` validation. The system integrates a referral mechanism that awards points to both referrers and referred users upon registration via deep links.

## Key Features & Design Decisions
- **Points Exchange Limits:** Global and per-withdrawal method minimums are enforced and configurable via the admin panel, with custom user messaging.
- **Floating Support Icon:** A configurable floating icon allows users to contact support directly through Telegram, with the support username managed in the admin panel.
- **Withdrawal Channel Notifications:** Automated Telegram channel notifications are sent upon withdrawal request approval, configurable by admins with detailed logging for troubleshooting.
- **Big Task System:** Replaces the previous investment page, allowing users to complete tasks by submitting proof (e.g., screenshots, text). Admins review submissions and approve/reject them, granting flexible rewards (points, USD, EGP, or coins). This system includes dedicated frontend components for user submissions and admin management.

# External Dependencies

## Third-Party Services
- **Neon Database:** Serverless PostgreSQL for data storage.
- **Telegram Bot API:** For webhook-based interactions, notifications, and direct app launch via Web App buttons.
- **LibTL Ad SDK:** Integrated for ad viewing monetization, awarding points per ad view with cooldowns and daily limits.

## Payment & Withdrawal Methods
- **Supported Currencies:** Internal Points, USD (stored in cents), and EGP (stored in piastres).
- **Configurable Methods:** Admins can configure various withdrawal and deposit methods.

## Deployment & Infrastructure
- **Platform:** Replit, utilizing environment variables for configuration (`DATABASE_URL`, `BOT_TOKEN`, `SESSION_SECRET`).
- **Keep-Alive System:** A self-ping mechanism prevents the Replit dyno from sleeping.
- **Build Process:** Vite for frontend, esbuild for backend, resulting in a single production entry point.