# Trade Blotter

A full-stack equity trade management application developed for the TP ICAP Senior Engineer take-home assessment.

The application allows users to view, create, amend, and cancel trades, with real-time synchronization across connected clients using Server-Sent Events (SSE).

The implementation prioritizes simplicity, maintainability, type safety, data consistency, and ease of deployment.

## Features

- Trade blotter with sorting, searching, filtering, and pagination.
- Trade creation with input validation.
- Partial amendment of active trades.
- Trade cancellation with enforced status transitions.
- Real-time synchronization across connected clients.
- Automatic SSE reconnection and data synchronization.
- Concurrent cancellation protection using atomic database updates.
- Automatic database migrations and initial seeding of 500 sample trades.
- Responsive, desktop-first user interface.
- Loading, error, and empty states.
- Docker-based application setup.
- Automated unit and integration tests.

## Technology Stack

| Layer                   | Technology                         |
| ----------------------- | ---------------------------------- |
| Frontend                | React, TypeScript, Vite            |
| Styling                 | Native CSS                         |
| Backend                 | Node.js 24, NestJS, TypeScript     |
| Database                | PostgreSQL 18                      |
| ORM                     | TypeORM                            |
| Validation              | class-validator, class-transformer |
| Real-time Communication | Server-Sent Events (SSE), RxJS     |
| Unit Testing            | Vitest, React Testing Library      |
| Integration Testing     | Vitest, Fetch API, EventSource     |
| Containerization        | Docker, Docker Compose             |
| Frontend Web Server     | Nginx                              |

## Architecture

The application follows a modular client-server architecture with three main components:

```mermaid
flowchart TD
    A["Frontend<br/>React + TypeScript"]
    B["Backend<br/>NestJS + TypeScript"]
    C[("PostgreSQL")]

    A <-->|REST API| B
    B -->|Server-Sent Events| A
    B <-->|TypeORM| C
```

The frontend communicates with the backend through REST APIs for trade operations and Server-Sent Events (SSE) for real-time notifications. PostgreSQL serves as the source of truth for trade data.

### Frontend

React and TypeScript were selected to provide a type-safe, component-based user interface.

The frontend separates responsibilities into:

- Components for presentation and user interaction.
- Custom hooks for state management, data fetching, filtering, sorting, pagination, and SSE subscriptions.
- An API layer for HTTP communication and error handling.
- Utility functions for form conversion and partial update generation.
- Type definitions for domain models and API contracts.

Native React hooks and CSS were used to avoid unnecessary dependencies and architectural complexity.

### Backend

NestJS was selected because it provides a structured architecture, dependency injection, request validation, and built-in testing support.

The backend separates responsibilities into:

- Controllers for HTTP request handling.
- Services for business logic.
- Repositories for database operations through TypeORM.
- DTOs for request validation.
- Entities for database mapping.
- An event service for publishing trade notifications.

This separation improves maintainability, testability, and adherence to the Single Responsibility Principle.

### Database

PostgreSQL was selected for its relational data model, transactional guarantees, numeric data types, and support for concurrent operations.

TypeORM manages entity mapping and database migrations. Automatic schema synchronization is disabled in favor of explicit migrations.

Trade cancellation is implemented as a status transition rather than physical deletion.

### Concurrency Control

Trade amendment and cancellation use atomic conditional database updates that require the trade to have an ACTIVE status.

This prevents modifications to cancelled trades and ensures that only one concurrent cancellation request succeeds.

Conflicting operations return HTTP 409 Conflict.

### Real-Time Communication

Server-Sent Events were selected over WebSockets because the application only requires unidirectional communication from the server to connected clients.

After a successful trade mutation, the backend publishes an event through an in-memory RxJS Subject.

Connected clients receive the notification and retrieve the latest trade records through the REST API.

The frontend uses the native EventSource API for automatic reconnection. On successful reconnection, the application retrieves the latest data to recover missed updates.

AbortController is used to prevent outdated fetch responses from overwriting newer frontend state.

### Client-Side Data Processing

Sorting, filtering, and pagination are performed on the frontend.

Given the assessment's expected dataset of approximately 100–1,000 trades, client-side processing provides a simpler implementation without introducing unnecessary server-side query complexity.

### Containerization

Docker Compose manages three services:

- Frontend: React static assets served by Nginx.
- Backend: Compiled NestJS application running on Node.js.
- Database: PostgreSQL with a persistent named volume.

Multi-stage Docker builds separate build dependencies from runtime dependencies.

A PostgreSQL health check ensures database readiness before backend startup. Pending migrations are executed automatically before the backend application starts, and sample trades are generated when the database is empty.

