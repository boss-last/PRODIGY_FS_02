# PRODIGY_FS_02 — Employee Management System

<div align="center">

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

**Prodige Infotech Internship | Full Stack Track | Task 2**

A full-stack Employee Management System (EMS) with CRUD operations, JWT authentication, role-based access control, real-time search/filtering, and an analytics dashboard.

</div>

---

## ✨ Features

### Employee Management (CRUD)
- ✅ Create new employees with full validation
- ✅ Read / Browse all employees with search & filters
- ✅ Update employee details via modal form
- ✅ Delete employees (admin only)
- ✅ Quick status updates (Active / On Leave / Terminated / Probation)
- ✅ Detail drawer with full employee profile

### Search & Filtering
- ✅ Full-text search (name, email, position, ID)
- ✅ Filter by Department (10 departments)
- ✅ Filter by Status
- ✅ Paginated results

### Dashboard & Analytics
- ✅ KPI cards (total, active, avg salary, departments)
- ✅ Headcount by department bar chart (Recharts)
- ✅ Status distribution pie chart (Recharts)

### Authentication & Security
- ✅ JWT access tokens
- ✅ 3 user roles: **Admin**, **HR**, **Viewer**
- ✅ Protected API routes per role
- ✅ Input validation (server + client side)
- ✅ Rate limiting on login endpoint
- ✅ Sign Up / Sign In on Login page

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router v6, Recharts, Axios |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT, bcryptjs (12 rounds) |
| **Security** | Helmet, CORS, Rate limiting, express-validator |
| **DevOps** | Docker (MongoDB container) |

---

## 📁 Project Structure

```
PRODIGY_FS_02/
├── docker-compose.yml          # MongoDB via Docker
├── backend/
│   ├── config/seed.js          # DB seeder with demo data
│   ├── controllers/
│   │   ├── authController.js
│   │   └── employeeController.js
│   ├── middleware/auth.js       # JWT protect + RBAC
│   ├── models/
│   │   ├── User.js
│   │   └── Employee.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── employees.js
│   ├── .env
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── ConfirmDialog.jsx
    │   │   │   ├── ProtectedRoute.jsx
    │   │   │   └── Sidebar.jsx
    │   │   └── employees/
    │   │       ├── EmployeeDrawer.jsx
    │   │       └── EmployeeModal.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── ToastContext.jsx
    │   ├── pages/
    │   │   ├── DashboardPage.jsx
    │   │   ├── EmployeesPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   └── SettingsPage.jsx
    │   ├── utils/api.js
    │   ├── App.jsx
    │   └── App.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Setup & Run

### Prerequisites
- Node.js 18+
- Docker Desktop (for MongoDB)

### 1. Start MongoDB with Docker
```bash
docker-compose up -d
```

### 2. Backend
```bash
cd backend
npm install
npm run seed   # Load demo data (8 employees + 3 users)
npm run dev    # Start on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev    # Start on http://localhost:5173
```

---

## 🌐 API Endpoints

| Method | Route | Role | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/register` | Public | Create account |
| GET | `/api/auth/me` | Auth | Current user |
| GET | `/api/employees` | Auth | List + search + filter |
| GET | `/api/employees/stats` | Auth | Dashboard stats |
| GET | `/api/employees/:id` | Auth | Employee detail |
| POST | `/api/employees` | HR/Admin | Create employee |
| PUT | `/api/employees/:id` | HR/Admin | Update employee |
| DELETE | `/api/employees/:id` | Admin | Delete employee |
| PATCH | `/api/employees/:id/status` | HR/Admin | Quick status update |

---

## 👥 Demo Credentials

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Admin** | admin@prodigy.com | Admin@123 | Full access |
| **HR** | hr@prodigy.com | Hr@12345 | Create & edit |
| **Viewer** | viewer@prodigy.com | View@123 | Read only |

---

## 💡 Lessons Learned

- Designing RESTful APIs with role-based access control middleware
- MongoDB aggregation pipelines for analytics (avg salary, count by dept)
- Auto-generating sequential employee IDs using Mongoose pre-save hooks
- React context pattern for global auth + toast notification state
- Axios interceptors for transparent JWT token management
- Controlled pagination + multi-filter + sort state management in React
- Recharts integration for dynamic data visualization
- Input validation on both frontend (UX) and backend (security)
- Docker for portable local database environments

---

*Prodige Infotech Internship 2024 — Full Stack Web Development Track*
