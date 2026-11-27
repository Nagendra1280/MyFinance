# MyFinance

MyFinance is a personal finance application with a React and TypeScript web client and a Spring Boot REST API. The application includes screens for account access, a dashboard, goals, transactions, payments, stocks, and financial learning.

## Architecture

```text
Browser
  |
  v
React + TypeScript web client (Vite, port 5173)
  |
  | REST requests to http://localhost:8081/api
  v
Spring Boot API (Java 17, port 8081)
  |
  | Spring Data JPA
  v
PostgreSQL (database: myfinance)
```

The frontend uses React Router for page navigation and TanStack Query for server-state management. The backend is organized into controllers, services, repositories, entities, and DTOs; Spring Security and JWT are used to protect API requests. The codebase also contains optional Supabase integration and a chatbot that can use a Groq API key.

## Project structure

```text
backend/
  src/main/java/com/myfinance/
    config/          Security and application configuration
    controller/      REST API endpoints
    dto/              API request and response types
    entity/           JPA persistence models
    repository/       Spring Data repositories
    security/         JWT authentication
    service/          Application and business logic
  src/main/resources/
    application.properties
  pom.xml

frontend/
  src/
    components/       Shared and UI components
    hooks/            React hooks
    integrations/     External service integrations
    lib/              API and integration clients
    pages/            Application screens
    utils/            Shared utility functions
  package.json
```

## Requirements

- Node.js 18 or newer and npm
- Java 17
- Maven 3.6.3 or newer
- PostgreSQL

## Run locally

Run the backend and frontend in separate terminals. The commands below assume both terminals start in the project root (the directory containing `backend` and `frontend`).

### 1. Configure PostgreSQL

Start PostgreSQL and create the database:

```sql
CREATE DATABASE myfinance;
```

The backend defaults to PostgreSQL at `localhost:5432` and the database name `myfinance`. Set the database credentials and security/payment settings in your environment or override the corresponding values in `backend/src/main/resources/application.properties`. Spring Boot recognizes environment variables such as:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `APP_JWT_SECRET`
- `APP_ENCRYPTION_KEY` (must be 32 characters)
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (for payment integration)

For example, in PowerShell, set the database values before starting the backend:

```powershell
$env:SPRING_DATASOURCE_URL = "jdbc:postgresql://localhost:5432/myfinance"
$env:SPRING_DATASOURCE_USERNAME = "your-postgres-user"
$env:SPRING_DATASOURCE_PASSWORD = "your-postgres-password"
```

Use secure, private values for the JWT and encryption keys. Do not commit credentials or production secrets.

### 2. Start the backend

From the project root:

```powershell
cd backend
mvn spring-boot:run
```

The API listens on `http://localhost:8081/api`. Its health endpoint is `http://localhost:8081/api/health`.

### 3. Start the frontend

From the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). The frontend API client currently targets `http://localhost:8081/api`; update `src/lib/api.ts` if your backend is hosted at a different address.

Optional integrations can be configured in a `frontend/.env` file:

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_GROQ_API_KEY=
```

Supabase settings are only needed when using the Supabase integration. The Groq key enables the chatbot. Values prefixed with `VITE_` are included in browser-side code; never put private server credentials in frontend environment variables.

## Tests and builds

Run frontend checks from the project root:

```powershell
cd frontend
npm test
npm run lint
npm run build
```

Run backend tests and package the application from the project root:

```powershell
cd backend
mvn test
mvn package
```

## Configuration and deployment notes

- The backend uses `application.properties` for its local configuration. Supply production database credentials and cryptographic keys through a secret manager or environment variables.
- The frontend API URL is currently hard-coded in `frontend/src/lib/api.ts`; configure it for the deployed API before building for another environment.
- Payment functionality requires valid Razorpay credentials. Keep the secret key on the backend.
- Configure production database, CORS, and HTTPS settings before exposing the application publicly.
