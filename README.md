# Employee Management System

A full-stack **Employee Management System** built with the MERN stack as part of the **SyntecxHub Internship Program**.

The application provides an administrator interface for managing employee records, organizing employees into categories, monitoring workforce statistics, and maintaining administrator account information.

## Table of Contents

- [Overview](#overview)

- [Features](#features)

- [Technology Stack](#technology-stack)

- [Project Architecture](#project-architecture)

- [Getting Started](#getting-started)

- [Environment Configuration](#environment-configuration)

- [Creating the Administrator Account](#creating-the-administrator-account)

- [Running the Application](#running-the-application)

- [API Documentation](#api-documentation)

- [Testing and Code Quality](#testing-and-code-quality)

- [Security](#security)

- [Future Improvements](#future-improvements)

- [Author](#author)

## Overview

The Employee Management System is designed to simplify employee administration through a responsive web interface and a RESTful backend API.

Administrators can create, view, update, search, filter, and delete employee records. They can also manage employee categories, monitor dashboard statistics, and update their profile and password.

The project follows a client-server architecture, with React handling the user interface and Node.js/Express providing the backend services. MongoDB Atlas is used for data persistence.

## Features

### Administrator Authentication

- Secure administrator login and logout.

- JWT-based authentication using HTTP-only cookies.

- Protected application routes and API endpoints.

- Login rate limiting.

- Session restoration when revisiting the application.

### Dashboard

- Overview of employee statistics.

- Active and inactive employee counts.

- Category statistics.

- Recent employee records.

- Responsive dashboard layout.

### Employee Management

- Create new employee records.

- View employee details.

- Update existing employee information.

- Delete employee records.

- Search and filter employees.

- Pagination for employee listings.

- Employee status management.

- Category assignment.

### Category Management

- Create employee categories.

- View available categories.

- Update category information.

- Delete categories when they are not assigned to employees.

- Prevent duplicate category names.

### Administrator Profile

- View administrator information.

- Update administrator name and email.

- Change account password.

- Validate current password before changing it.

### User Interface

- Responsive React interface.

- Reusable components.

- Form validation and feedback.

- Loading, error, and success states.

- Protected routes and navigation.

## Technology Stack

| Area | Technologies |

|---|---|

| Frontend | React.js, JavaScript |

| Build Tool | Vite |

| Styling | Tailwind CSS |

| Routing | React Router |

| HTTP Client | Axios |

| Icons | Lucide React |

| Backend | Node.js, Express.js |

| Database | MongoDB Atlas |

| ODM | Mongoose |

| Authentication | JSON Web Token (JWT), bcrypt |

| Security | Helmet, CORS, express-rate-limit |

| Testing | Node.js built-in test runner, Supertest |

| Version Control | Git, GitHub |

## Project Architecture

The application follows a client-server architecture:

- **Client:** React frontend responsible for pages, components, navigation, and API communication.

- **Server:** Express REST API responsible for authentication, validation, business logic, and database operations.

- **Database:** MongoDB Atlas stores administrator accounts, employees, and categories.

### Project Structure

```text

Syntecxhub_Employee-Management-System/
|
+-- client/
|   +-- public/
|   +-- src/
|   |   +-- assets/
|   |   +-- components/
|   |   |   +-- common/
|   |   |   +-- ui/
|   |   +-- context/
|   |   +-- layouts/
|   |   +-- pages/
|   |   |   +-- auth/
|   |   |   +-- categories/
|   |   |   +-- dashboard/
|   |   |   +-- employees/
|   |   |   +-- profile/
|   |   +-- routes/
|   |   +-- services/
|   |   +-- utils/
|   |   +-- App.jsx
|   |   +-- index.css
|   +-- .env.example
|   +-- package.json
|
+-- server/
|   +-- src/
|   |   +-- config/
|   |   +-- controllers/
|   |   +-- middleware/
|   |   +-- models/
|   |   +-- routes/
|   |   +-- scripts/
|   |   +-- utils/
|   |   +-- validators/
|   +-- tests/
|   +-- .env.example
|   +-- package.json
|
+-- .gitignore
+-- README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (v24 recommended for this project).

- npm.

- Git.

- A MongoDB Atlas account or compatible MongoDB database.

- A modern web browser.

### 1. Clone the Repository

```bash

git clone https://github.com/tahirou-hama/Syntecxhub_Employee-Management-System.git

```

Navigate into the project:

```bash

cd Syntecxhub_Employee-Management-System

```

### 2. Install Backend Dependencies

```bash

cd server

npm install

```

### 3. Install Frontend Dependencies

Open another terminal at the project root, then run:

```bash

cd client

npm install

```

## Environment Configuration

The frontend and backend require separate environment files.

### Backend Configuration

Create a `.env` file inside the `server/` directory using `.env.example` as a reference.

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

Replace the MongoDB connection placeholders with your own database credentials and cluster information.

Use a strong, private JWT secret. Never commit your actual `.env` file.

### Frontend Configuration

Create a `.env` file inside the `client/` directory:

```dotenv

VITE_API_URL=http://localhost:5000/api

```

The frontend uses this URL to communicate with the backend API.

## Creating the Administrator Account

Before creating an administrator account, make sure the backend `.env` file contains the following additional variables:

```dotenv
ADMIN_NAME=Your Administrator Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourStrongPassword
```

Use your own administrator details and a strong password. These values are read by the administrator creation script.

From the `server/` directory, run:

```bash
npm run create-admin
```

The script connects to MongoDB Atlas and creates the administrator account. If an account with the same email already exists, it will not create a duplicate.

For security, keep these credentials private, never commit them to Git, and remove the temporary administrator variables from `.env` after creating the account.

Use the resulting credentials to sign in to the application.

## Running the Application

The frontend and backend run independently.

### Start the Backend

From the `server/` directory:

```bash

npm run dev

```

The API runs at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### Start the Frontend

From the `client/` directory:

```bash

npm run dev

```

Open the application at:

`http://localhost:5173`

## API Documentation

**Base URL:** `http://localhost:5000/api`

Employee and category endpoints require administrator authentication.

### Authentication and Profile

| Method | Endpoint | Description | Access |

|---|---|---|---|

| POST | `/auth/login` | Administrator login | Public |

| POST | `/auth/logout` | Administrator logout | Public |

| GET | `/auth/me` | Get current administrator | Protected |

| PATCH | `/auth/profile` | Update administrator profile | Protected |

| PATCH | `/auth/password` | Change administrator password | Protected |

### Employee Management

| Method | Endpoint | Description |

|---|---|---|

| GET | `/employees` | Retrieve employees |

| GET | `/employees/:id` | Retrieve an employee |

| POST | `/employees` | Create an employee |

| PUT | `/employees/:id` | Update an employee |

| DELETE | `/employees/:id` | Delete an employee |

The employee listing endpoint supports search, filtering, and pagination.

### Category Management

| Method | Endpoint | Description |

|---|---|---|

| GET | `/categories` | Retrieve categories |

| GET | `/categories/:id` | Retrieve a category |

| POST | `/categories` | Create a category |

| PUT | `/categories/:id` | Update a category |

| DELETE | `/categories/:id` | Delete a category |

A category assigned to employees cannot be deleted.

### Health Check

| Method | Endpoint | Description |

|---|---|---|

| GET | `/health` | Check API availability |

## Testing and Code Quality

### Backend Tests

The backend uses the Node.js built-in test runner.

Run all backend tests:

```bash

cd server

npm test

```

Run tests in watch mode:

```bash

npm run test:watch

```

### Frontend Linting

```bash

cd client

npm run lint

```

### Frontend Production Build

```bash

cd client

npm run build

```

### Backend Dependency Audit

```bash

cd server

npm audit

```

## Security

The application includes several security measures:

- Password hashing using bcrypt.

- JWT authentication.

- HTTP-only authentication cookies.

- Protected API routes.

- Login rate limiting.

- Helmet security headers.

- CORS configuration with credentials.

- Server-side input validation.

- Unique constraints for administrator email, employee email, and category names.

- Environment-based configuration for sensitive values.

Never commit `.env` files, database credentials, JWT secrets, or administrator passwords.

## Future Improvements

Potential enhancements for future development include:

- Role-based access control with multiple administrator roles.

- Employee profile photographs and document uploads.

- Employee attendance and leave management.

- Export employee records to CSV and PDF.

- Advanced reporting and analytics.

- Automated email notifications.

- Deployment and production monitoring.

## Author

**Tahirou Moussa Hama**

- GitHub: [tahirou-hama](https://github.com/tahirou-hama/)

- LinkedIn: [Tahirou Moussa Hama](https://linkedin.com/in/-hama/)

- Email: learner22eng@gmail.com

## Internship Program

Developed as part of the **SyntecxHub Internship Program**.

---

_Built with the MERN stack._
