# Architecture Decisions

## 2026-12-02: AuthContext single-flight token refresh

- **What:** Added a shared in-flight refresh promise in `AuthContext` so concurrent 401 responses reuse one token refresh.
- **Why:** Prevent duplicate refresh calls and refresh-token reuse when several authorized requests fail together.
- **Alternatives:** Queue retries through a module-level singleton or perform no refresh deduplication.
- **Tradeoffs:** The promise is provider-scoped and is cleared after success or failure; each provider instance owns its refresh lifecycle.
