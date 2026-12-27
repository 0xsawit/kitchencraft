import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { toast } from "react-hot-toast";
import BlankProfile from "../../assets/blank_profile.webp";
import ConfirmDeleteModal from "../../components/admin/ConfirmDeleteModal";
import InputWbtn from "../../components/common/InputWbtn";
import RoundedButton from "../../components/common/RoundedButton";
import { deleteAdminUser, getAdminUsers } from "../../services/adminApi";
import { getErrorMessage } from "../../services/api";
import type { AdminUser } from "../../types/api";
import { formatAdminDate } from "../../utils/adminFormat";

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetUser, setTargetUser] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = getErrorMessage(err, "Gagal memuat data pengguna");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (item) =>
        item.username.toLowerCase().includes(query) ||
        item.fullName.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query),
    );
  }, [searchTerm, users]);

  const handleDeleteUser = async () => {
    if (!targetUser) return;
    try {
      setDeleting(true);
      await deleteAdminUser(targetUser._id);
      setUsers((current) =>
        current.filter((item) => item._id !== targetUser._id),
      );
      toast.success(`Pengguna @${targetUser.username} berhasil dihapus`);
      setTargetUser(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus pengguna"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-accent-2 text-xs font-semibold tracking-wider uppercase">
            Dashboard Admin
          </p>
          <h1 className="text-primary mt-1 text-2xl font-bold sm:text-3xl">
            Kelola Pengguna
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Pantau dan kelola akun pengguna yang terdaftar di Kitchen Craft.
          </p>
        </div>

        <div className="bg-footer border-accent-2/20 flex w-fit items-center gap-3 rounded-lg border px-4 py-2.5">
          <div className="bg-accent-2/15 text-accent-2 flex h-9 w-9 items-center justify-center rounded-full">
            <Icon icon="heroicons:users-20-solid" width={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Pengguna</p>
            <p className="text-primary text-lg font-bold">{users.length}</p>
          </div>
        </div>
      </header>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <InputWbtn
          type="search"
          placeholder="Cari username, nama, atau email..."
          iconify="ri:search-line"
          value={searchTerm}
          onChange={setSearchTerm}
          onClick={setSearchTerm}
          className="w-full sm:max-w-md"
        />

        {searchTerm && (
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span>
              Menampilkan{" "}
              <strong className="text-primary">{filteredUsers.length}</strong>{" "}
              dari {users.length} pengguna
            </span>
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="text-accent-1 font-medium hover:underline"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
            <Icon icon="svg-spinners:180-ring-with-bg" width={36} />
            <p className="text-sm font-medium">Memuat data pengguna...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <Icon
              icon="mdi:alert-circle-outline"
              width={40}
              className="text-accent-1"
            />
            <p className="text-primary font-medium">{error}</p>
            <RoundedButton
              name="Coba Lagi"
              onClick={() => void fetchUsers()}
              className="mt-1 text-sm"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Pengguna</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Bergabung</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((item) => (
                    <tr
                      key={item._id}
                      className="transition-colors hover:bg-gray-50/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image || BlankProfile}
                            alt={item.fullName}
                            className="h-10 w-10 shrink-0 rounded-full border border-gray-200 bg-gray-100 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="text-primary truncate font-semibold">
                              {item.fullName}
                            </p>
                            <p className="truncate text-xs text-gray-500">
                              @{item.username}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-700">
                        {item.email}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-gray-500">
                        {formatAdminDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/users/${item._id}`}
                            className="border-primary text-primary hover:bg-primary hover:text-bg rounded-full border px-3.5 py-1 text-xs font-medium transition-colors"
                          >
                            Detail
                          </Link>
                          <button
                            type="button"
                            onClick={() => setTargetUser(item)}
                            className="border-accent-1/30 text-accent-1 hover:bg-accent-1 hover:text-bg rounded-full border px-3.5 py-1 text-xs font-medium transition-colors"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      {searchTerm
                        ? "Tidak ada pengguna yang cocok dengan pencarian."
                        : "Belum ada data pengguna."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        show={Boolean(targetUser)}
        title="Hapus Pengguna?"
        description={
          targetUser
            ? `Akun @${targetUser.username} (${targetUser.fullName}) beserta seluruh resep dan datanya akan dihapus permanen.`
            : ""
        }
        confirmLabel="Hapus Pengguna"
        loading={deleting}
        onClose={() => setTargetUser(null)}
        onConfirm={() => void handleDeleteUser()}
      />
    </section>
  );
}
