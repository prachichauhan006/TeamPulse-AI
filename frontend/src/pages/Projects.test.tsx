import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Projects } from "./Projects";
import { ToastProvider } from "../components/Toast";

const fetchMock = vi.hoisted(() => vi.fn());

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({ fetchWithAuth: fetchMock }),
}));

vi.mock("../workspace/WorkspaceContext", () => ({
  usePermissions: () => ({ canManage: false }),
  useWorkspace: () => ({
    selectedWorkspace: { id: "w1", name: "Workspace One" },
  }),
}));

describe("Projects health API", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (path: string) => {
      if (path === "/workspaces/w1/projects?page_size=100") {
        return {
          items: [{ id: "p1", title: "Project One", description: "", status: "ACTIVE", created_at: "", updated_at: "" }],
          total: 1,
          page: 1,
          page_size: 100,
        };
      }
      if (path === "/workspaces/w1/tasks?page_size=100") return { items: [], total: 0, page: 1, page_size: 100 };
      if (path === "/workspaces/w1/projects/p1/health") {
        return { project_id: "p1", health: "ON_TRACK", total_tasks: 0, completed_tasks: 0, blocked_tasks: 0, overdue_tasks: 0, at_risk_tasks: 0 };
      }
      throw new Error(`Unexpected request: ${path}`);
    });
  });

  it("requests project health through the workspace-scoped route", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <MemoryRouter>
            <Projects />
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/workspaces/w1/projects/p1/health");
    });
  });
});
