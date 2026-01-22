## 2024-05-22 - Accessibility in Chat Components
**Learning:** Chat interfaces often lack basic ARIA labels for icon-only buttons (Send) and inputs, making them difficult for screen reader users. Also, empty states should be welcoming (No notes yet) rather than technical (End of message history).
**Action:** Always verify chat inputs and send buttons have 'aria-label', and ensure the message list has 'role="log"' or similar.