## Project Structure

```text
trade-blotter/
├── frontend/
│   ├── src/
│   │   ├── features/
│   │   │   └── trades/
│   │   │       ├── api/
│   │   │       ├── components/
│   │   │       ├── hooks/
│   │   │       ├── types/
│   │   │       └── utils/
│   │   ├── App.tsx
│   │   └── App.css
│   ├── Dockerfile
│   ├── vite.config.ts
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── trades/
│   │   │   ├── dto/
│   │   │   ├── entities/
│   │   │   ├── enums/
│   │   │   ├── events/
│   │   │   ├── seeds/
│   │   │   ├── trades.controller.ts
│   │   │   ├── trades.service.ts
│   │   │   └── trades.module.ts
│   │   ├── app.module.ts
│   │   ├── data-source.ts
│   │   └── main.ts
│   ├── test/
│   │   └── integration/
│   ├── Dockerfile
│   ├── vitest.config.ts
│   ├── vitest.integration.config.ts
│   └── package.json
├── database/
│   └── migrations/
├── .dockerignore
├── .gitignore
├── docker-compose.yml
├── README.md
├── AI_USAGE.md
└── PROMPT_LOG.md
```

The frontend follows a feature-based directory structure, grouping trade-related components, hooks, API functions, types, and utilities within a single feature.

The backend follows NestJS's modular architecture, separating HTTP request handling, business logic, validation, persistence, event publishing, and data seeding.

Unit tests are colocated with their corresponding implementation files, while integration tests are maintained in a separate directory.

Database migrations are maintained independently under the `database/` directory to provide explicit and reproducible schema management.

Generated files, installed dependencies, and local environment files are excluded from version control.

## Getting Started

### Prerequisites

Ensure the following tools are installed:

- Git
- Docker
- Docker Compose v2

The application can be run on Windows, macOS, or Linux using Docker. A local installation of Node.js or PostgreSQL is not required when using the containerized setup.

### Installation

Clone the repository and navigate to the project root.

```bash
git clone https://github.com/midnight-devspace/trade-blotter.git
cd trade-blotter
```

### Run the Application

Build and start all application services:

```bash
docker compose up --build
```

Alternatively, run the services in detached mode:

```bash
docker compose up -d --build
```

Docker Compose automatically performs the following operations:

1. Builds the frontend and backend images.
2. Starts the PostgreSQL database.
3. Waits for the database to become healthy.
4. Executes pending database migrations.
5. Seeds 500 sample trades if the database is empty.
6. Starts the backend API.
7. Serves the frontend through Nginx.

### Application URLs

| Service      | URL                                        |
| ------------ | ------------------------------------------ |
| Frontend     | http://localhost:5173                      |
| Backend API  | http://localhost:3000/api/v1               |
| Trade API    | http://localhost:3000/api/v1/trades        |
| SSE Endpoint | http://localhost:3000/api/v1/trades/events |

PostgreSQL is exposed locally on port 5432.

### Verify Application Status

Check the status of the running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

Verify the backend API:

```bash
curl http://localhost:3000/api/v1/trades
```

### Stop the Application

```bash
docker compose down
```

Database records are preserved in a Docker named volume and remain available when the application is restarted.

### Reset the Database

To remove the existing database and initialize a fresh environment:

```bash
docker compose down -v
docker compose up --build
```

**Warning:** This permanently deletes the associated database volume and its stored trade records.

### Troubleshooting

If a container fails to start, inspect its logs:

```bash
docker compose logs backend
docker compose logs frontend
docker compose logs postgres
```

Ensure that ports 3000, 5173, and 5432 are available before starting the application.

If source code changes are made, rebuild the application images:

```bash
docker compose up -d --build
```

## Local Development

For developers who prefer to run the frontend and backend locally while using Docker for PostgreSQL, follow the instructions below.

### Prerequisites

- Node.js 24
- npm
- Docker and Docker Compose v2

### 1. Start PostgreSQL

From the project root:

```bash
docker compose up -d postgres
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm ci
```

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=3000
FRONTEND_URL=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=5432
DB_USERNAME=trade_user
DB_PASSWORD=trade_password
DB_DATABASE=trade_blotter
```

Build the backend:

```bash
npm run build
```

Execute the database migrations:

```bash
npx typeorm migration:run -d dist/data-source.js
```

Start the backend development server:

```bash
npm run start:dev
```

The backend automatically generates 500 sample trades if the database is empty.

The API is available at:

http://localhost:3000/api/v1

### 3. Configure the Frontend

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
```

Create a `.env` file using `.env.example` as a reference.

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Start the frontend development server:

