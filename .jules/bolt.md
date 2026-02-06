## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-23 - Optimizing Client-Side Joins
**Learning:** When performing client-side joins (like mapping Debts to Debtors), avoid recalculating the lookup map when the parent list changes (e.g., search/filter). Split the `useMemo` into two: one for building the lookup map (dependent on the child data) and one for the join (dependent on parent list and lookup map).
**Action:** Review other pages with similar `useMemo` patterns (e.g., `Clients.tsx`) and split the memoization to avoid redundant expensive computations.

## 2026-02-06 - Hybrid Filtering with Debounced Search
**Learning:** Combining server-side debounced search with client-side immediate filtering provides the best UX. The client-side filter acts on stale data (instant feedback), while `keepPreviousData` prevents layout shifts until the debounced server response arrives.
**Action:** Use `useDebounce` for query keys and `useMemo` for local filtering in search-heavy components. Ensure `placeholderData: keepPreviousData` is used to maintain UI stability.
