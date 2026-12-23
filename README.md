# Employee Management System

A full-stack **Employee Management System** built with the MERN stack (MongoDB, Express.js, React, and Node.js). The application provides employee and category management, role-based access control, user administration, and dashboard analytics.

Developed as part of the **SyntecxHub Internship Program**.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Creating the Initial Super Admin](#creating-the-initial-super-admin)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing and Code Quality](#testing-and-code-quality)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Author](#author)

## Overview

The Employee Management System is designed to help organizations manage employee records and organize workforce information through a secure web application.

It provides:

- Employee registration, updating, viewing, and deletion.
- Category management and employee categorization.
- Role-based authorization with four distinct user roles.
- Super Admin user account management.
- Dashboard analytics and employee statistics.
- Secure authentication and protected API endpoints.
- Responsive user interfaces with appropriate loading, validation, and error states.

The application follows a client-server architecture, with a React frontend communicating with a RESTful Express API backed by MongoDB.

## Features

### 1. Authentication and Profile Management

- Administrator login and logout.
- Secure authentication using JSON Web Tokens.
- HTTP-only authentication cookies.
- Protected application routes.
- Authenticated user profile retrieval and updating.
- Password change functionality.
- Login rate limiting.

### 2. Dashboard and Analytics

The dashboard provides an overview of workforce information, including:

- Total number of employees.
- Active and inactive employee counts.
- Total number of employee categories.
- Employee distribution by category.
- Monthly hiring trends over a 12-month period.
- Recently added employees.
- Dashboard refresh and error-recovery functionality.

Dashboard information is retrieved through a consolidated backend analytics endpoint using MongoDB aggregation.

### 3. Employee Management

- Create new employee records.
- View employee details.
- Update existing employee information.
- Delete employee records when authorized.
- Search and filter employees.
- Paginate employee listings.
- Assign employees to categories.
- Manage employee status.
- Validate employee information.

Employee operations are controlled by role-based permissions.

### 4. Category Management

- Create employee categories.
- View available categories.
- Update category information.
- Delete categories when they are not assigned to employees.
- Prevent duplicate category names.
- Prevent deletion of categories currently assigned to employees.
- Validate category information.

### 5. User Management

User administration is restricted to the Super Admin.

The User Management module supports:

- View registered user accounts.
- View individual user details.
- Create user accounts.
- Assign application roles.
- Update user information and roles.
- Deactivate user accounts.
- Reactivate previously deactivated accounts.
- Protect the current Super Admin from self-demotion or self-deactivation.
- Protect the last active Super Admin account.

Account deactivation is implemented as a soft-delete operation. The database record is retained, but the inactive account cannot authenticate.

### 6. Role-Based Access Control (RBAC)

The application implements four roles:

- Super Admin
- HR Manager
- HR Staff
- Viewer

Permissions are enforced on the backend and reflected in the frontend navigation and available actions.

### 7. Responsive User Interface

- Responsive dashboard and management pages.
- Reusable React components.
- Form validation and feedback.
- Loading and error states.
- Confirmation dialogs for destructive actions.
- Permission-aware navigation and controls.

## User Roles and Permissions

The application uses a role-based permission system to control access to features and operations.

| Feature | Super Admin | HR Manager | HR Staff | Viewer |
|---|---|---|---|---|
| View dashboard | Yes | Yes | Yes | Yes |
| View employees | Yes | Yes | Yes | Yes |
| Create employees | Yes | Yes | Yes | No |
| Update employees | Yes | Yes | Yes | No |
| Delete employees | Yes | Yes | No | No |
| View categories | Yes | Yes | Yes | Yes |
| Manage categories | Yes | Yes | No | No |
| Manage users | Yes | No | No | No |
| View own profile | Yes | Yes | Yes | Yes |
| Update own profile | Yes | Yes | Yes | Yes |
| Reports permission | Yes | Yes | No | Yes |

**Role descriptions**

- **Super Admin:** Has all defined application permissions, including user administration.
- **HR Manager:** Manages employees and categories, accesses dashboard analytics, and has the reports permission.
- **HR Staff:** Can view, create, and update employees, but cannot delete employees, manage categories, or administer users.
- **Viewer:** Has read-only access to employee and category information and can access the dashboard.

The reports permission is defined in the permission system, but a separate reports API/module has not yet been implemented.

## Technology Stack

### Frontend

- React
- React Router
- Vite
- Axios
- Tailwind CSS
- Lucide React
- Vitest
- React Testing Library

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- Helmet
- CORS
- Cookie Parser
- Node.js test runner

### Development Tools

- Git and GitHub
- ESLint
- npm
- MongoDB Atlas

## Project Architecture

The project follows a client-server architecture.

```text
Syntecxhub_Employee-Management-System/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   └── ui/
│   │   ├── constants/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── categories/
│   │   │   ├── dashboard/
│   │   │   ├── employees/
│   │   │   ├── profile/
│   │   │   └── users/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── test/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

### Frontend responsibilities

- Render the user interface.
- Handle navigation and protected routes.
- Manage authentication state.
- Display employee, category, and user management pages.
- Display dashboard analytics.
- Enforce permission-aware interface behavior.
- Communicate with the backend through Axios services.

### Backend responsibilities

- Expose RESTful API endpoints.
- Authenticate users.
- Enforce role-based permissions.
- Validate incoming requests.
- Manage employee, category, and user records.
- Generate dashboard analytics using MongoDB queries and aggregation.
- Handle errors through centralized middleware.

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (preferably Node.js 24 or a compatible supported release).
- npm.
- MongoDB Atlas account or a local MongoDB instance.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/tahirou-hama/Syntecxhub_Employee-Management-System.git
```

Navigate into the project:

```bash
cd Syntecxhub_Employee-Management-System
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Install frontend dependencies

Open another terminal at the project root, then run:

```bash
cd client
npm install
```

## Environment Configuration

The project uses separate environment configuration files for the backend and frontend.

### Backend configuration

Create a `.env` file inside the `server/` directory using `server/.env.example` as a reference.

```dotenv
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/employee_management?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
```

Update the MongoDB connection string and JWT secret with your own values.

### Frontend configuration

Create a `.env` file inside the `client/` directory using `client/.env.example` as a reference.

```dotenv
VITE_API_URL=http://localhost:5000/api
```

**Important:** Never commit `.env` files, database credentials, JWT secrets, or other sensitive configuration values to GitHub.

## Creating the Initial Super Admin

The application provides a script for creating the initial Super Admin account.

Before running the script, temporarily add the following variables to `server/.env`:

```dotenv
ADMIN_NAME=Your Administrator Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourStrongPassword
```

Replace these example values with your own administrator details. Use a strong password.

From the `server/` directory, run:

```bash
npm run create-admin
```

The script connects to MongoDB and creates an account with the `super_admin` role.

If an account with the same email already exists, the script will not create a duplicate.

After successfully creating the account, remove the three temporary `ADMIN_*` variables from `server/.env`.

Use the resulting credentials to sign in to the application. Keep them private and never commit them to GitHub.

## Running the Application

You need two terminal windows.

### Terminal 1 — Backend

```bash
cd server
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### Terminal 2 — Frontend

```bash
cd client
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

Open the frontend URL in your browser and sign in using your administrator account.

## API Documentation

All endpoints use the following base URL:

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/login` | Public (rate limited) |
| POST | `/auth/logout` | Public |
| GET | `/auth/me` | Authenticated |
| PATCH | `/auth/profile` | Authenticated |
| PATCH | `/auth/password` | Authenticated |

### Dashboard

| Method | Endpoint | Access |
|---|---|---|
| GET | `/dashboard/overview` | All authenticated roles with dashboard permission |

### Employees

| Method | Endpoint | Access |
|---|---|---|
| GET | `/employees` | All four roles |
| GET | `/employees/:id` | All four roles |
| POST | `/employees` | Super Admin, HR Manager, HR Staff |
| PUT | `/employees/:id` | Super Admin, HR Manager, HR Staff |
| DELETE | `/employees/:id` | Super Admin, HR Manager |

### Categories

| Method | Endpoint | Access |
|---|---|---|
| GET | `/categories` | All four roles |
| GET | `/categories/:id` | All four roles |
| POST | `/categories` | Super Admin, HR Manager |
| PUT | `/categories/:id` | Super Admin, HR Manager |
| DELETE | `/categories/:id` | Super Admin, HR Manager |

### User Management

All User Management endpoints are restricted to the Super Admin.

| Method | Endpoint | Access |
|---|---|---|
| GET | `/users` | Super Admin |
| GET | `/users/:id` | Super Admin |
| POST | `/users` | Super Admin |
| PUT | `/users/:id` | Super Admin |
| PATCH | `/users/:id/activate` | Super Admin |
| DELETE | `/users/:id` | Super Admin (soft deactivation) |

### Health Check

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |

The complete health-check URL is `/api/health`.

## Testing and Code Quality

The project includes backend and frontend automated tests.

### Backend tests

From the `server/` directory:

Run the complete test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Frontend tests

From the `client/` directory:

Run all frontend tests once:

```bash
npm run test:run
```

Run tests in interactive watch mode:

```bash
npm test
```

### Frontend linting

```bash
npm run lint
```

### Frontend production build

```bash
npm run build
```

## Security

The application incorporates several security measures:

- JWT-based authentication.
- HTTP-only authentication cookies.
- Password hashing with bcrypt.
- Backend authentication middleware.
- Role-based authorization middleware.
- Account activation checks.
- Login rate limiting.
- Helmet security headers.
- Configurable CORS.
- Request body size limits.
- Input validation.
- Centralized error handling.
- Protection against unauthorized user administration.
- Protection against self-demotion and self-deactivation of the current Super Admin.
- Protection of the last active Super Admin account.

Frontend permission checks improve the user experience, but backend authorization remains the security enforcement layer.

## Future Improvements

Potential future enhancements include:

- Dedicated reporting and report export functionality.
- Employee attendance management.
- Leave management.
- Payroll management.
- Employee document management.
- Advanced analytics and visualization.
- Automated notifications.
- Additional audit logging.

## Author

**Tahirou Moussa Hama**

- GitHub: [github.com/tahirou-hama](https://github.com/tahirou-hama)
- LinkedIn: [linkedin.com/in/-hama](https://linkedin.com/in/-hama/)
- Email: learner22eng@gmail.com

## Internship Program

Developed as part of the **SyntecxHub Internship Program**.

This project demonstrates practical full-stack development using the MERN stack, REST API development, database integration, authentication, role-based authorization, automated testing, and responsive frontend development.
