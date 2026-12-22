# CertiNova — Student Certificate Issuance & QR Verification

Full-stack application built with **Java 21, Spring Boot 3.5, PostgreSQL (Flyway migrations), ZXing QR codes, and React + TypeScript + Vite + Tailwind CSS**.

## Key Features
- **Certificate Categories**: Pre-seeded with **Internship**, **Course Completion**, **Project Completion**, and **Workshop / Participation** — plus full UI to add or edit custom categories (headings, completion phrases, body templates, ID prefixes, accent colors).
- **Scannable QR Verification**: Every issued certificate gets a unique ID (e.g. `NHTI26102`) and a high-contrast QR code (generated via ZXing on `/api/certificates/{code}/qr` and rendered inline in the certificate). Scanning the QR opens `/verify/{code}` showing live student details, authenticity status (`ACTIVE` / `REVOKED`), scan count, and PDF/PNG download options.
- **High-Fidelity Landscape Certificate Design**: A4 landscape emerald-and-gold frame, customizable top recognition badges, monogram logo, circular seal, cursive/uploaded signature, organization legal footer, and instant **PDF**, **PNG**, **QR PNG**, and **Print** export.
- **Bulk Excel Issuance & Batch Print**: Upload an Excel (`.xlsx` or `.xls`) file to issue an entire cohort at once and print all certificates cleanly.
- **Admin Login, Logout & Theme Toggle**: Database-backed session authentication (PBKDF2-HMAC-SHA256 password hashing + HttpOnly revocable sessions) protects admin endpoints while keeping QR verification pages public. Switch cleanly between Light and Dark themes (certificates always render as crisp white paper for export and printing).
- **Organization Settings**: Update issuer details, signatory, legal footer metadata, upload custom logo/seal/signature images, change the admin password, and configure the **Public Verification Base URL** for mobile phone QR scanning.

### Default Admin Credentials
On first startup (when `admin_users` is empty), CertiNova seeds an admin account configured via environment variables:
- `ADMIN_USERNAME` (default: `admin`)
- `ADMIN_PASSWORD` (default: `Admin@123`)
- `ADMIN_NAME` (default: `S. Haritha`)
- `ADMIN_EMAIL` (default: `admin@novahamo.local`)
- `AUTH_COOKIE_SECURE` (default: `false` for local HTTP; set `true` behind HTTPS)

Change the default password immediately in **Settings → Admin Account Password** or override via environment variables before deployment.

## Setup & Run

### 1. PostgreSQL Database
Create the database using `psql` or pgAdmin 4:
```powershell
psql -U postgres -f scripts/setup-db.sql
```
Flyway automatically runs `V1__init.sql` and `V2__seed_data.sql` on startup.

### 2. Spring Boot Backend (`http://localhost:8080`)
Set your PostgreSQL credentials in environment variables and start Spring Boot:
```powershell
cd backend
$env:DB_URL = "jdbc:postgresql://localhost:5432/certificate_db"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "<your-postgres-password>"
mvn spring-boot:run
```
*(Optional quick preview without PostgreSQL credentials: pass `-Dspring-boot.run.profiles=demo` to run with an in-memory H2 database in PostgreSQL compatibility mode.)*

### 3. React Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

### 4. Scanning QR Codes from a Phone
Open **Settings** in the app and change **QR Code Public Verification Base URL** from `http://localhost:5173` to your computer's local Wi-Fi IP (e.g. `http://192.168.1.10:5173`) or your deployed HTTPS domain.
