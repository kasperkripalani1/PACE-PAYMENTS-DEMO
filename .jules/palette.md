## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-18 - Partial Localization Risks
**Learning:** Attempting partial localization (e.g., just the dashboard) while the rest of the app remains in English creates a jarring "Denglisch" experience.
**Action:** Do not localize individual pages without a global i18n strategy. Stick to the dominant language (English) unless a full translation system is in place.
