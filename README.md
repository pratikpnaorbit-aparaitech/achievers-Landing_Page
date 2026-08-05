# Achievers Academy

Achievers Academy is a React and Node.js application for academy operations. It includes the public landing page, role-based login, admin account control, student fee and installment tracking, teacher salary management, enquiries, email notifications, and Razorpay payment support.

## Technology

- Frontend: React 19, Vite, JavaScript, Axios, React Router
- Backend: Node.js, Express, JavaScript
- Database: MongoDB with Mongoose
- Authentication: JWT and bcrypt
- Payments: Razorpay
- Email: Brevo API or SMTP through Nodemailer

## Roles and access

- Admin: manages student and teacher accounts, custom PCB/PCM batches, exam-wise allocation, subject-teacher assignment, and accountant login access.
- Accountant: manages fee plans, installments, payments, expenses, income, salaries and financial reports in the separate Accounts Dashboard. Student, teacher and batch changes are not permitted.
- Student: logs in with administrator-created credentials, views fee and installment status, and pays pending installments through Razorpay.
- Teacher: logs in with administrator-created credentials and views salary history and summaries.

Public registration is intentionally disabled. Only the administrator can create student and teacher accounts.

## Accounts workspace

The accountant dashboard includes the accounts workspace for fee collection, dated installment schedules, payment receipts, expenses, other income, salary tracking and CSV/PDF-friendly reporting. Each installment can have its own amount and due date—for example, a ₹60,000 fee can be split into three ₹20,000 installments on dates selected by the accountant.

Academic data follows `Stream → Target exam → Batch → Subject teacher`. Admin can create unlimited custom batches such as `PCB NEET A` or `PCM CET Evening`, allocate a teacher subject-by-subject, and admit a student directly into the matching batch. Teachers can only see batches and students explicitly assigned to them.

Fee reminders run every hour while the API is online. From five days before a due date through the due date, one reminder is sent each day to the parent email (or student email if no parent email is saved), and an internal follow-up alert is sent to active administrators. A salary due reminder is sent to the finance team two days before a pending salary record's due date. Set `ACCOUNTANT_EMAIL` to also receive the internal finance alerts; `FINANCE_TIME_ZONE` defaults to `Asia/Kolkata`.

## Local setup

Requirements:

- Node.js 20 or newer
- A MongoDB connection
- Optional Brevo and Razorpay credentials

Install the frontend and backend dependencies:

```bash
npm install
npm --prefix backend install
```

Create local environment files:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

The backend can reuse email, Razorpay, JWT, and initial admin credentials from the Service Hub environment by setting `SHARED_ENV_PATH`. Academy records remain isolated through `MONGO_DB_NAME=achievers_academy`. Set `ACADEMY_MONGO_URI` when the academy must use a completely separate MongoDB connection.

Never commit real credentials or `.env` files.

## Run locally

Start the API:

```bash
npm run dev:server
```

In another terminal, start the frontend:

```bash
npm run dev:client
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:5001`
- Health check: `http://localhost:5001/api/health`

The first API startup creates or updates the administrator account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Verification

```bash
npm run lint
npm run build
EMAIL_ENABLED=false npm --prefix backend run smoke
```

The smoke test verifies administrator login, student and teacher lifecycle operations, inactive-account blocking, fee installments and offline payment, salary management, role dashboards, and cleanup of temporary test accounts.
