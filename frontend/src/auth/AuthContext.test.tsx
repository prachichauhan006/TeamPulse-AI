import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

function Probe() {
  const { fetchWithAuth } = useAuth();

  const loadConcurrentRequests = async () => {
    await Promise.all([
      fetchWithAuth("/tasks/a"),
      fetchWithAuth("/tasks/b"),
    ]);
  };

  return <button onClick={() => void loadConcurrentRequests()}>Load</button>;
}

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.setItem("teampulse.access_token", "expired-access");
    localStorage.setItem("teampulse.refresh_token", "valid-refresh");
  });

  it("shares one refresh across concurrent 401 responses", async () => {
    let refreshCalls = 0;
    let meCalls = 0;

    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/auth/me")) {
        meCalls += 1;
        return new Response(JSON.stringify({ id: "u1", email: "u1@example.com", name: "User", role: "owner" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/auth/refresh")) {
        refreshCalls += 1;
        return new Response(JSON.stringify({
          access_token: "fresh-access",
          refresh_token: "fresh-refresh",
          token_type: "bearer",
          expires_in: 900,
        }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      if (url.includes("/tasks/")) {
        const authorization = new Headers(init?.headers).get("Authorization");
        if (authorization === "Bearer expired-access") {
          return new Response(JSON.stringify({ detail: "expired" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      throw new Error(`Unexpected request: ${url}`);
    }));

    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(meCalls).toBe(1));

    await userEvent.setup().click(screen.getByRole("button", { name: "Load" }));

    await waitFor(() => expect(refreshCalls).toBe(1));
  });
});
