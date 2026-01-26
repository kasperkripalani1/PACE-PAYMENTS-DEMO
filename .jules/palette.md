## 2025-02-18 - Accessibility: Implicit vs Explicit Labels
**Learning:** While `placeholder` text provides visual cues, it is not a substitute for accessible labels. Screen readers often ignore placeholders or treat them inconsistently.
**Action:** Always use explicit `<Label>` components associated via `htmlFor` and `id` for form inputs. Use `aria-hidden="true"` for decorative icons inside input groups to reduce noise for screen reader users.
