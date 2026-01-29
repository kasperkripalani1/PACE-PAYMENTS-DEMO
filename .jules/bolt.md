## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-23 - Optimizing Client-Side Joins
**Learning:** When performing client-side joins (like mapping Debts to Debtors), avoid recalculating the lookup map when the parent list changes (e.g., search/filter). Split the `useMemo` into two: one for building the lookup map (dependent on the child data) and one for the join (dependent on parent list and lookup map).
**Action:** Review other pages with similar `useMemo` patterns (e.g., `Clients.tsx`) and split the memoization to avoid redundant expensive computations.

## 2026-01-29 - Debouncing Search Queries
**Learning:** Direct mapping of input state to `useQuery` keys causes API thrashing on every keystroke. Separating "input state" (for UI responsiveness) from "query state" (debounced for API) is essential for performance.
**Action:** When inspecting search implementations, always verify if the query state is debounced. If not, introduce `useDebounce` to decouple the input from the network request.