```bash
npm run dev
```

The application is available at:

http://localhost:5173

### Environment Configuration

Local environment files are excluded from version control. Example environment files are provided as configuration references.

The database credentials shown above are intended for local development and demonstration purposes only.

### Development Notes

- The backend and frontend development servers support automatic reload during source code changes.
- Database migrations must be executed manually when running the backend locally.
- Docker Compose automatically executes migrations when running the containerized backend.
- Stop the containerized frontend and backend before starting their local development counterparts to avoid port conflicts.
- PostgreSQL data remains persistent through the configured Docker named volume.

## API Documentation

Base URL:

`http://localhost:3000/api/v1`

### REST Endpoints

| Method | Endpoint             | Description                         | Success Status |
| ------ | -------------------- | ----------------------------------- | -------------- |
| GET    | `/trades`            | Retrieve all trades                 | 200            |
| GET    | `/trades/:id`        | Retrieve a specific trade           | 200            |
| POST   | `/trades`            | Create a new trade                  | 201            |
| PATCH  | `/trades/:id`        | Amend an active trade               | 200            |
| PATCH  | `/trades/:id/cancel` | Cancel an active trade              | 200            |
| GET    | `/trades/events`     | Subscribe to real-time trade events | 200            |

### Create Trade

`POST /trades`

Example request:

```json
{
  "symbol": "AAPL",
  "quantity": 100,
  "price": 150.25,
  "side": "BUY",
  "trader": "Trader A",
  "book": "Equity Book",
  "counterparty": "Bank A"
}
```

Example response:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "symbol": "AAPL",
  "quantity": 100,
  "price": 150.25,
  "side": "BUY",
  "trader": "Trader A",
  "book": "Equity Book",
  "counterparty": "Bank A",
  "tradeDate": "2026-11-27T10:00:00.000Z",
  "status": "ACTIVE"
}
```

The trade ID and initial status are generated by the backend. If `tradeDate` is omitted, the current timestamp is used.

### Amend Trade

`PATCH /trades/:id`

Only modified fields need to be provided.

Example request:

```json
{
  "quantity": 200,
  "price": 175.5
}
```

The endpoint returns the updated trade record. Fields omitted from the request remain unchanged.

Only active trades can be amended.

### Cancel Trade

`PATCH /trades/:id/cancel`

No request body is required.

The endpoint changes the trade status from `ACTIVE` to `CANCELLED` and returns the updated trade record.

Cancellation is irreversible within the application. Cancelled trades remain stored in the database and cannot be amended or cancelled again.

### Validation and Error Handling

The backend validates incoming requests using DTOs and NestJS validation pipes.

Validation rules include:

- Quantity must be a positive integer.
- Price must be positive and support up to four decimal places.
- Trade side must be either `BUY` or `SELL`.
- Required text fields must not be empty.
- Trade dates must use a valid ISO date-time format.
- Unexpected request properties are rejected.

| HTTP Status               | Description                                       |
| ------------------------- | ------------------------------------------------- |
| 200 OK                    | Successful retrieval or update                    |
| 201 Created               | Trade successfully created                        |
| 400 Bad Request           | Invalid request or validation failure             |
| 404 Not Found             | Trade does not exist                              |
| 409 Conflict              | Operation conflicts with the current trade status |
| 500 Internal Server Error | Unexpected server failure                         |

### Server-Sent Events

`GET /trades/events`

The endpoint establishes a persistent HTTP connection using the `text/event-stream` content type.

Connected clients receive a named event, `trades-changed`, whenever a trade is successfully created, amended, or cancelled.

Supported event types:

| Event Type        | Description                   |
| ----------------- | ----------------------------- |
| `TRADE_CREATED`   | A new trade was created       |
| `TRADE_AMENDED`   | An existing trade was amended |
| `TRADE_CANCELLED` | A trade was cancelled         |

Example SSE message:

```text
event: trades-changed
id: 1
data: {"type":"TRADE_CREATED","tradeId":"550e8400-e29b-41d4-a716-446655440000"}
```

Events act as notifications rather than complete trade records. Upon receiving an event, the frontend retrieves the latest trade data through the REST API.

### Testing the SSE Endpoint Manually

Open a terminal and execute:

```bash
curl -N http://localhost:3000/api/v1/trades/events
```

Keep the connection open and create, amend, or cancel a trade through the application.

The corresponding event will appear in the terminal.

The SSE implementation uses an in-memory event publisher and does not provide durable event storage or replay. Clients retrieve the latest persisted data after reconnecting.

## Testing

The application includes automated unit and integration tests covering business logic, request validation, frontend state management, database persistence, concurrency control, and real-time event delivery.

### Test Summary

| Test Suite            | Test Files | Passing Tests |
| --------------------- | ---------: | ------------: |
| Backend Unit Tests    |          7 |           108 |
| Frontend Unit Tests   |          6 |            46 |
| API Integration Tests |          1 |            16 |
| **Total**             |     **14** |       **170** |

### Backend Unit Tests

The backend unit tests cover:

- Trade creation and amendment DTO validation.
- Trade service business logic.
- Controller behavior.
- Trade cancellation and status transitions.
- Error handling.
- Trade event publishing.
- Randomized trade generation.
- Database seeding behavior.

To execute the backend unit tests:

```bash
cd backend
npm ci
npm run test
```

### Frontend Unit Tests

The frontend unit tests cover:

- Trade searching and filtering.
- Numeric, string, and date sorting.
- Pagination and boundary conditions.
- Form value conversion.
- Partial amendment request generation.
- API data fetching and error handling.
- Request cancellation using AbortController.
- SSE connection lifecycle and event handling.

To execute the frontend unit tests:

```bash
cd frontend
npm ci
npm run test
```

React Testing Library and jsdom are used to test custom hooks in a simulated browser environment.

External dependencies are mocked to keep unit tests independent of the running application and database.

### Integration Tests

Integration tests execute actual HTTP requests against a running NestJS application connected to PostgreSQL.

The integration test suite covers:

- Trade retrieval and response structure.
- Successful trade creation and persistence.
- Invalid request validation.
- Partial amendment and persistence.
- Trade cancellation and status transitions.
- Operations against nonexistent trades.
- Rejection of modifications to cancelled trades.
- Concurrent cancellation requests.
- SSE event delivery for creation, amendment, and cancellation.

#### Start the Integration Test Environment

From the project root, stop the existing application containers:

```bash
docker compose down
```

Start an isolated Docker Compose project:

```bash
docker compose -p trade-blotter-test up -d --build backend
```

This creates a separate backend container, PostgreSQL container, network, and project-scoped database volume.

Verify that the backend is ready:

```bash
docker compose -p trade-blotter-test logs backend
```

Wait until the logs indicate that the NestJS application has successfully started.

#### Execute Integration Tests

```bash
cd backend
npm ci
npm run test:integration
```

The integration tests use the native Fetch API and the `eventsource` development dependency to verify actual REST and SSE communication.

The default integration test API URL is:

`http://localhost:3000/api/v1`

