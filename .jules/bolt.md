## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-23 - Optimizing Client-Side Joins
**Learning:** When performing client-side joins (like mapping Debts to Debtors), avoid recalculating the lookup map when the parent list changes (e.g., search/filter). Split the `useMemo` into two: one for building the lookup map (dependent on the child data) and one for the join (dependent on parent list and lookup map).
**Action:** Review other pages with similar `useMemo` patterns (e.g., `Clients.tsx`) and split the memoization to avoid redundant expensive computations.

## 2025-05-23 - Syncing Frontend Filter with Debounced Search
**Learning:** When using backend search with a debounce, the frontend filter (if used for immediate feedback or fallback data) should also use the debounced value. Using the immediate input value can cause the UI to filter "stale" backend data with "fresh" search terms, often resulting in an empty list ("flash of no content") until the API responds.
**Action:** When implementing debounced API search, ensure any client-side derived state (like filtering) also depends on the debounced value, or explicitly handle the "loading" state to avoid showing mismatched results.
