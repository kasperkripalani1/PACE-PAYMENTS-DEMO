## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-18 - Loading States & Icon Accessibility
**Learning:** Tables and lists often used plain text "Laden..." which lacks visual feedback. Decorative icons were exposed to screen readers, creating noise.
**Action:** Replace text-only loading states with `Loader2` spinner. Systematically use `aria-hidden="true"` on decorative icons.
