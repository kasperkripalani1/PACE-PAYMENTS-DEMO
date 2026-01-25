## 2024-05-22 - Login Accessibility & Feedback
**Learning:** Even "minimalist" login forms need explicit labels for accessibility. Placeholders vanish when typing, leaving users without context. Explicit `<Label>` components, even if hidden visually or styled subtly, are crucial. Also, async actions like login MUST have visual feedback (spinner) to prevent double-submissions and uncertainty.
**Action:** Always verify forms have labels (visible or aria-label) and buttons have loading states. Check `authStore` integration carefully as type mismatches can hide logic bugs.
