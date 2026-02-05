## 2024-05-22 - Privilege Escalation in Registration
**Vulnerability:** The public registration endpoint accepted a `role` field in the request body, allowing any user to register as an Admin.
**Learning:** The `CreateUserRequest` struct included the `role` field, which was then directly passed to the user creation logic. This is a Mass Assignment vulnerability.
**Prevention:** Use strict DTOs (Data Transfer Objects) for API requests that only include fields the user is allowed to set. Hardcode or derive sensitive values like roles on the server side, rather than trusting user input.

## 2024-05-22 - [Unused Security Control]
**Vulnerability:** The RateLimiter struct and logic existed in the codebase but were not applied to any routes, leaving authentication endpoints vulnerable to brute force attacks.
**Learning:** Existence of security code (middleware, helpers) does not imply it is active. Always verify the wiring in the main application entry point.
**Prevention:** Use integration tests that specifically test for the presence of security controls (e.g., verifying 429 Too Many Requests responses).

## 2026-01-27 - [Bypassed Input Validation]
**Vulnerability:** Input validation attributes (e.g., `#[validate(email)]`) existed on request structs but were ignored because the standard `Json` extractor was used instead of a validation-aware extractor.
**Learning:** Rust's type system and ecosystem libraries (like `validator`) are not magic; they require explicit invocation. Using standard types (`axum::Json`) bypasses custom validation logic attached to inner types.
**Prevention:** Implement and enforce the use of a `ValidatedJson` extractor that runs `validate()` during deserialization. Enforce this via code review or lints if possible.
