## 2024-05-22 - Privilege Escalation in Registration
**Vulnerability:** The public registration endpoint accepted a `role` field in the request body, allowing any user to register as an Admin.
**Learning:** The `CreateUserRequest` struct included the `role` field, which was then directly passed to the user creation logic. This is a Mass Assignment vulnerability.
**Prevention:** Use strict DTOs (Data Transfer Objects) for API requests that only include fields the user is allowed to set. Hardcode or derive sensitive values like roles on the server side, rather than trusting user input.

## 2024-05-22 - [Unused Security Control]
**Vulnerability:** The RateLimiter struct and logic existed in the codebase but were not applied to any routes, leaving authentication endpoints vulnerable to brute force attacks.
**Learning:** Existence of security code (middleware, helpers) does not imply it is active. Always verify the wiring in the main application entry point.
**Prevention:** Use integration tests that specifically test for the presence of security controls (e.g., verifying 429 Too Many Requests responses).

## 2024-05-24 - User Enumeration via Timing Attack
**Vulnerability:** The login endpoint returned immediately if an email wasn't found, skipping the expensive password hashing verification. This allowed attackers to distinguish between valid and invalid emails based on response time.
**Learning:** Checking for user existence before verifying passwords creates a timing side-channel. Even if the error message is the same, the time difference leaks information.
**Prevention:** Always perform the same amount of work (including expensive hashing) regardless of whether the user exists. Use a dummy hash for verification when the user is not found.
