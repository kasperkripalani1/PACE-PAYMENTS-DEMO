## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-18 - List View Empty States & Input Labels
**Learning:** Multiple list views (e.g., Clients) used search inputs without visible labels or `aria-label`, and lacked empty states, leaving users confused when filtering yielded no results.
**Action:** Systematically check all list views for empty states and accessible search inputs.
