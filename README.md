# Employee Leave Management System (ELMS)

## 📌 Project Overview

This is a full-stack web application for managing employee leaves.

## 🛠 Tech Stack

* Frontend: React.js
* Backend: Spring Boot (Java)
* Database: MySQL

---

## 🚀 How to Run

### 🔹 1. Setup Database

* Create database:

```sql
CREATE DATABASE elms;
```

* Import SQL file:

```bash
mysql -u root -p elms < database/elms_database.sql
```

---

### 🔹 2. Run Backend

```bash
cd EmployeeLeaveManagement BE
mvn spring-boot:run
```

---

### 🔹 3. Run Frontend

```bash
cd Employee-Leave-Management-System FE
npm install
npm start
```

---

## 📊 Features

* Admin Dashboard
* Employee Leave Requests
* Leave Approval System
* File Uploads
* Notifications

---

## 👩‍💻 Author

* Sahika Kandukuri

### Backend configuration
Copy `application.properties.example` to `application.properties` in the backend's src/main/resources folder. Set DB_PASSWORD in the environment or copy application-local.properties.example to application-local.properties and enter your local password there.
