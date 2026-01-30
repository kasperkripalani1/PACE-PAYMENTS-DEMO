## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-19 - Perceived Performance & Feedback
**Learning:** fast synchronous actions (like client-side export) lack "weight" and feedback, leaving users unsure if the action succeeded.
**Action:** Implement artificial delay (500ms) with loading states and success toasts for instant-action buttons to confirm execution and prevent double-clicks.
