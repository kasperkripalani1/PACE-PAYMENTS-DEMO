## 2025-02-18 - Input Accessibility & Language Pattern
**Learning:** Inputs consistently used placeholders without visible labels or `aria-label` attributes, compromising accessibility. The application targets German users, but some components (Login) were in English.
**Action:** Ensure all new inputs have `aria-label` if visual labels are omitted. Verify target language is German for all new UI text.

## 2025-02-18 - Language Consistency vs Localization
**Learning:** The application has a split personality: Login is German, but Dashboard/inner pages are English. Attempting to localize a single page (NewCase) created a jarring inconsistency with the navigation shell.
**Action:** Do not translate individual pages unless a full localization strategy is in place. Stick to the dominant language of the surrounding shell (English in this case) while maintaining accessibility improvements.
