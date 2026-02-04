## 2024-05-22 - Privilege Escalation in Registration
**Vulnerability:** The public registration endpoint accepted a `role` field in the request body, allowing any user to register as an Admin.
**Learning:** The `CreateUserRequest` struct included the `role` field, which was then directly passed to the user creation logic. This is a Mass Assignment vulnerability.
**Prevention:** Use strict DTOs (Data Transfer Objects) for API requests that only include fields the user is allowed to set. Hardcode or derive sensitive values like roles on the server side, rather than trusting user input.

## 2024-05-22 - [Unused Security Control]
**Vulnerability:** The RateLimiter struct and logic existed in the codebase but were not applied to any routes, leaving authentication endpoints vulnerable to brute force attacks.
**Learning:** Existence of security code (middleware, helpers) does not imply it is active. Always verify the wiring in the main application entry point.
**Prevention:** Use integration tests that specifically test for the presence of security controls (e.g., verifying 429 Too Many Requests responses).

## 2024-05-24 - Missing Input Validation Enforcement
**Vulnerability:** API handlers were using `Json<T>` which does not trigger `validator` checks, even though request structs had `#[derive(Validate)]`. This allowed invalid data (e.g. short passwords, invalid emails) to bypass checks.
**Learning:** `derive(Validate)` is passive; it requires explicit execution. Axum's default `Json` extractor does not know about `validator`.
**Prevention:** Use the custom `ValidatedJson<T>` extractor which automatically runs validation on deserialization.
