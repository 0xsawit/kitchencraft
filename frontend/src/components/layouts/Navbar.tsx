import { Icon } from "@iconify/react";
import Hamburger from "hamburger-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router";
import Logo from "/kitchen-craft-logo.svg";
import BlankProfile from "../../assets/blank_profile.webp";
import { useUser } from "../../context/userContext";
import { scrollToSection, useScrollSpy } from "../../hooks/useScrollSpy";
import { api } from "../../services/api";
import type { UserProfile, UserResponse } from "../../types/api";
import InputWbtn from "../common/InputWbtn";
import RoundedButton from "../common/RoundedButton";
import AuthModal, { type AuthModalMode } from "../features/auth/AuthModal";
import {
  ModalProfileProvider,
  useModalProfile,
} from "../features/ModalProfile";

const NAV_SECTIONS = [
  { id: "banner", label: "Beranda", offset: -150 },
  { id: "popular", label: "Terpopuler", offset: -110 },
  { id: "category", label: "Kategori", offset: -110 },
  { id: "ingredients", label: "Bahan Makanan", offset: -120 },
] as const;

const NAV_SECTION_IDS = NAV_SECTIONS.map((section) => section.id);

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLogged } = useUser();
  const [toggleHamburger, setToggleHamburger] = useState(false);
  const [searchFocus, setSearchFocus] = useState(false);
  const [authModal, setAuthModal] = useState<AuthModalMode>(null);

  const showNav = location.pathname === "/";
  const activeSection = useScrollSpy(NAV_SECTION_IDS, showNav);

  const handleSearch = (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) {
      toast.error("Masukkan kata kunci pencarian");
      return;
    }
    const urlSearchParams = new URLSearchParams(location.search);
    urlSearchParams.set("recipe", trimmed);
    urlSearchParams.set("page", "1");
    navigate(`/search?${urlSearchParams.toString()}`);
    setSearchFocus(false);
  };

  return (
    <header className="bg-bg fixed top-0 z-50 flex h-24 w-full items-center shadow-sm lg:justify-center lg:px-0">
      <MenuBar
        toggled={toggleHamburger}
        toggle={setToggleHamburger}
        activeSection={activeSection}
      />
      <div className="flex w-full min-w-[360px] items-center px-5 lg:mx-auto lg:max-w-[1080px] lg:justify-center lg:px-0">
        {/* Hamburger */}
        <div className="z-20 mr-2 -translate-x-2 lg:hidden">
          <Hamburger
            toggled={toggleHamburger}
            toggle={setToggleHamburger}
            size={30}
            color="#1A1F2B"
            direction="left"
            distance="sm"
            duration={0}
            rounded
          />
        </div>

        {/* Logo */}
        <img
          src={Logo}
          alt="Logo"
          onClick={() => navigate("/")}
          className={`mx-auto w-[88px] cursor-pointer sm:w-[118px] lg:mx-0 ${searchFocus ? "hidden" : ""}`}
        />

        {/* Navigasi */}
        {showNav ? (
          <nav
            className={`text-primary mx-14 hidden gap-8 font-semibold ${searchFocus ? "lg:hidden" : "lg:flex"}`}
          >
            {NAV_SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id, section.offset)}
                className={`cursor-pointer whitespace-nowrap ${activeSection === section.id ? "text-accent-2" : ""}`}
              >
                {section.label}
              </button>
            ))}
          </nav>
        ) : (
          <div
            className={`mx-14 hidden items-end lg:flex ${searchFocus ? "hidden" : ""}`}
          >
            <button
              type="button"
              aria-label="Beranda"
              onClick={() => navigate("/")}
              className={`text-primary active:bg-primary active:text-bg hidden rounded-lg border-[1.5px] border-gray-300 p-2 font-bold transition-all hover:bg-gray-100 lg:block ${searchFocus ? "lg:hidden" : ""}`}
            >
              <Icon icon="heroicons:home-16-solid" width={22} />
            </button>
          </div>
        )}

        {/* Search Input */}
        <InputWbtn
          placeholder="Cari resep.."
          iconify="ri:search-line"
          className={`mr-3 ml-6 hidden w-56 transition-[width] duration-300 sm:ml-auto lg:flex ${searchFocus ? "w-full" : ""}`}
          onClick={handleSearch}
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setSearchFocus(false)}
        />

        <button
          type="button"
          aria-label="Cari resep"
          onClick={() => setSearchFocus(true)}
          className="pr-5 lg:hidden"
        >
          <Icon
            icon="iconamoon:search-bold"
            width={24}
            className="text-primary"
          />
        </button>

        {searchFocus && (
          <div className="bg-bg visible absolute left-0 z-40 flex h-full w-full items-center gap-3 px-6 opacity-100 transition-opacity duration-300 sm:px-8 lg:hidden">
            <button
              type="button"
              className="bg-primary/30 text-bg active:bg-primary/15 rounded-full px-3 py-1 font-medium"
              onClick={() => setSearchFocus(false)}
            >
              Batal
            </button>
            <InputWbtn
              placeholder="Cari resep.."
              iconify="ri:search-line"
              className="w-full"
              onClick={handleSearch}
            />
          </div>
        )}

        {/* Profile & Auth Controls */}
        {isLogged ? (
          <ModalProfileProvider>
            <ProfileTrigger />
          </ModalProfileProvider>
        ) : (
          <>
            <div className="ml-3 hidden gap-2 sm:ml-6 lg:flex">
              <RoundedButton
                name="Masuk"
                btnStroke
                onClick={() => setAuthModal("login")}
              />
              <RoundedButton
                className="h-10"
                name="Daftar"
                onClick={() => setAuthModal("register")}
              />
            </div>

            <div className="group lg:hidden">
              <button
                type="button"
                aria-label="Menu akun"
                className="text-primary"
              >
                <Icon icon="iconamoon:profile-fill" className="text-[34px]" />
              </button>
              <div className="bg-bg absolute right-4 hidden flex-col gap-4 rounded-sm border p-5 shadow-md group-focus-within:flex">
                <RoundedButton
                  className="h-10"
                  name="Masuk"
                  btnStroke
                  onClick={() => setAuthModal("login")}
                />
                <RoundedButton
                  className="h-10"
                  name="Daftar"
                  onClick={() => setAuthModal("register")}
                />
              </div>
            </div>

            <AuthModal mode={authModal} onModeChange={setAuthModal} />
          </>
        )}
      </div>
    </header>
  );
}

