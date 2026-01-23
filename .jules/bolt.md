## 2024-05-22 - [Missing Memoization in List Components]
**Learning:** List components like `AuditTrail` perform expensive grouping operations (O(N)) on every render and lack `React.memo`, causing unnecessary re-calculations when parent state changes (e.g., input interactions).
**Action:** Use `React.memo` for list components and `useMemo` for derived data transformations to ensure stable props don't trigger re-renders or re-calculations.
