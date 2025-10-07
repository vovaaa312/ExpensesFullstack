💰 Expense Tracker

Expense Tracker is a project designed to help users manage their personal finances.
It consists of a Spring Boot + MongoDB backend and a React + Bootstrap frontend, following a clean RESTful architecture.

🚀 Features

🔐 Authentication & Authorization — Registration, login, JWT-based security

💸 Expense Management — Add, update, delete, and filter expenses by date

💰 Income Management — Add, update, delete, and filter incomes by date

👤 User Profile Management — Update username, email, and password

🛡️ Admin Panel — Full CRUD for users and role-based access control

🧭 Role System — Standard users and administrators with different permissions

🛠️ Tech Stack
🧪 Backend

Spring Boot – REST API

Spring Security + JWT – Authentication & Authorization

MongoDB – NoSQL database

Lombok – Boilerplate reduction

Jakarta Validation – Data validation

🌐 Frontend

React – UI framework

Bootstrap – Styling and layout

Axios – HTTP client for API communication

🧭 API Structure

The backend is organized into multiple controllers:

AuthController → Handles registration and authentication

ExpenseController → CRUD operations and filters for expenses

IncomeController → CRUD operations and filters for incomes

ProfileController → Update user details

UserController → Admin-only operations (manage users, check roles, etc.)
