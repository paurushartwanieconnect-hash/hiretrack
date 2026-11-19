# HireTrack — Interview Management System

A full-stack Interview Management System built with **Vite React + TypeScript** (frontend) and **.NET 9 Web API** (backend), backed by **MySQL**.

---

## Features

- 📊 **Dashboard** — Live stats, pipeline charts (Pie + Bar), upcoming interviews, recent activity
- 👤 **Candidates** — Add/edit/delete candidates, track pipeline status (New → Screening → Interview → Offer → Hired/Rejected)
- 📅 **Interviews** — Schedule interviews, assign interviewers, give ratings & feedback
- 🧑‍💼 **Interviewers** — Manage interview panel members per department
- 💼 **Job Positions** — Post and manage open positions

---

## Tech Stack

| Layer    | Technology                       |
|----------|----------------------------------|
| Frontend | Vite + React 18 + TypeScript     |
| Backend  | .NET 9 Web API                   |
| Database | MySQL (via Pomelo EF Core)       |
| Charts   | Recharts                         |
| Routing  | React Router v6                  |
| HTTP     | Axios                            |

---

## Running the Project

### Backend
```bash
cd InterviewAPI
dotnet run
```
API runs at: `http://localhost:5000`  
Swagger UI: `http://localhost:5000/swagger`

### Frontend
```bash
cd interview-frontend
npm run dev
```
App runs at: `http://localhost:5173`

---

## Database Connection
```
Server=paurush-db  Port=3306  Database=taskdb  User=developer  Pass=devpass
```
