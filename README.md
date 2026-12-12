# Hospital Appointment Assistance System

Helps patients find the right hospital and doctor, and book an appointment.

## Features

- **Assisted search:** describe your problem in English, an Indian language, Manglish or Hinglish. Gemini suggests a department and the app lists matching hospitals.
- **Manual search:** filter by department and city, or sort by distance from your location.
- **Booking:** pick a doctor and time slot, then confirm. View and cancel your appointments.
- **No double booking:** enforced by a unique constraint in the database.
- **Emergency warning:** possibly serious symptoms show a prompt to call 108.
- **Admin API:** add doctors and time slots.

> This app suggests a department only. It does not diagnose.
> All hospitals and doctors in the sample data are fictional.

## Tech stack

- **Backend:** Java 21, Spring Boot 4.2, Spring Security with JWT, Spring Data JPA, MySQL
- **Frontend:** React (Vite), Tailwind CSS, Axios, React Router
- **AI:** Google Gemini API (`gemini-3.5-flash-lite`)

## Running it locally

You need JDK 21, MySQL and Node.js.

Set these environment variables:

| Variable | Purpose |
|---|---|
| `DB_PASSWORD` | MySQL password (user `root`) |
| `JWT_SECRET` | Random text, at least 40 characters |
| `GEMINI_API_KEY` | Gemini API key |
| `ADMIN_PASSWORD` | Password for the admin account |

**Backend** (runs on port 8080):

```
cd backend
.\mvnw spring-boot:run
```

The database `hospital_db` and the sample data are created on first start.

**Frontend** (runs on port 5173):

```
cd frontend
npm install
npm run dev
```

## Main API endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/departments`, `/api/hospitals` | Public |
| GET | `/api/hospitals/{id}/doctors`, `/api/doctors/{id}/slots` | Public |
| POST | `/api/assist` | Public |
| POST, GET | `/api/appointments` | Logged in |
| PUT | `/api/appointments/{id}/cancel` | Logged in |
| POST | `/api/admin/doctors`, `/api/admin/slots` | Admin |

The admin account is `admin@hospital.local`.
