# Task 01 – Secure User Authentication System

A full-stack, responsive **Secure User Authentication System** built with **React (Vite)**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)** featuring **JWT authentication via HTTP-only cookies**, **bcrypt password hashing**, **input validation & sanitization**, and **Role-Based Access Control (RBAC)**.

---

## Features

- **User Registration**: Full Name, Email, Password, and Confirm Password with real-time password strength checklist, client/server validation, duplicate email protection, and bcrypt hashing.
- **User Login & Password Reset**: Secure credential verification, JWT generation stored in HTTP-only cookies, password visibility toggles, loading states, and Forgot/Reset Password flow.
- **Protected User Dashboard**: Displays welcome greeting, profile info (with editable name), account timestamps, and secure logout.
- **Role-Based Access Control (RBAC)**: Supports `user` and `admin` roles. Standard users are restricted from `/admin` and `/api/admin/*`; administrators can view system metrics, update user roles, and remove accounts.
- **Security Hardening**:
  - `bcrypt` password hashing (never returned in API responses)
  - JWT secrets stored in environment variables (`.env`)
  - HTTP-only, `SameSite=Lax` cookies (`Secure` in production)
  - `helmet` security headers & strict CORS (`credentials: true`)
  - `express-rate-limit` on authentication endpoints
  - NoSQL operator (`$` / `.`) and prototype-pollution sanitization + `express-validator`

---

## Project Structure

```text
UserAuthentication/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── env.js
│   │   ├── controllers/
│   │   │   ├── adminController.js
│   │   │   └── authController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   ├── sanitize.js
│   │   │   └── validate.js
│   │   ├── models/
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   └── authRoutes.js
│   │   └── utils/
│   │       ├── AppError.js
│   │       ├── asyncHandler.js
│   │       ├── seedAdmin.js
│   │       └── token.js
│   └── tests/
│       └── auth.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/
        │   └── axiosClient.js
        ├── components/
        │   ├── layout/
        │   ├── routing/
        │   └── ui/
        ├── context/
        │   ├── AuthContext.jsx
        │   └── ToastContext.jsx
        ├── pages/
        ├── test/
        └── utils/
```

---

## Prerequisites

- **Node.js** v18+ (tested on v24.22.1)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

---

## Installation & Setup

### 1. Backend Setup

```bash
cd UserAuthentication/backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set a strong `JWT_SECRET` (for example, generate one via):

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Start the backend server:

```bash
npm run dev
```

The API server runs on `http://localhost:5000`.

#### Optional: Create an Admin User

```bash
# PowerShell example:
$env:ADMIN_NAME="System Admin"; $env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="StrongAdminPassword!1"; npm run seed:admin
```

### 2. Frontend Setup

```bash
cd UserAuthentication/frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs on `http://localhost:5173`.

---

## Running Tests & Build Verification

### Backend Integration Tests (Express + MongoDB)

```bash
cd UserAuthentication/backend
npm test
```

Covers:
1. Successful user registration & bcrypt hashing
2. Duplicate email rejection
3. Successful login & HTTP-only cookie issuance
4. Invalid password handling
5. Unauthenticated / invalid / expired token rejection
6. Logout cookie clearing & session revocation
7. Role-based access control (`user` vs `admin`)

### Frontend Routing & Component Tests + Production Build

```bash
cd UserAuthentication/frontend
npm test
npm run build
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register new user (`role: 'user'`) |
| `POST` | `/api/auth/login` | Public | Login & issue HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `POST` | `/api/auth/forgot-password` | Public | Generate password reset token |
| `POST` | `/api/auth/reset-password/:token` | Public | Reset password using token |
| `GET` | `/api/auth/me` | Protected | Get authenticated user profile |
| `PATCH` | `/api/auth/me` | Protected | Update authenticated user name |
| `GET` | `/api/admin/dashboard` | Admin | View user stats and directory |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Update another user's role |
| `DELETE` | `/api/admin/users/:id` | Admin | Delete another user account |
