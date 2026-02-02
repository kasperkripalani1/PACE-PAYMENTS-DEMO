## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-23 - Optimizing Client-Side Joins
**Learning:** When performing client-side joins (like mapping Debts to Debtors), avoid recalculating the lookup map when the parent list changes (e.g., search/filter). Split the `useMemo` into two: one for building the lookup map (dependent on the child data) and one for the join (dependent on parent list and lookup map).
**Action:** Review other pages with similar `useMemo` patterns (e.g., `Clients.tsx`) and split the memoization to avoid redundant expensive computations.

## 2025-05-24 - Search Debouncing and Formatter Instantiation
**Learning:** Instantiating `Intl.NumberFormat` inside a component's render loop (or even inside the component body without memoization) is a significant performance bottleneck for large lists. Moving these formatters to module scope or using a memoized singleton improves render performance. Additionally, connecting search inputs directly to `useQuery` keys without debouncing causes excessive API calls and re-renders.
**Action:** Always debounce search inputs that trigger API calls (use `useDebounce`). Move static helper functions and formatter instances outside the component definition.
