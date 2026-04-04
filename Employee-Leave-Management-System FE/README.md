# Employee Leave Management System — Frontend

## Tech Stack
- React 18
- React Router v6
- Inline styles (no Tailwind config needed)

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm start

# 3. Open browser
http://localhost:3000
```

## Login Credentials
| Role  | Email                  | Password  |
|-------|------------------------|-----------|
| Admin | admin@company.com      | admin123  |

## Admin Module Pages
| Route                    | Page              | Status |
|--------------------------|-------------------|--------|
| /admin/login             | Admin Login       | ✅     |
| /admin/dashboard         | Dashboard         | ✅     |
| /admin/departments       | Departments       | ✅     |
| /admin/leave-types       | Leave Types       | ✅     |
| /admin/employees         | Employees         | ✅     |
| /admin/view-leaves       | View Leaves       | ✅     |
| /admin/analytics         | Analytics/Charts  | ✅     |

## Employee Module Pages
Employee module is Phase 2 — placeholder pages are present at /employee/* routes.

## Project Structure
```
src/
├── App.jsx                        # Root router
├── index.js                       # Entry point
├── context/
│   └── AuthContext.jsx            # Login state
├── layouts/
│   └── AdminLayout.jsx            # Sidebar + topbar shell
├── routes/
│   └── ProtectedRoute.jsx         # Auth guard
└── pages/
    ├── admin/
    │   ├── AdminLogin.jsx
    │   ├── AdminDashboard.jsx
    │   ├── Departments.jsx
    │   ├── LeaveTypes.jsx
    │   ├── Employees.jsx
    │   ├── ViewLeaves.jsx
    │   └── Analytics.jsx
    └── employee/
        └── EmployeePages.jsx      # Phase 2 placeholders
```

## Backend Integration
Replace mock data in each page with API calls from `services/` folder.
Base URL: `http://localhost:8080/EmployeeLeaveManagement`
