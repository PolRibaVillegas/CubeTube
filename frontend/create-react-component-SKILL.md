---
name: create-react-component
description: Create or update a React functional component with TypeScript (TSX) and its corresponding unit/integration test using Jest and React Testing Library. Use whenever asked to create a UI component, form, view, or button.
---

# Skill: Create React Component with Tests

Follow these steps to generate a clean, accessible React component in TypeScript along with its corresponding test file using Jest, React Testing Library, and `@testing-library/user-event`.

## 1. File Location & Naming Conventions
- Place the component in `src/components/<ComponentName>/<ComponentName>.tsx` (or `src/pages/` if it represents a route page).
- Place the test file directly adjacent to the component: `src/components/<ComponentName>/<ComponentName>.test.tsx`.
- Use **PascalCase** for component filenames and function names (e.g., `SearchForm.tsx`, `SearchForm.test.tsx`).

## 2. Component Implementation Guidelines (`.tsx`)
1. **TypeScript Props**: Define an explicit `type Props = { ... }` or `interface <ComponentName>Props` for all inputs and callbacks.
2. **Functional Component**: Use typed functional components returning JSX/TSX.
3. **Accessibility (a11y)**:
   - Form controls must have associated `<label htmlFor="...">` matching input `id`.
   - Buttons must have descriptive text or `aria-label`.
   - Lists (`.map()`) must use unique, stable `key` attributes (never use array index if items can change).
4. **State & Events**:
   - Keep state local (`useState`) or lift to parent if shared.
   - Handle form submission with `e.preventDefault()`.
5. **API Calls**: If fetching data, call `fetch` inside `useEffect` and handle loading/error states.

### Component Template
```tsx
import { useState, FormEvent } from 'react'

type SearchFormProps = {
  initialQuery?: string
  onSearch: (query: string) => void
}

export function SearchForm({ initialQuery = '', onSearch }: SearchFormProps) {
  const [query, setQuery] = useState(initialQuery)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSearch(query)
  }

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <label htmlFor="search-input">Search Query</label>
      <input
        id="search-input"
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit">Submit</button>
    </form>
  )
}
```

## 3. Test File Guidelines (`.test.tsx`)
1. **Test User Behavior, Not Implementation**: Query elements by role (`getByRole`), label text (`getByLabelText`), or visible text (`getByText`). Avoid internal state inspection.
2. **User Interactions**:
   - Initialize `userEvent.setup()`.
   - Use `await user.type(...)` and `await user.click(...)`.
3. **Assertions**: Use `@testing-library/jest-dom` matchers like `toBeInTheDocument()`, `toHaveValue()`, `toHaveBeenCalledWith()`.
4. **Async Operations**:
   - Use `findByRole` / `findByText` for async content arriving after render.
   - Mock network calls at the network level using MSW (`msw`) when calling APIs.

### Test Template
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchForm } from './SearchForm'

describe('SearchForm', () => {
  it('renders input with label and submit button', () => {
    render(<SearchForm onSearch={jest.fn()} />)

    expect(screen.getByLabelText('Search Query')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument()
  })

  it('allows typing and triggers onSearch when submitted', async () => {
    const user = userEvent.setup()
    const handleSearch = jest.fn()

    render(<SearchForm onSearch={handleSearch} />)

    const input = screen.getByLabelText('Search Query')
    await user.type(input, 'React Testing')
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(handleSearch).toHaveBeenCalledWith('React Testing')
    expect(handleSearch).toHaveBeenCalledTimes(1)
  })
})
```

## 4. Verification Step
Run the test suite to ensure the new component passes all tests and linting:
```bash
npm test -- src/components/<ComponentName>/<ComponentName>.test.tsx
npm run lint
```
