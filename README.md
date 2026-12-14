# V.V Real Estate — Full-Stack Consultation & Appointment Platform

Production-ready customer consultation, appointment scheduling, documentation advisory, and admin management platform built for **V.V Real Estate** (Established 2011 by R. Krishnamoorthy, Thiruvalangadu, Tiruvallur District, Tamil Nadu).

> **Confidentiality Design:** V.V Real Estate does not publicly list actual property inventory, plot availability, or private client prices. Customers submit requirements privately through the 8-step consultation wizard and receive personalized follow-up from the team.

---

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Motion, Lucide React, React Hook Form, Zod, Axios, i18next (English & Tamil + Noto Sans Tamil)
- **Backend:** Java 17, Spring Boot 3.4.3, Spring MVC, Spring Security (HttpOnly JWT Cookie + BCrypt-12), Spring Data JPA, Hibernate, Jakarta Validation, Flyway, Spring Actuator
- **Database:** MySQL 8.x / 9.x (H2 MySQL compatibility mode for isolated integration tests)
- **Testing:** JUnit 5, Mockito, Spring Boot MockMvc Integration Tests, Vitest, React Testing Library, Playwright E2E
- **Deployment:** Docker, Docker Compose, Nginx, Railway-ready Dockerfiles & `railway.toml`

---

## Prerequisites

- **Java:** JDK 17 or higher (tested with JDK 21 targeting Java 17)
- **Maven:** 3.9+ (or IntelliJ bundled Maven)
- **Node.js:** 20+ / 22+ and npm 10+
- **MySQL:** 8.0+ (or Docker Desktop for `docker compose up`)

---

## Project Structure

```
VV_Real_Estate/
├── backend/                  # Spring Boot REST API + Flyway migrations + JUnit tests
├── frontend/                 # React + Vite + TypeScript + Tailwind + Vitest + Playwright
├── docs/DEPLOYMENT.md        # Production Railway, Flyway, backup/restore, domain setup
├── docker-compose.yml        # Full-stack MySQL + Backend + Nginx Frontend orchestration
├── .env.example              # Environment variable template
└── README.md
```

---

## Local Setup & Running

### Option A: Docker Compose (Recommended)
1. Copy `.env.example` to `.env` and update passwords & `JWT_SECRET`.
2. Start all services:
   ```bash
   docker compose up --build -d
   ```
3. Access:
   - Public Website: `http://localhost`
   - Admin Portal: `http://localhost/admin/login`
   - Backend Health: `http://localhost:8080/actuator/health`

### Option B: Manual Local Development

1. **Create MySQL Database:**
   ```sql
   CREATE DATABASE vv_real_estate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'vv_app'@'localhost' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON vv_real_estate.* TO 'vv_app'@'localhost';
   FLUSH PRIVILEGES;
   ```
2. **Start Backend:**
   Set environment variables (`MYSQL_USER`, `MYSQL_PASSWORD`, `JWT_SECRET`, `ADMIN_INIT_USERNAME`, `ADMIN_INIT_PASSWORD`) and run:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

---

## Environment Variables

See [`.env.example`](.env.example) for the complete reference:
- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`
- `JWT_SECRET` (minimum 32–64 random characters)
- `COOKIE_SECURE`, `COOKIE_SAME_SITE`, `ALLOWED_ORIGINS`, `APP_PUBLIC_BASE_URL`
- `ADMIN_INIT_USERNAME`, `ADMIN_INIT_PASSWORD` (used only if `admin_users` table is empty)
- `OFFICE_UPLOAD_DIR`, `DATA_RETENTION_DAYS`
- `VITE_API_BASE_URL`, `VITE_SITE_URL`

---

## Administrator Account Initialization

On first boot, `AdminInitializer` checks `admin_users`. If empty and `ADMIN_INIT_PASSWORD` is non-blank, it creates the first administrator account hashed with BCrypt (strength 12). Never hardcode production credentials in source files.

---

## REST API Overview

### Public Endpoints (`/api/public/*`)
- `GET /api/public/business-info` — Confirmed business info, hours, and office photo URL
- `GET /api/public/services` — Active business & government service entries
- `GET /api/public/locations` — Active service areas
- `GET /api/public/budget-options?transactionType=BUY|RENT|LEASE` — Configurable budget ranges
- `GET /api/public/available-slots?date=YYYY-MM-DD` — IST time slots respecting working hours, blocked ranges, and booked appointments
- `GET /api/public/testimonials` — Only customer-consented & admin-approved feedback
- `POST /api/public/enquiries` — Submit consultation wizard, contact form, or quick WhatsApp enquiry
- `POST /api/public/appointments` — Book appointment for an existing enquiry reference
- `GET /api/public/appointment-management?token=...` — Secure unguessable token view
- `POST /api/public/appointment-reschedule` & `POST /api/public/appointment-cancel`
- `GET /api/public/feedback?token=...` & `POST /api/public/feedback`

### Admin Endpoints (`/api/admin/*` — Requires `VV_ADMIN_TOKEN` HttpOnly Cookie)
- `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `GET /api/admin/auth/me`
- `GET /api/admin/dashboard`, `GET /api/admin/reports`
- `GET /api/admin/customers`, `DELETE /api/admin/customers/{id}`
- `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/{id}`, `GET /api/admin/enquiries/export`
- `GET /api/admin/follow-ups`, `POST /api/admin/follow-ups`, `PATCH /api/admin/follow-ups/{id}`
- `GET /api/admin/appointments`, `POST /api/admin/appointments`, `PATCH /api/admin/appointments/{id}`
- `GET /api/admin/blocked-slots`, `POST /api/admin/blocked-slots`, `DELETE /api/admin/blocked-slots/{id}`
- `GET /api/admin/feedback`, `PATCH /api/admin/feedback/{id}`
- `GET /api/admin/settings`, `PUT /api/admin/settings`, `POST /api/admin/settings/office-photo`
- `POST /api/admin/retention/purge`, `GET /api/admin/audit-logs`

---

## Testing Commands

- **Backend Unit & Integration Tests:**
  ```bash
  cd backend && mvn test
  ```
- **Frontend Unit Tests (Vitest):**
  ```bash
  cd frontend && npm test
  ```
- **Frontend Production Build:**
  ```bash
  cd frontend && npm run build
  ```
- **Playwright End-to-End Tests:**
  ```bash
  cd frontend && npx playwright install chromium && npm run e2e
  ```

---

## Troubleshooting

1. **Office Photograph:** No photo file was present in the initial workspace folder, so a representative office image was placed at `frontend/public/images/office-photo.jpg`. Replace it in Admin Portal → Settings → Office Photograph (or replace that file directly).
2. **Legal Policies:** `/privacy` and `/terms` contain draft legal policies clearly flagged for client review prior to production launch.
3. **Database Connection Errors:** Confirm MySQL is running, `vv_real_estate` exists, and `MYSQL_USER` / `MYSQL_PASSWORD` match `.env`.
