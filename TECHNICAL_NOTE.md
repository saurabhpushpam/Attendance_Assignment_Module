# Technical Notes & Architecture Decisions

This document outlines key technical decisions and patterns implemented in the Attendance Management Module.

## 1. Layered Architecture
The backend strictly adheres to a Layered Architecture to separate concerns and ensure maintainability:
- **Routes:** Define endpoints and attach middleware.
- **Controllers:** Handle HTTP requests/responses, extract parameters, and return formatted results.
- **Services:** Contain core business logic (e.g., attendance calculations, clock-in validations).
- **Repositories:** Isolate database queries using Sequelize models.

## 2. Attendance Status Logic
The core attendance logic calculates status dynamically upon clock-out:
- Uses `AttendanceRule` (Singleton pattern, ID: 1) to retrieve global configurations (`office_start_time`, `half_day_hours`, etc.).
- Compares `clock_in` time against `office_start_time` to flag "Late".
- Calculates `working_hours` as the difference between `clock_out` and `clock_in`.
- Determines final status (Present, Half Day, Absent, Late) based on working hours.

## 3. Comprehensive Audit Logging
A robust audit logging mechanism tracks changes across all major entities (`User`, `Attendance`, `Correction`, `Rules`).
- Implemented as an Express middleware (`audit.middleware.js`).
- Intercepts the original `res.send`/`res.json` to capture the newly created/updated data.
- Stores full JSON diffs (`old_data`, `new_data`) in a `JSONB` column.
- Operates asynchronously and swallows internal errors to ensure business processes (like User Creation) do not fail if audit logging fails.

## 4. Security & Error Handling
- **JWT Authentication:** Stateful user context managed via HTTP headers.
- **Role-Based Access Control (RBAC):** `role.middleware.js` blocks unauthorized access at the route level.
- **Global Error Handler:** Standardized JSON error response format (`error.middleware.js`).
- **Validation:** Joi schema validation is strictly enforced before hitting the controller logic.
- **Rate Limiting & Security Headers:** Integrated Helmet and express-rate-limit.

## 5. Frontend Aesthetics & Best Practices
- **Dynamic Design System:** Implemented using Tailwind CSS with custom color tokens and smooth transition animations.
- **Dark Mode Context:** Integrated theme toggle using Context API, persisting user preference in localStorage.
- **API Interceptors:** Centralized Axios configuration for token injection and global 401/error toast handling.
- **Optimistic UI & Loaders:** Comprehensive loading states (`lucide-react` spinners) across data fetching points.
- **Recharts Integration:** Visual representation of working hours and status on the dashboard.
