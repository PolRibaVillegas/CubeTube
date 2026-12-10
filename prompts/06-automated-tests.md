# Generating automated tests for backend and frontend

**Approved on:** 2026-12-10
**Approved by:** Project team (approval confirmed by the requester)
**Used for:** Adding tests for Spring Boot backend services/controllers and React frontend components

## Prompt

Generate new automated tests for both the **backend** (Spring Boot, Java 21) and the **frontend** (React + TypeScript, Vite) following our `AGENTS.md` and testing conventions.

**STRICT RULES:**

- **DO NOT modify any production/application code.** Only create new test files (or add tests to existing test files). Application functionality must remain 100% untouched.
- First, inspect the existing test setup (`pom.xml`, `jest.config.*`, `jest.setup.*`, `package.json`, and existing tests) to reuse the exact libraries, mocks, and patterns already configured.
**1. Backend Tests (`backend/`):**

- Add unit tests for Services and MockMvc tests for Controllers covering the main features (auth/login/register, video listing/search/tags, and video analytics).
- Mock external dependencies/repositories where appropriate so tests are fast and deterministic.
- Run `cd backend && ./mvnw test` and fix any issues in the test files until every test passes.
**2. Frontend Tests (`frontend/`):**

- Create `*.test.tsx` files next to the components/pages (e.g., Login/Register, Home search & tag filtering, VideoPage, VideoAnalytics).
- Follow Testing Library best practices: one `describe` per component, query by role/label (`getByRole`, `getByLabelText`), simulate interactions with `userEvent.setup()`, wrap routed components in `MemoryRouter`, and mock all HTTP calls (using MSW or the project's existing mock setup—never call the real backend).
- Run `cd frontend && npm test` and fix any issues in the test files until every test passes.
**3. Final Output (in Spanish):**

- List only the test files you created/updated.
- Remind me of the exact terminal commands to run the backend tests, the frontend tests, and the coverage report so I can verify everything passes.

## Notes

The repository does not currently implement video tag filtering; tests must not imply that behavior exists or change production code to add it.
