# AI Development Prompt Log

This document provides selected examples of AI-assisted technical discussions during the development of the Trade Blotter application.

Prompts are paraphrased for clarity, and responses are summarized to highlight relevant technical considerations and implementation decisions.

## 1. Database Evaluation

**Prompt:**

What are the trade-offs between SQLite and PostgreSQL for this application's expected dataset and concurrency requirements?

**Response Summary:**

SQLite simplifies local setup, while PostgreSQL offers greater flexibility for concurrent operations, relational constraints, and numeric precision.

**Decision:**

PostgreSQL was selected after evaluating both alternatives.

## 2. External Dependencies

**Prompt:**

Would integrating an external market data API provide enough value to justify the additional dependency?

**Response Summary:**

External APIs introduce availability, integration, and rate-limiting considerations. Generated sample data is sufficient for demonstrating the required functionality.

**Decision:**

External API integration was excluded to keep the application self-contained.

## 3. Real-Time Communication

**Prompt:**

What limitations should I consider when choosing SSE instead of WebSockets for server-to-client notifications?

**Response Summary:**

SSE simplifies unidirectional communication and reconnection but does not provide bidirectional messaging or durable event replay by default.

**Decision:**

SSE was selected because REST endpoints already handle client-initiated operations.

## 4. Concurrent Database Operations

**Prompt:**

What concurrency risks should be considered when amending or cancelling an active trade?

**Response Summary:**

Concurrent requests may introduce race conditions if status validation and database updates are performed separately. Atomic conditional updates can mitigate conflicting status transitions.

**Decision:**

Conditional database updates were used and validated through concurrent cancellation testing.

## 5. Data Processing Trade-offs

**Prompt:**

Is client-side pagination reasonable for the expected dataset of 100–1,000 trades, and what limitations should be documented?

**Response Summary:**

Client-side processing is reasonable for small datasets but introduces network and memory overhead as data volume increases.

**Decision:**

Client-side processing was retained, with scalability limitations documented in the README.

## 6. Docker Troubleshooting

**Prompt:**

Why does the database migration configuration fail when the local environment file is unavailable inside the Docker container?

**Response Summary:**

Unconditionally loading a local environment file causes an error when the file is absent. Docker-injected environment variables can provide the required configuration instead.

**Decision:**

Environment file loading was made conditional, and container startup was successfully verified.

## 7. Test Review

**Prompt:**

What additional edge cases should be considered when testing trade status transitions and concurrent cancellation requests?

**Response Summary:**

Relevant scenarios include repeated cancellation, amendments to cancelled trades, nonexistent records, invalid input, and simultaneous cancellation requests.

**Decision:**

These scenarios were covered through unit and integration testing, with results verified against the running application where applicable.

## 8. Requirement and Scope Review

**Prompt:**

Is the proposed enhancement necessary to satisfy the assessment requirements, or would it introduce unnecessary complexity?

**Response Summary:**

Optional enhancements should be evaluated against the assessment scope, implementation effort, and value to the core functionality.

**Decision:**

Development remained focused on the core requirements, with additional capabilities documented as potential future improvements.
