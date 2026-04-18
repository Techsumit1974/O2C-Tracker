# O2C Tracker — SAP SD Complete Sales Cycle

Full-stack web app to track the **Order-to-Cash (O2C)** process using React, Node.js, Express, and **MySQL**.

---

## Tech Stack

| Layer    | Technology                      |
| -------- | ------------------------------- |
| Frontend | React 18, React Router v6, Vite |
| Backend  | Node.js, Express.js             |
| Database | MySQL + Sequelize ORM           |
| Auth     | JWT + bcryptjs                  |
| Styling  | Custom CSS (no framework)       |

---

## Prerequisites

- Node.js v18+
- **MySQL** installed and running (free)
- npm

### Install MySQL (if not installed)

- **Windows**: https://dev.mysql.com/downloads/installer/ → MySQL Installer
- **Mac**: `brew install mysql` then `brew services start mysql`
- **Linux**: `sudo apt install mysql-server` then `sudo systemctl start mysql`

---

## Setup & Run

### Step 1 — Create the MySQL database

Open MySQL (via terminal or MySQL Workbench):

```sql
CREATE DATABASE o2c_tracker;
```

### Step 2 — Configure backend/.env

Open `backend/.env` and set your MySQL credentials:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=o2c_tracker
DB_USER=root
DB_PASS=your_mysql_password
JWT_SECRET=o2c_super_secret_key_2025
JWT_EXPIRE=7d
```

### Step 3 — Install & seed backend

```bash
cd backend
npm install
node seed.js        # creates tables + 20 demo orders
```

### Step 4 — Start backend

```bash
npm run dev         # runs on http://localhost:5000
```

You should see:

```
MySQL connected & tables synced
Server running on port 5000
```

### Step 5 — Install & start frontend (new terminal)

```bash
cd frontend
npm install
npm run dev         # runs on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## Demo Login Credentials

| Role      | Email         | Password |
| --------- | ------------- | -------- |
| Admin     | admin@o2c.com | admin123 |
| Sales Rep | ravi@o2c.com  | ravi123  |
| Finance   | meera@o2c.com | meera123 |

---

## MySQL Tables (auto-created by Sequelize)

| Table  | Description                                      |
| ------ | ------------------------------------------------ |
| users  | id, name, email, password (hashed), role         |
| orders | Full O2C order with stage, items (JSON), history |

---

## API Endpoints

### Auth

| Method | Endpoint           | Description       |
| ------ | ------------------ | ----------------- |
| POST   | /api/auth/register | Register new user |
| POST   | /api/auth/login    | Login             |
| GET    | /api/auth/me       | Get current user  |

### Orders

| Method | Endpoint                | Description               |
| ------ | ----------------------- | ------------------------- |
| GET    | /api/orders             | Get all (filter/search)   |
| GET    | /api/orders/:id         | Get single order          |
| POST   | /api/orders             | Create new order          |
| PUT    | /api/orders/:id         | Update order              |
| PATCH  | /api/orders/:id/advance | Advance to next O2C stage |
| DELETE | /api/orders/:id         | Delete order              |

### Dashboard

| Method | Endpoint       | Description      |
| ------ | -------------- | ---------------- |
| GET    | /api/dashboard | KPIs & analytics |

---

## O2C Stages

| #   | Stage       | SAP T-Code | Description                        |
| --- | ----------- | ---------- | ---------------------------------- |
| 1   | Inquiry     | VA11       | Customer inquiry received          |
| 2   | Quotation   | VA21       | Quotation sent to customer         |
| 3   | Sales Order | VA01       | Sales order confirmed              |
| 4   | Delivery    | VL01N      | Outbound delivery created          |
| 5   | Goods Issue | VL02N      | Goods issued, inventory updated    |
| 6   | Invoice     | VF01       | Invoice generated                  |
| 7   | Payment     | F-28       | Payment received, O2C cycle closed |

---
