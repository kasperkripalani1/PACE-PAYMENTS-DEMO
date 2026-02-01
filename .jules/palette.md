## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-18 - Form Accessibility & Feedback Patterns
**Learning:** Radix UI `SelectTrigger` does not automatically associate with `Label` unless an `id` is explicitly passed. Decorative icons inside inputs are often not hidden from screen readers, causing redundancy.
**Action:** Always add `id` to `SelectTrigger` and `aria-hidden="true"` to decorative icons. Replace custom toast implementations with `sonner` for consistency.
