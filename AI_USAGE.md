# AI Usage Report

## 1. AI Tool Used

OpenAI ChatGPT was used as a technical discussion partner and development assistant throughout the assessment.

## 2. Development Approach

I approached the assessment by prioritizing the core requirements, evaluating architectural alternatives, and implementing the application incrementally.

I used AI to support technical discussions, explore implementation approaches, generate code examples, troubleshoot issues, and identify potential edge cases.

Rather than adopting recommendations immediately, I evaluated them against the assessment requirements, technical constraints, implementation complexity, and maintainability.

Each major implementation phase was followed by verification before proceeding to the next phase.

## 3. Architectural and Implementation Decisions

The following decisions were informed by technical discussions with AI:

| Area                    | Decision                                       | Rationale                                                                       |
| ----------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| Backend                 | NestJS with TypeScript                         | Structured architecture, dependency injection, and testability.                 |
| Database                | PostgreSQL                                     | Relational data modeling, numeric precision, and concurrency support.           |
| Real-time communication | Server-Sent Events                             | Server-to-client notifications without unnecessary bidirectional communication. |
| Concurrency control     | Atomic conditional updates                     | Enforce valid trade status transitions and prevent conflicting cancellations.   |
| Data processing         | Client-side sorting, filtering, and pagination | Appropriate for the expected dataset size.                                      |
| Deployment              | Docker Compose                                 | Simplified installation and reproducible application setup.                     |

These decisions were made with the objective of delivering a maintainable solution without introducing unnecessary architectural complexity.

## 4. Accepted and Reconsidered Recommendations

### Accepted Recommendations

- Using SSE instead of WebSockets for notification-based real-time communication.
- Using explicit database migrations for reproducible schema management.
- Using atomic conditional updates to protect trade status transitions.
- Retrieving the latest trade data after SSE reconnection.
- Isolating integration tests from the primary application database.

### Reconsidered or Rejected Approaches

- **SQLite:** Initially considered for simplicity but replaced with PostgreSQL after evaluating database capabilities and concurrency requirements.
- **Standalone Express:** Reconsidered in favor of NestJS for its structured architecture, dependency injection, and testing support.
- **External market data APIs:** Evaluated but excluded because locally generated sample data was sufficient for the assessment.
- **Additional optional features:** Deferred to prioritize core requirements and avoid unnecessary complexity.

## 5. Representative Prompts

The following examples are paraphrased from technical discussions during development:

- What are the trade-offs between SQLite and PostgreSQL for the expected dataset and concurrency requirements?
- What limitations should I consider when choosing SSE instead of WebSockets for server-to-client notifications?
- Is client-side pagination reasonable for the expected dataset, and what limitations should be documented?
- What additional edge cases should be considered when testing trade status transitions and concurrent cancellation requests?
- Is the proposed enhancement necessary to satisfy the assessment requirements, or would it introduce unnecessary complexity?

These discussions were used to evaluate technical alternatives, review implementation decisions, identify potential risks, and validate architectural trade-offs.

Additional prompts, summarized responses, and resulting decisions are documented in [PROMPT_LOG.md](./PROMPT_LOG.md).

## 6. Implementation Review and Validation

I validated the implementation through automated and manual testing, including:

- 108 backend unit tests.
- 46 frontend unit tests.
- 16 API integration tests.
- Successful backend and frontend builds.
- Concurrent trade cancellation verification.
- Real-time synchronization across multiple browser tabs.
- SSE reconnection and missed update recovery.
- Docker initialization, database migrations, and data persistence.

A total of 170 automated tests passed during development.

## 7. Conclusion

AI assisted the development process by providing technical perspectives, implementation guidance, code examples, and troubleshooting support.

I retained responsibility for evaluating recommendations, making implementation decisions, and verifying the resulting application.

The primary objective was to deliver a functional, maintainable solution with clearly understood architectural decisions and documented trade-offs.
