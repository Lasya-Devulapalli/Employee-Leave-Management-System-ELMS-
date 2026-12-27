# Employee Leave Management System (ELMS)

**[Open the live website](https://elms-production-0db06d7b.up.railway.app/)** · [Employee login](https://elms-production-0db06d7b.up.railway.app/employee/login) · [Admin login](https://elms-production-0db06d7b.up.railway.app/admin/login)

ELMS lets employees request leave, attach supporting documents, and track decisions. Administrators can verify employee registrations, review requests, and check team availability on a leave calendar.

## Try the live demo

Select **Fill in** on either login page, then **Sign in to Dashboard**.

| Account | Email | Password |
| --- | --- | --- |
| Employee | `demo.employee@elms.example` | `EmployeeDemo@26` |
| Admin | `demo.admin@elms.example` | `AdminDemo@26` |

1. Sign in as the employee and submit a sample request under **Apply Leave**.
2. Open the admin login in a private browser window to keep the two sessions separate. Find the request under **View Leaves** and approve or reject it.
3. Return to the employee window to see the decision. Active pages check for updates every five seconds.

> The demo accounts are shared. Use fictional information and sample files only. The demo admin can review the demo employee’s leave requests but cannot manage other employees.

## Features

| Employee portal | Admin portal |
| --- | --- |
| Register and manage a profile | Verify or decline registrations |
| Check leave balances and apply for leave | Manage employees, departments, and leave types |
| Attach supporting files | Review requests and add decision comments |
| Cancel pending requests and view leave history | Track leave on a calendar and review analytics |
| Receive updates on leave decisions | Receive registration and leave notifications |

## Project structure

| Path | Contents |
| --- | --- |
| [Employee-Leave-Management-System FE](Employee-Leave-Management-System%20FE/) | React 18, React Router, and Axios |
| [EmployeeLeaveManagement BE](EmployeeLeaveManagement%20BE/) | Java 17, Spring Boot, Spring Data JPA, and the Maven wrapper |
| [database/elms_database.sql](database/elms_database.sql/) | Optional MySQL dumps, one file per table |
| [Dockerfile](Dockerfile) | Builds the React app and packages it with the Spring Boot API |

## Run locally

Install Git, Node.js 22 with npm, JDK 17, and MySQL 8. The commands below use PowerShell.

### 1. Clone the repository

```powershell
git clone https://github.com/Lasya-Devulapalli/Employee-Leave-Management-System-ELMS-.git
Set-Location 'Employee-Leave-Management-System-ELMS-'
```

### 2. Create the database

Run this statement in MySQL with a user that can create databases.

```sql
CREATE DATABASE IF NOT EXISTS elms CHARACTER SET utf8mb4;
```

Spring Boot creates missing tables on startup. The SQL dumps are optional for a fresh installation.

### 3. Configure and start the backend

From the repository root, create the local configuration files once.

```powershell
Set-Location 'EmployeeLeaveManagement BE'
Copy-Item 'src/main/resources/application.properties.example' 'src/main/resources/application.properties'
Copy-Item 'src/main/resources/application-local.properties.example' 'src/main/resources/application-local.properties'
```

Set `spring.datasource.password` in `application-local.properties` to your local MySQL password. The defaults are `root` and `jdbc:mysql://localhost:3306/elms`. Set `DB_USERNAME` or `DB_URL` in your terminal if they differ.

Choose a private local admin password when prompted. The local admin email is `admin@elms.example`.

```powershell
$env:ADMIN_PASSWORD = (Get-Credential -UserName 'admin@elms.example' -Message 'Choose a local ELMS admin password').GetNetworkCredential().Password
.\mvnw.cmd spring-boot:run
```

The API runs at `http://localhost:8080/api`. The default local profile does not seed the public demo accounts or enforce the production session checks. Keep it on a trusted development machine.

### 4. Start the frontend

Open a second terminal at the repository root.

```powershell
Set-Location 'Employee-Leave-Management-System FE'
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). Register an employee and verify the account from the admin portal before signing in as that employee.

## Railway deployment

The live demo runs on Railway. The root Dockerfile serves the frontend and API from the same origin, with MySQL for records and a persistent volume mounted at `/data` for uploads.

| Setting | Purpose |
| --- | --- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | MySQL JDBC connection and credentials |
| `ADMIN_PASSWORD` | Private admin password, separate from the shared demo login |
| `CORS_ORIGINS` | Exact HTTPS origin of the deployed website |
| `SERVER_FORWARD_HEADERS_STRATEGY` | Set to `framework` behind Railway’s HTTPS proxy |
| `FILE_UPLOAD_DIR` | Defaults to `/data/uploads` in the container |

Keep secrets outside Git. The Docker image enables the `prod` profile, which creates the shared demo accounts. Disable demo account creation and remove existing demo accounts before using the application with real personnel data.

## Authors

Sahika Kandukuri
Lasya Devulapalli
