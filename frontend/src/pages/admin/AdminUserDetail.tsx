import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import { toast } from "react-hot-toast";
import BlankProfile from "../../assets/blank_profile.webp";
import ConfirmDeleteModal from "../../components/admin/ConfirmDeleteModal";
import RoundedButton from "../../components/common/RoundedButton";
import { deleteAdminUser, getAdminUserById } from "../../services/adminApi";
import { getErrorMessage } from "../../services/api";
import type { AdminUser } from "../../types/api";
import { formatAdminDate } from "../../utils/adminFormat";

export default function AdminUserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) {
        navigate("/admin", { replace: true });
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const data = await getAdminUserById(id);
        setUser(data);
      } catch (err) {
        const message = getErrorMessage(err, "Pengguna tidak ditemukan");
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    void fetchUser();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!user) return;
    try {
      setDeleting(true);
      await deleteAdminUser(user._id);
      toast.success(`Pengguna @${user.username} berhasil dihapus`);
      navigate("/admin", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus pengguna"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Top header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
        <button
          type="button"
          onClick={() => navigate("/admin")}
          className="text-primary hover:text-accent-1 flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <Icon icon="akar-icons:arrow-left" width={16} />
          Kembali ke Daftar Pengguna
        </button>
        <h1 className="text-primary text-lg font-semibold">Detail Pengguna</h1>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white py-16 text-gray-500 shadow-xs">
          <Icon icon="svg-spinners:180-ring-with-bg" width={36} />
          <p className="text-sm font-medium">Memuat detail pengguna...</p>
        </div>
      ) : error || !user ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white px-6 py-16 text-center shadow-xs">
          <Icon
            icon="mdi:account-alert-outline"
            width={42}
            className="text-accent-1"
          />
          <p className="text-primary font-medium">
            {error || "Pengguna tidak ditemukan"}
          </p>
          <RoundedButton
            name="Kembali"
            onClick={() => navigate("/admin")}
            className="text-sm"
          />
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-gray-200 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <img
                src={user.image || BlankProfile}
                alt={user.fullName}
                className="h-20 w-20 rounded-full border border-gray-200 bg-gray-100 object-cover"
              />
              <div>
                <h2 className="text-primary text-2xl font-bold">
                  {user.fullName}
                </h2>
                <p className="text-sm font-medium text-gray-500">
                  @{user.username}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Bergabung {formatAdminDate(user.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={`/user/${user.username}`}
                className="border-primary text-primary hover:bg-primary hover:text-bg inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
              >
                <Icon icon="mdi:open-in-new" width={16} />
                Profil Publik
              </Link>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="bg-accent-1 text-bg hover:bg-accent-1/90 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all active:scale-95"
              >
                <Icon icon="mdi:trash-can-outline" width={16} />
                Hapus Pengguna
              </button>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-md border border-gray-200 bg-gray-50/70 p-4">
              <dt className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                Email
              </dt>
              <dd className="text-primary mt-1 text-sm font-medium break-all">
                {user.email}
              </dd>
            </div>

            <div className="rounded-md border border-gray-200 bg-gray-50/70 p-4">
              <dt className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                Website
              </dt>
              <dd className="mt-1 text-sm font-medium break-all">
                {user.website ? (
                  <a
                    href={user.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-1 hover:underline"
                  >
                    {user.website}
                  </a>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </dd>
            </div>

            <div className="rounded-md border border-gray-200 bg-gray-50/70 p-4 sm:col-span-2">
              <dt className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                Bio
              </dt>
              <dd className="text-primary mt-1 text-sm whitespace-pre-line">
                {user.bio || (
                  <span className="text-gray-400">Belum ada bio.</span>
                )}
              </dd>
            </div>

            <div className="rounded-md border border-gray-200 bg-gray-50/70 p-4 sm:col-span-2">
              <dt className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                Preferensi Kategori
              </dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {user.preferences && user.preferences.length > 0 ? (
                  user.preferences.map((pref) => (
                    <span
                      key={pref}
                      className="bg-footer border-accent-2/25 text-primary rounded-full border px-3 py-1 text-xs font-medium"
                    >
                      {pref}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400">
                    Belum ada preferensi.
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      )}

      <ConfirmDeleteModal
        show={confirmOpen}
        title="Hapus Pengguna?"
        description={
          user
            ? `Akun @${user.username} (${user.fullName}) beserta seluruh resep, suka, dan data terkait akan dihapus permanen.`
            : ""
        }
        confirmLabel="Hapus Pengguna"
        loading={deleting}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </section>
  );
}
