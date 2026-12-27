import { Checkbox, Label, TextInput } from "flowbite-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "react-hot-toast";
import { useAdditionalInfo } from "../../../context/additionalInfoContext";
import { api, getErrorMessage } from "../../../services/api";
import LoadingOverlay from "../../common/LoadingOverlay";
import RoundedButton from "../../common/RoundedButton";

interface RegisterFormState {
  fullName: string;
  username: string;
  email: string;
  password: string;
  preferences: string[];
}

interface RegisterFormProps {
  onSwitchToLogin?: () => void;
}

export default function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const { additionalInfo } = useAdditionalInfo();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<RegisterFormState>({
    fullName: "",
    username: "",
    email: "",
    password: "",
    preferences: [],
  });

  const handlePreferenceChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    setFormData((current) => ({
      ...current,
      preferences: checked
        ? [...current.preferences, name]
        : current.preferences.filter((category) => category !== name),
    }));
  };

  const registerUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const { fullName, username, email, password, preferences } = formData;
    if (!fullName || !username || !email || !password) {
      toast.error("Semua kolom harus diisi");
      return;
    }
    if (preferences.length === 0) {
      toast.error("Pilih minimal satu kategori");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post<{ message: string }>("/users/register", {
        fullName,
        username: username.toLocaleLowerCase(),
        email: email.toLocaleLowerCase(),
        password,
        preferences,
      });
      toast.success(response.message || "Pendaftaran berhasil");
      setFormData({
        fullName: "",
        username: "",
        email: "",
        password: "",
        preferences: [],
      });
      onSwitchToLogin?.();
    } catch (error) {
      toast.error(getErrorMessage(error, "Pendaftaran gagal"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <LoadingOverlay />}
      <form onSubmit={registerUser} className="flex flex-col gap-2">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="register-fullname">Nama Lengkap</Label>
          </div>
          <TextInput
            id="register-fullname"
            type="text"
            name="fullName"
            placeholder="Masukan nama lengkap"
            value={formData.fullName}
            required
            onChange={(e) =>
              setFormData({ ...formData, fullName: e.target.value })
            }
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="register-username">Username</Label>
          </div>
          <TextInput
            id="register-username"
            name="username"
            type="text"
            placeholder="Username kamu"
            minLength={3}
            maxLength={30}
            pattern="[a-zA-Z0-9_]+"
            value={formData.username}
            required
            onChange={(e) =>
              setFormData({ ...formData, username: e.target.value })
            }
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="register-email">Email</Label>
          </div>
          <TextInput
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Masukan email"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="register-password">Password</Label>
          </div>
          <TextInput
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Masukan password"
            minLength={8}
            maxLength={72}
            required
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />
        </div>

        <div className="my-2">
          <p className="text-primary text-sm font-medium">
            Pilih preferensi kategori anda
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {additionalInfo?.kategori.map((kat, index) => (
              <div
                key={kat._id ?? kat.title}
                className="flex items-center gap-2"
              >
                <Checkbox
                  id={`register-kat-${index}`}
                  name={kat.title}
                  checked={formData.preferences.includes(kat.title)}
                  onChange={handlePreferenceChange}
                />
                <Label htmlFor={`register-kat-${index}`}>{kat.title}</Label>
              </div>
            ))}
          </div>
        </div>

        <RoundedButton
          name="Daftar"
          type="submit"
          disabled={loading}
          className="mx-auto mt-2 mb-4 w-48 rounded-lg py-2 text-sm text-white"
        />

        <div className="justify-center text-center">
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="mt-3 text-black"
          >
            Sudah Punya Akun? <span className="font-semibold">Masuk</span>
          </button>
        </div>
      </form>
    </>
  );
}
