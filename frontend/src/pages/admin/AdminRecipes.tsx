import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { toast } from "react-hot-toast";
import ConfirmDeleteModal from "../../components/admin/ConfirmDeleteModal";
import InputWbtn from "../../components/common/InputWbtn";
import RoundedButton from "../../components/common/RoundedButton";
import { deleteAdminRecipe, getAdminRecipes } from "../../services/adminApi";
import { getErrorMessage } from "../../services/api";
import type { AdminRecipe } from "../../types/api";
import { formatRecipeTime } from "../../utils/adminFormat";

export default function AdminRecipes() {
  const [recipes, setRecipes] = useState<AdminRecipe[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetRecipe, setTargetRecipe] = useState<AdminRecipe | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRecipes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminRecipes();
      setRecipes(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = getErrorMessage(err, "Gagal memuat data resep");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRecipes();
  }, [fetchRecipes]);

  const filteredRecipes = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return recipes;
    return recipes.filter(
      (recipe) =>
        recipe.title.toLowerCase().includes(query) ||
        recipe.description.toLowerCase().includes(query) ||
        recipe.categories.some((category) =>
          category.toLowerCase().includes(query),
        ),
    );
  }, [recipes, searchTerm]);

  const handleDeleteRecipe = async () => {
    if (!targetRecipe) return;
    try {
      setDeleting(true);
      await deleteAdminRecipe(targetRecipe._id);
      setRecipes((current) =>
        current.filter((item) => item._id !== targetRecipe._id),
      );
      toast.success(`Resep "${targetRecipe.title}" berhasil dihapus`);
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
            Kelola Resep
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Tinjau seluruh resep yang dipublikasikan oleh pengguna Kitchen
            Craft.
          </p>
        </div>

        <div className="bg-footer border-accent-2/20 flex w-fit items-center gap-3 rounded-lg border px-4 py-2.5">
          <div className="bg-accent-2/15 text-accent-2 flex h-9 w-9 items-center justify-center rounded-full">
            <Icon icon="mdi:silverware-fork-knife" width={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Resep</p>
            <p className="text-primary text-lg font-bold">{recipes.length}</p>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <InputWbtn
          type="search"
          placeholder="Cari judul, deskripsi, atau kategori..."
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
              <strong className="text-primary">{filteredRecipes.length}</strong>{" "}
              dari {recipes.length} resep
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

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
            <Icon icon="svg-spinners:180-ring-with-bg" width={36} />
            <p className="text-sm font-medium">Memuat data resep...</p>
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
              onClick={() => void fetchRecipes()}
              className="mt-1 text-sm"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Resep</th>
                  <th className="px-5 py-3.5">Waktu</th>
                  <th className="px-5 py-3.5">Kategori</th>
                  <th className="px-5 py-3.5">Suka</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRecipes.length > 0 ? (
                  filteredRecipes.map((recipe) => (
                    <tr
                      key={recipe._id}
                      className="transition-colors hover:bg-gray-50/80"
                    >
                      <td className="max-w-xs px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {recipe.image ? (
                            <img
                              src={recipe.image}
                              alt={recipe.title}
                              className="h-12 w-12 shrink-0 rounded-md border border-gray-200 bg-gray-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-100 text-gray-400">
                              <Icon icon="mdi:image-off-outline" width={20} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-primary truncate font-semibold">
                              {recipe.title}
                            </p>
                            <p className="line-clamp-2 text-xs text-gray-500">
                              {recipe.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <Icon
                            icon="mingcute:time-line"
                            width={16}
                            className="text-accent-2"
                          />
                          {formatRecipeTime(recipe.totalTime)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {recipe.categories.slice(0, 3).map((category) => (
                            <span
                              key={category}
                              className="bg-footer border-accent-2/25 text-primary rounded-full border px-2.5 py-0.5 text-xs font-medium"
                            >
                              {category}
                            </span>
                          ))}
                          {recipe.categories.length > 3 && (
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                              +{recipe.categories.length - 3}
                            </span>
                          )}
                          {recipe.categories.length === 0 && (
                            <span className="text-xs text-gray-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <Icon icon="icon-park-outline:like" width={15} />
                          {recipe.likeCount}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/recipes/${recipe._id}`}
                            className="border-primary text-primary hover:bg-primary hover:text-bg rounded-full border px-3.5 py-1 text-xs font-medium transition-colors"
                          >
                            Detail
                          </Link>
                          <button
                            type="button"
                            onClick={() => setTargetRecipe(recipe)}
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
                      colSpan={5}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      {searchTerm
                        ? "Tidak ada resep yang cocok dengan pencarian."
                        : "Belum ada data resep."}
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
        title="Hapus Resep?"
        description={
          targetRecipe
            ? `Resep "${targetRecipe.title}" beserta data nilai gizi, suka, simpan, dan laporannya akan dihapus permanen.`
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
