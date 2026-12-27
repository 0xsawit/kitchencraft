import { Label, TextInput } from "flowbite-react";
import { useState, type FormEvent } from "react";
import { toast } from "react-hot-toast";
import { useUser } from "../../../context/userContext";
import { api, getErrorMessage } from "../../../services/api";
import LoadingOverlay from "../../common/LoadingOverlay";
import RoundedButton from "../../common/RoundedButton";

interface LoginFormProps {
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
}

export default function LoginForm({
  onSuccess,
  onSwitchToRegister,
}: LoginFormProps) {
  const { refreshSession } = useUser();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const loginUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const { email, password } = formData;
    if (!email || !password) {
      toast.error("isikan data dengan benar");
      return;
    }

    try {
      setLoading(true);
      await api.post("/auth/login", formData);
      toast.success("Login berhasil");
      setFormData({ email: "", password: "" });
      await refreshSession();
      onSuccess?.();
    } catch (error) {
      toast.error(getErrorMessage(error, "Login gagal"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <LoadingOverlay />}
      <div className="space-y-6">
        <h3 className="text-xl font-medium text-gray-900 dark:text-white">
          Masuk ke akun anda.
        </h3>
        <form onSubmit={loginUser}>
          <div className="mb-5">
            <div className="mb-2 block">
              <Label htmlFor="login-email">Email</Label>
            </div>
            <TextInput
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="Masukan email kamu"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
          </div>

          <div className="mb-5">
            <div className="mb-2 block">
              <Label htmlFor="login-password">Password</Label>
            </div>
            <TextInput
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Masukan password kamu"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
          </div>

          <RoundedButton
            type="submit"
            name="Masuk"
            disabled={loading}
            className="mt-2 mb-4 w-48 rounded-lg py-2 text-sm text-white"
          />

          <div className="flex justify-between text-sm font-medium text-gray-500 dark:text-gray-300">
            Belum memiliki akun?&nbsp;
            <button
              type="button"
              className="text-cyan-700 hover:underline dark:text-cyan-500"
              onClick={onSwitchToRegister}
            >
              Buat akun
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
