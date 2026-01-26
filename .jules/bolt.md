## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-24 - AuditTrail Filtering Optimization
**Learning:** `AuditTrail` component was rendering all events regardless of the selected filter, leading to unnecessary DOM nodes. Implementing filtering logic inside the `useMemo` grouping step significantly reduces the number of rendered items. Also, `Intl.DateTimeFormat` reuse is preferred over `toLocaleTimeString` in loops.
**Action:** When working with filtered lists, ensure the filtering happens *before* or *during* the data transformation step (e.g., inside `useMemo`) rather than rendering everything. Check for repetitive date formatting in lists and extract the formatter.