It can be overridden using the `TEST_API_URL` environment variable.

**Important:** Integration tests create and modify database records. Always ensure that the isolated test environment is running before executing them.

#### Stop the Integration Test Environment

From the project root:

```bash
docker compose -p trade-blotter-test down
```

To restore the original application environment:

```bash
docker compose up -d --build
```

### Build and Code Quality Verification

Backend:

```bash
cd backend
npm run build
npm run lint
```

Frontend (from the project root):

```bash
cd frontend
npm run build
npm run lint
```

### Manual Verification

Manual testing was performed for:

- Trade creation, amendment, and cancellation through the user interface.
- Searching, filtering, sorting, and pagination.
- Real-time synchronization across multiple browser tabs.
- SSE disconnection and automatic reconnection.
- Recovery of missed trade updates.
- Loading, error, and empty state behavior.
- Docker container startup and networking.
- Fresh database initialization, migrations, and seeding.
- Database persistence across container recreation.

### Testing Limitations

- Automated browser end-to-end testing is not included.
- A formal code coverage percentage has not been measured.
- Concurrent cancellation behavior is tested, but comprehensive load and stress testing are outside the assessment scope.
- Integration test records accumulate within the isolated test database.
- Backend linting reports six non-blocking warnings related to intentional DTO-to-plain-object conversion.

## Assumptions

The following assumptions were made to keep the implementation aligned with the assessment scope.

### Business Assumptions

- All trades represent equity transactions.
- Each trade has a unique, system-generated UUID.
- A newly created trade has an initial status of `ACTIVE`.
- Trades can only be amended or cancelled while they are active.
- Cancellation is a terminal status, and cancelled trades cannot be reactivated.
- Cancelled trades remain visible in the trade blotter.
- Trade quantities are positive whole numbers.
- Trade prices are positive values with up to four decimal places.
- Trade symbols, traders, books, and counterparties are entered as text rather than selected from external reference data.
- If a trade date is not provided during creation, the current timestamp is used.

### Technical Assumptions

