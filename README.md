# CWSMS - MySQL Version
## Car Washing Sales Management System — SmartPark, Rubavu District

---

## Prerequisites
- Node.js >= 18
- MySQL >= 8.0
- npm or yarn

---

## Database Setup

1. Open MySQL and run the schema file:
   ```bash
   mysql -u root -p < schema.sql
   ```
   This creates the `CWSMS` database, all tables, and loads mock data.

---

## Backend Setup (`backend-project`)

```bash
cd backend-project
npm install
cp .env.example .env
# Edit .env with your MySQL credentials
npm run dev      # development (nodemon)
# or
npm start        # production
```

Backend runs on **http://localhost:5000**

### .env Configuration
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=CWSMS
SESSION_SECRET=cwsms_secret_key_2025
PORT=5000
```

---

## Frontend Setup (`frontend-project`)

```bash
cd frontend-project
npm install
npm run dev
```

Frontend runs on **http://localhost:5173**

---

## Login Credentials
- **Username:** admin
- **Password:** admin123

---

## Features
| Page | Operations |
|------|-----------|
| Cars | Insert, View |
| Packages | Insert, View |
| Service Package | Insert, Update, Delete, View |
| Payment | Insert, View Bill |
| Reports | Daily reports, Summary stats |

---

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/cars | Get all cars |
| POST | /api/cars | Register car |
| GET | /api/packages | Get all packages |
| POST | /api/packages | Create package |
| GET | /api/service-package | Get all service records |
| POST | /api/service-package | Create service record |
| PUT | /api/service-package/:id | Update service record |
| DELETE | /api/service-package/:id | Delete service record |
| GET | /api/payment | Get all payments |
| POST | /api/payment | Record payment |
| GET | /api/payment/bill/:recordId | Get bill for record |
| GET | /api/reports/daily | Daily report |
| GET | /api/reports/summary | Summary statistics |
