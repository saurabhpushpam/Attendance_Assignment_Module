# HR Attendance Management System

A comprehensive, production-ready Attendance Management Module designed for internal HR use. Built with a modern tech stack ensuring high performance, scalability, and an exceptional user experience.

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS, Recharts, React Router
- **Backend:** Node.js, Express.js, Sequelize ORM
- **Database:** PostgreSQL
- **Authentication:** JWT, bcrypt
- **Architecture:** Layered Architecture (Controller -> Service -> Repository)

## Key Features

- **Role-Based Access Control:** Distinct views and permissions for Admin, HR, and Employee roles.
- **Attendance Tracking:** Clock in/out functionality with status calculation (Present, Absent, Late, Half Day).
- **Dashboard Analytics:** Visual representation of attendance metrics using responsive charts.
- **Correction Requests:** Employees can request attendance corrections; HR/Admin can approve or reject.
- **Dynamic Rules:** Admins can configure global attendance rules (office timings, required hours).
- **System Audit Logs:** Comprehensive tracking of all database modifications for security and compliance.
- **Data Export:** Export attendance history to CSV.
- **Dark Mode Support:** Seamless toggling between light and dark themes.

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)
- Docker (optional)

### Running with Docker (Recommended)

1. Clone the repository.
2. Navigate to the root directory.
3. Run the following command:
   ```bash
   docker-compose up -d --build
   ```
4. Access the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000/api
   - API Docs: http://localhost:5000/api/docs

### Running Locally

**1. Database Setup:**
Create a PostgreSQL database named `attendance_db`.

**2. Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env # Update with your DB credentials
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
npm run dev
```

**3. Frontend Setup:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Default Demo Credentials

- **Admin:** admin@test.com / Admin@123
- **HR:** hr@test.com / Hr@123
- **Employee:** employee@test.com / Emp@123

## API Documentation

The backend exposes a Swagger UI for API documentation. Once the server is running, visit:
`http://localhost:5000/api/docs`
