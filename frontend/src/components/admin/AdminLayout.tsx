import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import Hamburger from "hamburger-react";
import { toast } from "react-hot-toast";
import Logo from "/kitchen-craft-logo.svg";
import LogoIcon from "/kitchen-craft-ic.svg";
import { useUser } from "../../context/userContext";
import { logoutAdmin } from "../../services/adminApi";
import { getErrorMessage } from "../../services/api";

interface AdminNavItem {
  label: string;
  to: string;
  icon: string;
  end?: boolean;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Pengguna",
    to: "/admin",
    icon: "heroicons:users-20-solid",
    end: true,
  },
  {
    label: "Resep",
    to: "/admin/recipes",
    icon: "mdi:silverware-fork-knife",
  },
  {
    label: "Laporan",
    to: "/admin/reports",
    icon: "material-symbols:report-outline-rounded",
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, setIsLogged, setUser } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logoutAdmin();
      setIsLogged(false);
      setUser(null);
      toast.success("Berhasil keluar dari panel admin");
      navigate("/admin/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Gagal keluar"));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="bg-bg flex min-h-svh flex-col lg:h-svh lg:flex-row lg:overflow-hidden">
      {/* Mobile top bar */}
      <header className="bg-bg sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 px-4 shadow-xs lg:hidden">
        <div className="flex items-center gap-2">
          <Hamburger
            toggled={mobileMenuOpen}
            toggle={setMobileMenuOpen}
            size={22}
            color="#1A1F2B"
            rounded
          />
          <img
            src={Logo}
            alt="Kitchen Craft"
            className="h-7 cursor-pointer"
            onClick={() => navigate("/admin")}
          />
          <span className="bg-footer text-accent-2 rounded-full px-2.5 py-0.5 text-xs font-semibold">
            Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="text-primary flex items-center gap-1 rounded-full border border-gray-300 px-3 py-1 text-xs font-medium hover:bg-gray-100"
        >
          <Icon icon="heroicons:home-16-solid" width={15} />
          Beranda
        </button>
      </header>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="bg-primary text-bg flex h-full w-64 flex-col justify-between p-4 shadow-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div className="bg-bg rounded-md px-3 py-2">
                  <img src={Logo} alt="Kitchen Craft" className="h-6" />
                </div>
                <button
                  type="button"
                  aria-label="Tutup menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-bg/70 hover:text-bg rounded-md p-1"
                >
                  <Icon icon="mdi:close" width={22} />
                </button>
              </div>
              <SidebarLinks
                expanded
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </div>

            <SidebarFooter
              expanded
              username={user?.username}
              loggingOut={loggingOut}
              onGoHome={() => {
                setMobileMenuOpen(false);
                navigate("/");
              }}
              onLogout={() => void handleLogout()}
            />
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        className={`bg-primary text-bg relative hidden h-full shrink-0 flex-col justify-between transition-[width] duration-300 lg:flex ${sidebarOpen ? "w-64" : "w-20"}`}
      >
        <button
          type="button"
          aria-label={sidebarOpen ? "Ciutkan sidebar" : "Lebarkan sidebar"}
          onClick={() => setSidebarOpen((current) => !current)}
          className="bg-bg text-primary border-primary/20 absolute top-14 -right-3.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition-transform hover:bg-gray-100"
        >
          <Icon
            icon="mdi:chevron-left"
            width={18}
            className={`transition-transform duration-300 ${sidebarOpen ? "rotate-0" : "rotate-180"}`}
          />
        </button>

        <div className="p-4">
          <div
            onClick={() => navigate("/admin")}
            className={`bg-bg mb-6 flex cursor-pointer items-center justify-center rounded-md transition-all ${sidebarOpen ? "px-3 py-2.5" : "p-2"}`}
          >
            {sidebarOpen ? (
              <div className="flex items-center gap-2">
                <img src={Logo} alt="Kitchen Craft" className="h-7" />
                <span className="bg-footer text-accent-2 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                  Admin
                </span>
              </div>
            ) : (
              <img src={LogoIcon} alt="Kitchen Craft" className="h-7 w-7" />
            )}
          </div>

          <SidebarLinks expanded={sidebarOpen} />
        </div>

        <div className="border-t border-white/10 p-4">
          <SidebarFooter
            expanded={sidebarOpen}
            username={user?.username}
            loggingOut={loggingOut}
            onGoHome={() => navigate("/")}
            onLogout={() => void handleLogout()}
          />
        </div>
      </aside>

      {/* Main content */}
      <main className="bg-bg flex-1 overflow-y-auto px-5 py-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-[1080px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function SidebarLinks({
  expanded,
  onNavigate,
}: {
  expanded: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Navigasi admin" className="flex flex-col gap-1.5">
      {ADMIN_NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          title={!expanded ? item.label : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-accent-2 text-bg shadow-xs"
                : "text-bg/80 hover:text-bg hover:bg-white/10"
            } ${expanded ? "" : "justify-center"}`
          }
        >
          <Icon icon={item.icon} width={20} className="shrink-0" />
          {expanded && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );
}

function SidebarFooter({
  expanded,
  username,
  loggingOut,
  onGoHome,
  onLogout,
}: {
  expanded: boolean;
  username?: string;
  loggingOut: boolean;
  onGoHome: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {expanded && username && (
        <div className="mb-1 flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2">
          <Icon
            icon="mdi:shield-account"
            width={20}
            className="text-accent-2 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-bg truncate text-xs font-semibold">
              @{username}
            </p>
            <p className="text-bg/60 text-[11px]">Administrator</p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onGoHome}
        title={!expanded ? "Ke Beranda" : undefined}
        className={`text-bg/80 hover:text-bg flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10 ${expanded ? "" : "justify-center"}`}
      >
        <Icon icon="heroicons:home-16-solid" width={20} className="shrink-0" />
        {expanded && <span>Ke Beranda</span>}
      </button>

      <button
        type="button"
        disabled={loggingOut}
        onClick={onLogout}
        title={!expanded ? "Keluar" : undefined}
        className={`text-accent-1 hover:bg-accent-1/15 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${expanded ? "" : "justify-center"}`}
      >
        <Icon
          icon={
            loggingOut
              ? "svg-spinners:180-ring-with-bg"
              : "material-symbols:logout-rounded"
          }
          width={20}
          className="shrink-0"
        />
        {expanded && <span>{loggingOut ? "Keluar..." : "Keluar"}</span>}
      </button>
    </div>
  );
}
