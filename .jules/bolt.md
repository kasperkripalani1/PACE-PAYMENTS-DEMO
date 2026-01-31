## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-23 - Optimizing Client-Side Joins
**Learning:** When performing client-side joins (like mapping Debts to Debtors), avoid recalculating the lookup map when the parent list changes (e.g., search/filter). Split the `useMemo` into two: one for building the lookup map (dependent on the child data) and one for the join (dependent on parent list and lookup map).
**Action:** Review other pages with similar `useMemo` patterns (e.g., `Clients.tsx`) and split the memoization to avoid redundant expensive computations.

## 2025-05-24 - Filter Before Map
**Learning:** In `Debtors.tsx`, expensive derived state (risk scores) was being calculated for ALL items before filtering. This caused unnecessary computation on every search keystroke or filter change.
**Action:** Invert the pipeline: Filter the raw list first, then map over the smaller filtered list to calculate expensive properties. This ensures complexity scales with the *result size*, not the dataset size.
