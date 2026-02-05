## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-19 - Empty State Context & Loading Standardization
**Learning:** Empty states were generic, failing to guide users when search filters yielded no results vs. when the collection was truly empty. Text-only loading states lacked visual feedback.
**Action:** Implement conditional empty states that reference the current search term (e.g., "No results for 'X'"). Standardize loading indicators using the `Loader2` component with `animate-spin`.
