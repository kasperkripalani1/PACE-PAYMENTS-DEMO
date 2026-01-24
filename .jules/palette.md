## 2024-05-22 - Decorative Icons Visibility
**Learning:** Multiple components (InternalNotesChat, KPICard) feature decorative icons/emojis without `aria-hidden="true"`, creating redundant noise for screen readers.
**Action:** Systematically add `aria-hidden="true"` to decorative icons, especially when paired with visible text or valid aria-labels.
