## 2025-05-23 - React Component Optimization in AuditTrail
**Learning:** `useMemo` is critical for expensive array reductions like grouping events by date, especially when component state (like filters) changes frequently but doesn't affect the source data.
**Action:** Identify derived state calculations in components with list props and verify if they are memoized. Avoid creating `new Date()` inside loops if the reference time (today) is constant for the render.

## 2025-05-24 - React Re-render Optimization in Chat Inputs
**Learning:** Input fields controlled by component state cause the entire component subtree to re-render on every keystroke. For components rendering large lists (like chat history), this is a significant bottleneck.
**Action:** Extract list rendering into a separate `React.memo` component when the parent handles high-frequency state updates like text input.