- Approximately 100–1,000 trades are sufficient for the intended demonstration.
- An initial dataset of 500 randomized trades provides sufficient data for demonstrating application functionality.
- Sample trade data does not require external market data providers.
- PostgreSQL is the authoritative source of trade information.
- The application runs as a single backend instance.
- Connected clients require notifications of trade changes rather than a complete historical event stream.
- Clients retrieve the latest persisted data after an SSE reconnection.
- All users have equal access to trade operations because authentication and authorization are outside the implemented scope.
- The application is intended for local demonstration rather than production deployment.
- The primary user interface is designed for desktop users.

## Trade-offs and Limitations

The implementation prioritizes simplicity, maintainability, and functional completeness within the assessment scope rather than production-scale architecture.

### Server-Sent Events Instead of WebSockets

SSE provides a simpler communication mechanism because real-time updates only require server-to-client notifications.

**Benefits:**

- Native browser support through EventSource.
- Automatic reconnection.
- Reduced implementation complexity.

**Trade-offs:**

- Unidirectional communication.
- No durable event replay in the current implementation.
- Not suitable for requirements involving continuous bidirectional messaging.

### In-Memory Event Publishing

Trade events are published using an RxJS Subject without introducing an external message broker.

**Benefits:**

- Fewer infrastructure dependencies.
- Simple implementation and deployment.

**Trade-offs:**

- Events are not persisted.
- Events may be missed while clients are disconnected.
- Multiple backend instances cannot share events without additional infrastructure.

Clients recover missed updates by retrieving the latest persisted trade data upon reconnection.

### Client-Side Sorting, Filtering, and Pagination

Trade records are retrieved from the backend and processed on the frontend.

**Benefits:**

- Simpler API design.
- Immediate filtering and sorting interactions.
- Appropriate for the expected dataset of 100–1,000 trades.

**Trade-offs:**

- All trade records are transferred to the client.
- Increased browser memory consumption as the dataset grows.
- Larger datasets would require server-side filtering, sorting, and pagination.

### Full Data Refresh on Trade Events

The frontend retrieves the latest trade records whenever a trade notification is received.

**Benefits:**

- PostgreSQL remains the authoritative source of data.
- Reduced client-side synchronization complexity.
- Avoids maintaining separate event-based state reconciliation logic.

**Trade-offs:**

- Additional HTTP requests and database queries.
- Increased network usage.
- High-frequency trade updates may require batching or incremental updates.

### Atomic Conditional Updates

Trade amendments and cancellations use conditional database updates to enforce valid status transitions.

**Benefits:**

- Prevents amendments to cancelled trades.
- Prevents multiple successful cancellations of the same trade.
- Avoids unnecessary explicit locking.

**Trade-offs:**

- Concurrent amendments to the same field follow last-write-wins behavior.
- Optimistic versioning is not implemented.

### Financial Numeric Precision

PostgreSQL uses a fixed-precision numeric column for trade prices, while the application represents prices using JavaScript numbers.

This is sufficient for the demonstrated price entry and display requirements. However, financial calculations requiring strict decimal precision would benefit from decimal arithmetic libraries or another exact numeric representation.

### Randomized Sample Data

The application generates 500 sample trades when the database is empty.

This eliminates dependencies on external market data providers but does not represent actual market transactions or live market prices.

### Native React Hooks and CSS

The frontend uses native React hooks and CSS instead of introducing additional state management frameworks or component libraries.

This reduces dependencies and complexity but may require additional abstraction as the application grows.

### Local Deployment

Docker Compose provides a reproducible local environment for the frontend, backend, and database.

The current deployment does not include production infrastructure, high availability, HTTPS termination, centralized monitoring, or production-grade secret management.

### Features Outside the Implemented Scope

The following capabilities were intentionally excluded to maintain focus on the core assessment requirements:

- Authentication and authorization.
- Historical trade amendment audit trails.
- Position aggregation and profit-and-loss calculations.
- Distributed event publishing.
- Automated browser end-to-end testing.
- Large-scale performance and stress testing.

These capabilities could be introduced as future requirements without unnecessarily complicating the current implementation.

## AI Usage and Transparency

AI assistance was used during the development of this assessment to support requirement analysis, architectural discussions, implementation guidance, troubleshooting, testing, and documentation.

AI-generated suggestions were reviewed, evaluated, and selectively adopted based on the assessment requirements and project constraints.

Implementation and verification were performed iteratively, with architectural decisions prioritizing simplicity, maintainability, and appropriate trade-offs.

Additional documentation is provided in the following files:

- [AI_USAGE.md](./AI_USAGE.md) — AI tools used, their purpose, influenced decisions, and accepted or rejected suggestions.
- [PROMPT_LOG.md](./PROMPT_LOG.md) — Representative development prompts and summarized AI responses.
