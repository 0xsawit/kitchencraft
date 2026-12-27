import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AdditionalInfoContext } from "../../context/additionalInfoContext";
import { UserContext } from "../../context/userContext";
import Navbar from "./Navbar";

vi.mock("@iconify/react", () => ({
  Icon: ({ icon }: { icon: string }) => <span data-icon={icon} />,
}));

function renderNavbar() {
  return render(
    <UserContext.Provider
      value={{
        user: null,
        setUser: vi.fn(),
        isLogged: false,
        setIsLogged: vi.fn(),
        refreshSession: vi.fn(),
      }}
    >
      <AdditionalInfoContext.Provider
        value={{
          additionalInfo: {
            bahan: ["Bawang Merah"],
            kategori: [{ title: "Makanan Ringan", image: "" }],
          },
          loading: false,
        }}
      >
        <MemoryRouter initialEntries={["/"]}>
          <Navbar />
        </MemoryRouter>
      </AdditionalInfoContext.Provider>
    </UserContext.Provider>,
  );
}

describe("Navbar auth modal", () => {
  it("renders a single login modal without duplicate email inputs and switches to register", () => {
    renderNavbar();

    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Masuk" })[0]);

    expect(screen.getAllByLabelText("Email")).toHaveLength(1);
    expect(screen.getByText("Masuk ke akun anda.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buat akun" }));

    expect(screen.getAllByLabelText("Email")).toHaveLength(1);
    expect(screen.getByText("Buat Akun Baru.")).toBeInTheDocument();
  });
});
