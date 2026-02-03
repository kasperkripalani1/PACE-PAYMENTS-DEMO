## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-19 - Localization Consistency
**Learning:** Partial localization (e.g., changing one form to German while the rest of the app is English) creates a confusing, mixed-language UX.
**Action:** When applying accessibility fixes, preserve the existing language context unless a full localization effort is planned. Always verify consistency with the surrounding UI.
