import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { toast } from "react-hot-toast";
import ConfirmDeleteModal from "../../components/admin/ConfirmDeleteModal";
import InputWbtn from "../../components/common/InputWbtn";
import RoundedButton from "../../components/common/RoundedButton";
import { deleteAdminRecipe, getAdminReports } from "../../services/adminApi";
import { getErrorMessage } from "../../services/api";
import type { AdminReport } from "../../types/api";
import { formatAdminDate } from "../../utils/adminFormat";

type StatusFilter = "all" | AdminReport["status"];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "open", label: "Terbuka" },
  { value: "resolved", label: "Selesai" },
  { value: "dismissed", label: "Ditolak" },
];

const STATUS_STYLES: Record<
  AdminReport["status"],
  { label: string; className: string }
> = {
  open: {
    label: "Terbuka",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  resolved: {
    label: "Selesai",
    className: "bg-footer border-accent-2/30 text-accent-2",
  },
  dismissed: {
    label: "Ditolak",
    className: "border-gray-200 bg-gray-100 text-gray-600",
  },
};

function formatReason(reason: string): string {
  return reason
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
    .join(" ");
}

export default function AdminReports() {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetRecipe, setTargetRecipe] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminReports();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = getErrorMessage(err, "Gagal memuat laporan resep");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  const filteredReports = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return reports.filter((report) => {
      if (statusFilter !== "all" && report.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        (report.recipe?.title ?? "").toLowerCase().includes(query) ||
        (report.user?.username ?? "").toLowerCase().includes(query) ||
        (report.user?.fullName ?? "").toLowerCase().includes(query) ||
        report.reason.toLowerCase().includes(query) ||
        report.description.toLowerCase().includes(query)
      );
    });
  }, [reports, searchTerm, statusFilter]);

  const handleDeleteRecipe = async () => {
    if (!targetRecipe) return;
    try {
      setDeleting(true);
      await deleteAdminRecipe(targetRecipe.id);
      setReports((current) =>
        current.filter((report) => report.recipe?._id !== targetRecipe.id),
      );
      toast.success(
        `Resep "${targetRecipe.title}" dan laporan terkaitnya berhasil dihapus`,
      );
      setTargetRecipe(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus resep"));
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
            Laporan Resep
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Tinjau laporan dari pengguna terhadap resep yang bermasalah atau
            melanggar ketentuan.
          </p>
        </div>

        <div className="bg-footer border-accent-2/20 flex w-fit items-center gap-3 rounded-lg border px-4 py-2.5">
          <div className="bg-accent-1/10 text-accent-1 flex h-9 w-9 items-center justify-center rounded-full">
            <Icon icon="material-symbols:report-outline-rounded" width={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Laporan</p>
            <p className="text-primary text-lg font-bold">{reports.length}</p>
          </div>
        </div>
      </header>

      {/* Search & Status Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <InputWbtn
          type="search"
          placeholder="Cari judul resep, pelapor, atau alasan..."
          iconify="ri:search-line"
          value={searchTerm}
          onChange={setSearchTerm}
          onClick={setSearchTerm}
          className="w-full lg:max-w-md"
        />

        <div className="flex flex-wrap items-center gap-2">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setStatusFilter(option.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === option.value
                  ? "border-primary bg-primary text-bg"
                  : "border-gray-300 bg-white text-gray-600 hover:border-gray-400"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
            <Icon icon="svg-spinners:180-ring-with-bg" width={36} />
            <p className="text-sm font-medium">Memuat laporan resep...</p>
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
              onClick={() => void fetchReports()}
              className="mt-1 text-sm"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Resep</th>
                  <th className="px-5 py-3.5">Pelapor</th>
                  <th className="px-5 py-3.5">Alasan</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Tanggal</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => {
                    const statusBadge = STATUS_STYLES[report.status];
                    return (
                      <tr
                        key={report._id}
                        className="transition-colors hover:bg-gray-50/80"
                      >
                        <td className="max-w-xs px-5 py-3.5">
                          {report.recipe ? (
                            <div className="flex items-center gap-3">
                              {report.recipe.image ? (
                                <img
                                  src={report.recipe.image}
                                  alt={report.recipe.title}
                                  className="h-10 w-10 shrink-0 rounded-md border border-gray-200 bg-gray-100 object-cover"
                                />
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-100 text-gray-400">
                                  <Icon
                                    icon="mdi:image-off-outline"
                                    width={18}
                                  />
                                </div>
                              )}
                              <Link
                                to={`/admin/recipes/${report.recipe._id}`}
                                className="text-primary hover:text-accent-1 truncate font-semibold hover:underline"
                              >
                                {report.recipe.title}
                              </Link>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 italic">
                              Resep telah dihapus
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          {report.user ? (
                            <div>
                              <p className="text-primary font-medium">
                                {report.user.fullName}
                              </p>
                              <p className="text-xs text-gray-500">
                                @{report.user.username}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 italic">
                              Pengguna dihapus
                            </span>
                          )}
                        </td>
                        <td className="max-w-xs px-5 py-3.5">
                          <p className="text-primary font-medium">
                            {formatReason(report.reason)}
                          </p>
                          {report.description && (
                            <p className="line-clamp-2 text-xs text-gray-500">
                              {report.description}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-gray-500">
                          {formatAdminDate(report.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            {report.recipe && (
                              <>
                                <Link
                                  to={`/admin/recipes/${report.recipe._id}`}
                                  className="border-primary text-primary hover:bg-primary hover:text-bg rounded-full border px-3.5 py-1 text-xs font-medium whitespace-nowrap transition-colors"
                                >
                                  Tinjau
                                </Link>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setTargetRecipe({
                                      id: report.recipe!._id,
                                      title: report.recipe!.title,
                                    })
                                  }
                                  className="border-accent-1/30 text-accent-1 hover:bg-accent-1 hover:text-bg rounded-full border px-3.5 py-1 text-xs font-medium whitespace-nowrap transition-colors"
                                >
                                  Hapus Resep
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      {searchTerm || statusFilter !== "all"
                        ? "Tidak ada laporan yang cocok dengan filter."
                        : "Belum ada laporan resep."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        show={Boolean(targetRecipe)}
        title="Hapus Resep yang Dilaporkan?"
        description={
          targetRecipe
            ? `Resep "${targetRecipe.title}" beserta seluruh laporan terkaitnya akan dihapus permanen.`
            : ""
        }
        confirmLabel="Hapus Resep"
        loading={deleting}
        onClose={() => setTargetRecipe(null)}
        onConfirm={() => void handleDeleteRecipe()}
      />
    </section>
  );
}
