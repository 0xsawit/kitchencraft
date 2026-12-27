import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { Label, TextInput } from "flowbite-react";
import { toast } from "react-hot-toast";
import Logo from "/kitchen-craft-logo.svg";
import RoundedButton from "../../components/common/RoundedButton";
import { useUser } from "../../context/userContext";
import { loginAdmin } from "../../services/adminApi";
import { getErrorMessage } from "../../services/api";

interface LocationState {
  from?: string;
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLogged, user, refreshSession } = useUser();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const from = (location.state as LocationState | null)?.from;
  const redirectTarget =
    from && from.startsWith("/admin") && from !== "/admin/login"
      ? from
      : "/admin";

  useEffect(() => {
    if (isLogged && user?.role === "admin") {
      navigate(redirectTarget, { replace: true });
    }
  }, [isLogged, navigate, redirectTarget, user?.role]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      toast.error("Masukkan email dan password admin");
      return;
    }

    try {
      setLoading(true);
      await loginAdmin({ email, password });
      await refreshSession();
      toast.success("Login admin berhasil");
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Email atau password admin salah"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-bg flex min-h-svh flex-col items-center justify-center px-5 py-10">
      {loading && (
        <div className="bg-primary/50 fixed inset-0 z-50 flex items-center justify-center">
          <div className="bg-bg flex h-40 w-40 flex-col items-center justify-center gap-2 rounded-sm font-medium">
            <Icon icon="svg-spinners:180-ring-with-bg" width={40} />
            <h1>Loading...</h1>
          </div>
        </div>
      )}

      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <img src={Logo} alt="Kitchen Craft" className="h-9" />
          <span className="bg-footer text-accent-2 rounded-full px-3 py-1 text-xs font-semibold">
            Panel Administrator
          </span>
          <h1 className="text-primary text-2xl font-bold">Masuk Admin</h1>
          <p className="text-sm text-gray-500">
            Gunakan akun administrator Kitchen Craft untuk mengelola pengguna
            dan resep.
          </p>
        </div>

        {isLogged && user?.role === "user" && (
          <div className="mb-5 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <Icon
              icon="mdi:information-outline"
              width={18}
              className="mt-0.5 shrink-0"
            />
            <p>
              Anda sedang masuk sebagai pengguna{" "}
              <span className="font-semibold">@{user.username}</span>. Masuk
              sebagai admin akan menggantikan sesi pengguna saat ini.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="mb-2 block">
              <Label htmlFor="admin-email">Email</Label>
            </div>
            <TextInput
              id="admin-email"
              type="email"
              autoComplete="email"
              placeholder="admin@kitchencraft.com"
              value={formData.email}
              onChange={(event) =>
                setFormData({ ...formData, email: event.target.value })
              }
              required
            />
          </div>

          <div>
            <div className="mb-2 block">
              <Label htmlFor="admin-password">Password</Label>
            </div>
            <TextInput
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan password admin"
              value={formData.password}
              onChange={(event) =>
                setFormData({ ...formData, password: event.target.value })
              }
              required
            />
          </div>

          <RoundedButton
            type="submit"
            name="Masuk"
            disabled={loading}
            className="w-full py-2.5 text-sm"
          />
        </form>

        <div className="mt-6 border-t border-gray-200 pt-4 text-center">
          <Link
            to="/"
            className="text-primary hover:text-accent-1 inline-flex items-center gap-1 text-sm font-medium transition-colors"
          >
            <Icon icon="akar-icons:arrow-left" width={14} />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
