# URL Visit Tracker

A lightweight API to track and count visits to specific URLs.

## Libraries and Tools

This project uses a modern set of tools to ensure quality, performance, and a great developer experience.

-   **Web Framework**: **Fastify** - A web framework for Node.js focused on performance and low overhead, ideal for building fast APIs.
-   **ORM**: **Drizzle ORM** - A "headless" TypeScript ORM that offers end-to-end type safety, from the database to your application code. We use the `pg` driver for connecting to PostgreSQL.
-   **Data Validation**: **Zod** - A TypeScript-first schema declaration and validation library. It is integrated with Fastify via `fastify-type-provider-zod` to automatically validate request bodies and parameters.
-   **Testing**: **Vitest** - An extremely fast unit testing framework, with a Jest-compatible API and native integration with the Vite ecosystem.
-   **Code Quality**: **Biome** - A high-performance formatter and linter for web projects, ensuring a consistent code style and preventing common errors.
-   **Development Execution**: **tsx** - A command-line tool that allows running TypeScript and ESM files directly, without the need for an explicit compilation step during development.

## Testing Approaches

The project adopts two main testing strategies to ensure the code's robustness and correctness: Unit Tests and Integration Tests.

### Unit Tests

Unit tests focus on validating the smallest parts of the business logic in isolation.

-   **Location**: Files with the `-unit.test.ts` suffix.
-   **Strategy**: External dependencies, such as database repositories, are completely mocked using Vitest's `vi.mock` functionality. This ensures that tests are fast, predictable, and do not depend on external systems, like a real database.
-   **Example**: In the `UrlService` test (`url-service-unit.test.ts`), the `UrlRepository` is mocked to simulate database responses, allowing the service's business logic (creating or updating a URL) to be tested without touching the database.

### Integration Tests

Integration tests validate the interaction between the different components of the system, such as API routes, services, and the database.

-   **Location**: Files with the `-integration.test.ts` suffix.
-   **Database Strategy**: To create a realistic and self-contained testing environment, we use the **@electric-sql/pglite** library. It provides a full-featured PostgreSQL database that runs in memory during test execution.
-   **Isolation**: Before each integration test run, a Fastify server and a `pglite` database instance are created. A `beforeEach` hook is responsible for clearing all tables, ensuring that each test runs in a clean state and does not interfere with others.
-   **Example**: In the route tests (`urls-routes-integration.test.ts`), real HTTP requests are injected into the server. The entire flow is tested: the request hits the route, the controller calls the service, the service interacts with the database (the `pglite` instance), and the HTTP response is validated.

This hybrid approach allows for fast and isolated testing of business logic with unit tests, while integration tests ensure that all parts of the system work correctly together, all without the dependency on an external database environment.