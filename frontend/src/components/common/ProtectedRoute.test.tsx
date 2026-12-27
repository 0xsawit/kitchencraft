import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { UserContext } from "../../context/userContext";
import type { SessionUser } from "../../types/api";
import ProtectedRoute from "./ProtectedRoute";

function renderProtectedRoute(
  isLogged: boolean | null,
  user: SessionUser | null,
) {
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
      <MemoryRouter initialEntries={["/profile/edit"]}>
        <Routes>
          <Route path="/" element={<div>Halaman Beranda</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/profile/edit" element={<div>Edit Profil</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </UserContext.Provider>,
  );
}

describe("ProtectedRoute", () => {
  it("shows loading indicator while session state is pending", () => {
    renderProtectedRoute(null, null);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Memeriksa sesi pengguna...",
    );
  });

  it("redirects unauthenticated users to home", () => {
    renderProtectedRoute(false, null);
    expect(screen.getByText("Halaman Beranda")).toBeInTheDocument();
  });

  it("renders nested route when user is authenticated", () => {
    renderProtectedRoute(true, {
      id: "1",
      username: "chef",
      role: "user",
    });
    expect(screen.getByText("Edit Profil")).toBeInTheDocument();
  });
});
