import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { UserContext } from "../../context/userContext";
import type { SessionUser } from "../../types/api";
import AdminRoute from "./AdminRoute";

function renderAdminRoute(isLogged: boolean | null, user: SessionUser | null) {
  return render(
    <UserContext.Provider
      value={{
        isLogged,
        user,
        setIsLogged: vi.fn(),
        setUser: vi.fn(),
        refreshSession: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/admin/login" element={<div>Halaman Login Admin</div>} />
          <Route path="/admin" element={<AdminRoute />}>
            <Route index element={<div>Dashboard Admin</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </UserContext.Provider>,
  );
}

describe("AdminRoute", () => {
  it("shows loading indicator while session state is pending", () => {
    renderAdminRoute(null, null);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Memeriksa sesi admin...",
    );
  });

  it("redirects non-admin users to /admin/login", () => {
    renderAdminRoute(true, {
      id: "1",
      username: "chef",
      role: "user",
    });
    expect(screen.getByText("Halaman Login Admin")).toBeInTheDocument();
  });

  it("renders nested admin route when authenticated as admin", () => {
    renderAdminRoute(true, {
      id: "admin-1",
      username: "admin",
      role: "admin",
    });
    expect(screen.getByText("Dashboard Admin")).toBeInTheDocument();
  });
});