function ProfileTrigger() {
  const { toggle, setToggle } = useModalProfile();
  const { user } = useUser();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!user || user.role === "admin") return;

    let cancelled = false;
    const getUser = async () => {
      try {
        const response = await api.get<UserResponse>(`/users/${user.username}`);
        if (!cancelled) setProfile(response.user);
      } catch (error) {
        console.error(error);
      }
    };
    void getUser();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const activeProfile = user && user.role !== "admin" ? profile : null;

  return (
    <div className="flex w-fit min-w-fit cursor-pointer items-center gap-1 lg:ml-3">
      {isAdmin ? (
        <button
          type="button"
          aria-label="Menu Admin"
          onClick={() => setToggle(!toggle)}
          className="bg-primary text-bg flex aspect-square w-10 items-center justify-center rounded-full shadow-xs sm:w-11"
        >
          <Icon icon="mdi:shield-account" width={22} />
        </button>
      ) : (
        <img
          src={activeProfile?.image || BlankProfile}
          alt="Profile"
          className="aspect-square w-10 rounded-full bg-slate-300 object-cover sm:w-11"
          onClick={() => setToggle(!toggle)}
        />
      )}

      <div
        className="text-primary hover:text-accent-1 hidden text-lg sm:flex"
        onClick={() => setToggle(!toggle)}
      >
        {toggle ? (
          <Icon icon="mingcute:up-fill" />
        ) : (
          <Icon icon="mingcute:down-fill" />
        )}
      </div>
    </div>
  );
}

function MenuBar({
  toggled,
  toggle,
  activeSection,
}: {
  toggled: boolean;
  toggle: Dispatch<SetStateAction<boolean>>;
  activeSection: string;
}) {
  const navigate = useNavigate();
  const showNav = useLocation().pathname === "/";

  return (
    <aside
      className={`bg-bg fixed top-0 left-0 h-svh w-0 border shadow-sm transition-all duration-200 ${toggled ? "z-50 w-[70%]" : "invisible"}`}
    >
      <div
        className={`mr-5 ml-7 flex h-24 items-center justify-between lg:hidden ${!toggled ? "hidden" : ""}`}
      >
        <img src={Logo} alt="Logo" className="w-[88px]" />
        <Hamburger
          toggled={toggled}
          toggle={toggle}
          size={30}
          color="#1A1F2B"
          direction="right"
          distance="sm"
          duration={0.9}
          rounded
        />
      </div>
      <hr />
      {showNav ? (
        <nav
          className={`mx-7 mt-4 flex flex-col items-start gap-6 ${!toggled ? "hidden" : ""}`}
        >
          {NAV_SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`cursor-pointer ${activeSection === section.id ? "text-accent-2" : ""}`}
              onClick={() => {
                toggle(false);
                scrollToSection(section.id, section.offset);
              }}
            >
              {section.label}
            </button>
          ))}
        </nav>
      ) : (
        <nav
          className={`mx-7 mt-4 flex flex-col items-start gap-6 ${!toggled ? "hidden" : ""}`}
        >
          <button
            type="button"
            className="cursor-pointer"
            onClick={() => {
              toggle(false);
              navigate("/");
            }}
          >
            Beranda
          </button>
        </nav>
      )}
      <div
        className={`bg-primary/5 absolute top-0 -right-full h-svh w-full backdrop-blur-[2px] ${!toggled ? "hidden" : ""}`}
        onClick={() => toggle(false)}
      />
    </aside>
  );
}
