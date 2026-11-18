# Frontend Agents Configuration (GitHub Copilot Instructions)

Configuration instructions for GitHub Copilot when generating, modifying, or testing code in the frontend repository (`React + TypeScript + Vite`).

---

## 1. Project Overview & Architecture Map

- **Stack**: React 18+, TypeScript, Vite (`react-ts` template), `react-router-dom`.
- **Testing**: Jest + `@testing-library/react` + `@testing-library/user-event` + MSW (Component/Integration) and Playwright (E2E).
- **Backend Coupling**: Consumes a Spring Boot Java REST backend via HTTP DTOs.
- **Directory Structure**:
  ```text
  frontend/
  ├── public/              # Static assets
  ├── src/
  │   ├── main.tsx         # App entry point (StrictMode + createRoot)
  │   ├── App.tsx          # Router setup (BrowserRouter, Routes, Route)
  │   ├── components/      # Reusable TSX components
  │   ├── pages/           # Page views (Home, Profile, etc.)
  │   ├── hooks/           # Custom React hooks (useFetch, useToggle)
  │   ├── types/           # TypeScript interfaces matching Backend DTOs
  │   └── mocks/           # MSW handlers and server setup (handlers.ts, server.ts)
  ├── e2e/                 # Playwright E2E tests (*.e2e.ts)
  ├── index.html           # HTML container loading main.tsx
  ├── vite.config.ts       # Vite configuration
  ├── tsconfig.json        # TypeScript configuration
  └── eslint.config.js     # ESLint configuration
  ```

---

## 2. Essential Commands

- **Dev Server**: `npm run dev` _(starts Vite dev server at http://localhost:5173)_
- **Build**: `npm run build` _(runs TypeScript compilation and Vite build)_
- **Lint**: `npm run lint` _(runs ESLint check)_
- **Run Component/Integration Tests**: `npm test` _(runs Jest)_
- **Coverage Report**: `npx jest --coverage`
- **Run E2E Tests**: `npm run e2e` _(runs Playwright tests)_
- **Run E2E UI Mode**: `npm run e2e:ui` _(opens Playwright interactive UI)_

---

## 3. Frontend Code Conventions

### Component Construction

- Write functional components returning TSX, exported as named or default functions.
- Name component files and functions in **PascalCase** (`SearchForm.tsx`, `VideoList.tsx`).
- Define explicit TypeScript prop types using `type Props = { ... }`.
- Use React Router's `<Link>` and `<Outlet>` for navigation and layouts; avoid full page reloads.

### State & Hooks

- Use `useState` for local component state.
- Keep state as low in the component tree as possible; lift state up only when multiple sibling components require it.
- Use `useEffect` for side-effects (e.g., API calls via `fetch`). Always specify a valid dependency array (`[]` for initial mount). Never update state that is also a dependency.
- Extract complex or reusable stateful logic into **custom hooks** named with the `use` prefix (e.g., `useRates`).

### Forms & Accessibility

- Build controlled inputs with `value` bound to state and `onChange` updating state.
- Use `<form onSubmit={handleSubmit}>` with `e.preventDefault()` to prevent page refresh.
- Always wrap or link inputs with `<label htmlFor="field-id">` for accessibility and user-centric testing.

### Backend Integration

- Place all TypeScript interfaces representing Spring Boot DTOs in `src/types/`.
- Do NOT alter Java backend code, entities, or controllers when building frontend components.

---

## 4. Testing Strategy & Rules

Follow the **Testing Trophy** approach (Testing Library + Jest for Integration, Playwright for E2E).

### Component & Integration Testing (Jest + Testing Library)

- **Test like a user**: Assert on what the user sees and does, not on internal state, props, or implementation details.
- **Query Priority**:
  1. `getByRole` (e.g., `getByRole('button', { name: 'Submit' })`) — **First Choice**
  2. `getByLabelText` (for form inputs)
  3. `getByPlaceholderText` / `getByText` / `getByAltText`
  4. `getByTestId` — **Last resort only**
- **User Interactions**: Use `@testing-library/user-event` with `userEvent.setup()` and `await user.click()` or `await user.type()`. Avoid `fireEvent`.
- **Async Assertions**: Use `findByRole` / `findByText` or `waitFor()` when elements appear after async operations or API calls. Never use `setTimeout()`.
- **HTTP Mocking**: Intercept API requests using **MSW** (`msw/node`) with `http.get` / `http.post` and `HttpResponse.json()`. Do NOT manually mock global `fetch`.

### E2E Testing (Playwright)

- Place E2E tests in `e2e/` with filenames ending in `.e2e.ts`.
- Use `page.goto('/')`, `page.getByRole(...)`, `expect(page).toHaveURL(...)`, and `expect(page).toHaveScreenshot()`.
- Always `await` all Playwright asynchronous locator and page calls.

---

## 5. Branch, PR & Git Workflow

- **Branch Naming**: `feature/<ticket>-short-name` or `fix/<description>`.
- **Commits**: Follow **Conventional Commits** (`feat:`, `fix:`, `test:`, `refactor:`).
- **Pull Requests**: Never commit directly to `main`. All changes require a PR, CI passing, and code review approval.

---

## 6. Definition of Done (DoD)

1. `npm run build` succeeds without TypeScript or bundle errors.
2. `npm run lint` passes with 0 errors.
3. Component and integration tests pass via `npm test`.
4. API interactions are tested against MSW handlers.
5. All new components match defined TypeScript types/interfaces.
