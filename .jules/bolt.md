## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-23 - Optimizing Client-Side Joins
**Learning:** When performing client-side joins (like mapping Debts to Debtors), avoid recalculating the lookup map when the parent list changes (e.g., search/filter). Split the `useMemo` into two: one for building the lookup map (dependent on the child data) and one for the join (dependent on parent list and lookup map).
**Action:** Review other pages with similar `useMemo` patterns (e.g., `Clients.tsx`) and split the memoization to avoid redundant expensive computations.

## 2025-05-23 - Optimizing Search with Hybrid Filtering
**Learning:** Combining debounced server-side search with immediate client-side filtering provides the best UX. Use `useDebounce` for the query key but keep the raw input state for the client-side filter. This ensures the UI feels responsive (optimistic filtering) while preventing API spam.
**Action:** When optimizing search pages (like `Clients.tsx` or `Debtors.tsx`), ensure the `useQuery` depends on the *debounced* value, while the UI list rendering filters based on the *immediate* input value (if data is available) or waits for the query.
