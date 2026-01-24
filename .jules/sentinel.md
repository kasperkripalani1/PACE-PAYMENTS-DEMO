## 2024-05-22 - Privilege Escalation in Registration
**Vulnerability:** The public registration endpoint accepted a `role` field in the request body, allowing any user to register as an Admin.
**Learning:** The `CreateUserRequest` struct included the `role` field, which was then directly passed to the user creation logic. This is a Mass Assignment vulnerability.
**Prevention:** Use strict DTOs (Data Transfer Objects) for API requests that only include fields the user is allowed to set. Hardcode or derive sensitive values like roles on the server side, rather than trusting user input.

## 2024-05-22 - [Unused Security Control]
**Vulnerability:** The RateLimiter struct and logic existed in the codebase but were not applied to any routes, leaving authentication endpoints vulnerable to brute force attacks.
**Learning:** Existence of security code (middleware, helpers) does not imply it is active. Always verify the wiring in the main application entry point.
**Prevention:** Use integration tests that specifically test for the presence of security controls (e.g., verifying 429 Too Many Requests responses).

## 2024-05-23 - Timing Attack in User Login
**Vulnerability:** The login endpoint returned immediately if a user was not found, but performed an expensive Argon2 verification if the user existed. This allowed attackers to enumerate valid email addresses by measuring the response time.
**Learning:** Database queries like `fetch_optional` combined with expensive operations (hashing) create significant timing discrepancies.
**Prevention:** Always perform the expensive operation (verification) even if the user is not found, using a pre-computed dummy hash to ensure constant-time execution.
