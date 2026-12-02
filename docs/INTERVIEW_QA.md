# Interview Q&A

## AuthContext

**Q: Why use a single-flight refresh?**
A: It coalesces concurrent 401 recovery into one refresh call.

**Q: Where is the in-flight state stored?**
A: In a provider-scoped React ref.

**Q: What happens after refresh succeeds?**
A: New tokens are stored and all waiting requests retry with the fresh access token.

**Q: What happens after refresh fails?**
A: The session is cleared and marked expired.

**Q: Why clear the promise in `finally`?**
A: It allows later 401 responses to start a new refresh after the previous attempt completes.

## Projects

**Q: Why include the workspace ID in the health URL?**
A: It matches the tenant-scoped backend route and prevents cross-workspace resource access.

**Q: What backend route does the frontend use?**
A: `GET /workspaces/{wid}/projects/{pid}/health`.

**Q: How are project health queries keyed?**
A: By workspace and project IDs.

**Q: How is tenant isolation enforced?**
A: Both workspace and project IDs are sent, and the backend independently validates membership and ownership.

**Q: Why avoid a non-workspace health route?**
A: It would increase the risk of ambiguous or cross-tenant project lookup.
