## 2024-05-22 - Privilege Escalation in Registration
**Vulnerability:** The public registration endpoint accepted a `role` field in the request body, allowing any user to register as an Admin.
**Learning:** The `CreateUserRequest` struct included the `role` field, which was then directly passed to the user creation logic. This is a Mass Assignment vulnerability.
**Prevention:** Use strict DTOs (Data Transfer Objects) for API requests that only include fields the user is allowed to set. Hardcode or derive sensitive values like roles on the server side, rather than trusting user input.

## 2024-05-22 - [Unused Security Control]
**Vulnerability:** The RateLimiter struct and logic existed in the codebase but were not applied to any routes, leaving authentication endpoints vulnerable to brute force attacks.
**Learning:** Existence of security code (middleware, helpers) does not imply it is active. Always verify the wiring in the main application entry point.
**Prevention:** Use integration tests that specifically test for the presence of security controls (e.g., verifying 429 Too Many Requests responses).

## 2024-05-23 - Unenforced Input Validation
**Vulnerability:** `CreateUserRequest` and `LoginRequest` defined validation rules using `validator` crate, but the API handlers used the standard `Json` extractor which does not trigger validation, allowing invalid data to be processed.
**Learning:** Defining validation rules on structs is insufficient; they must be explicitly invoked. Standard extractors do not assume validation.
**Prevention:** Use a custom `ValidatedJson` extractor that wraps the standard JSON extraction and automatically runs `.validate()`, rejecting invalid requests before they reach the handler logic.
