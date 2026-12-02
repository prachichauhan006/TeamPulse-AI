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
