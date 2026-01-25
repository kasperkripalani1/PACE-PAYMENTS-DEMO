## 2024-05-22 - Privilege Escalation in Registration
**Vulnerability:** The public registration endpoint accepted a `role` field in the request body, allowing any user to register as an Admin.
**Learning:** The `CreateUserRequest` struct included the `role` field, which was then directly passed to the user creation logic. This is a Mass Assignment vulnerability.
**Prevention:** Use strict DTOs (Data Transfer Objects) for API requests that only include fields the user is allowed to set. Hardcode or derive sensitive values like roles on the server side, rather than trusting user input.

## 2024-05-22 - [Unused Security Control]
**Vulnerability:** The RateLimiter struct and logic existed in the codebase but were not applied to any routes, leaving authentication endpoints vulnerable to brute force attacks.
**Learning:** Existence of security code (middleware, helpers) does not imply it is active. Always verify the wiring in the main application entry point.
**Prevention:** Use integration tests that specifically test for the presence of security controls (e.g., verifying 429 Too Many Requests responses).

## 2024-05-23 - Missing Input Validation in Auth
**Vulnerability:** The `login` and `register` endpoints accepted JSON payloads but did not execute the validation rules defined on the DTOs (Data Transfer Objects). This could allow invalid data (e.g., short passwords, invalid emails) to be processed.
**Learning:** `axum::Json` extractor does not automatically trigger `validator::Validate`. It requires manual invocation or a custom extractor.
**Prevention:** Introduced a `ValidatedJson<T>` extractor that automatically runs validation on the deserialized struct and rejects the request if validation fails. Used this extractor in critical auth endpoints.
