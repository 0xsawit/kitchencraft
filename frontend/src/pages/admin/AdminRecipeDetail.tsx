import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import { toast } from "react-hot-toast";
import AdminDataCard from "../../components/admin/AdminDataCard";
import ConfirmDeleteModal from "../../components/admin/ConfirmDeleteModal";
import NutritionFacts from "../../components/features/NutritionFacts";
import { deleteAdminRecipe, getAdminRecipeById } from "../../services/adminApi";
import { getErrorMessage } from "../../services/api";
import type { AdminRecipe, Nutrition } from "../../types/api";
import {
  extractYouTubeId,
  formatDate,
  formatRecipeTime,
} from "../../utils/format";

export default function AdminRecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<AdminRecipe | null>(null);
  const [nutrition, setNutrition] = useState<Nutrition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchRecipe = async () => {
      if (!id) {
        navigate("/admin/recipes", { replace: true });
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const data = await getAdminRecipeById(id);
        setRecipe(data.recipe);
        setNutrition(data.nutrition);
      } catch (err) {
        const message = getErrorMessage(err, "Resep tidak ditemukan");
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    void fetchRecipe();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!recipe) return;
    try {
      setDeleting(true);
      await deleteAdminRecipe(recipe._id);
      toast.success(`Resep "${recipe.title}" berhasil dihapus`);
      navigate("/admin/recipes", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, "Gagal menghapus resep"));
    } finally {
      setDeleting(false);
    }
  };

  const youtubeId = recipe?.video ? extractYouTubeId(recipe.video) : null;

  return (
    <section className="space-y-6">
      {/* Top bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
        <button
          type="button"
          onClick={() => navigate("/admin/recipes")}
          className="text-primary hover:text-accent-1 flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <Icon icon="akar-icons:arrow-left" width={16} />
          Kembali ke Daftar Resep
        </button>

        {recipe && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/recipe/${recipe._id}`}
              className="border-primary text-primary hover:bg-primary hover:text-bg inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors"
            >
              <Icon icon="mdi:open-in-new" width={16} />
              Halaman Publik
            </Link>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="bg-accent-1 text-bg hover:bg-accent-1/90 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all active:scale-95"
            >
              <Icon icon="mdi:trash-can-outline" width={16} />
              Hapus Resep
            </button>
          </div>
        )}
      </header>

      <AdminDataCard
        loading={loading}
        loadingMessage="Memuat detail resep..."
        error={error || (!recipe ? "Resep tidak ditemukan" : null)}
        errorIcon="mdi:food-off-outline"
        actionLabel="Kembali"
        onAction={() => navigate("/admin/recipes")}
      >
        {recipe && (
          <article className="space-y-6 p-6 sm:p-8">
            {/* Banner */}
            {recipe.image && (
              <div className="relative overflow-hidden rounded-lg">
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  className="aspect-[16/8] w-full bg-gray-100 object-cover"
                />
                <div className="bg-accent-2 text-bg absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium shadow-xs sm:text-sm">
                  <Icon icon="mingcute:time-line" width={18} />
                  <span>{formatRecipeTime(recipe.totalTime)}</span>
                </div>
              </div>
            )}

            {/* Title & Metadata */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700">
                  <Icon icon="icon-park-outline:like" width={14} />
                  {recipe.likeCount} suka
                </span>
                {!recipe.image && (
                  <span className="bg-accent-2 text-bg inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium">
                    <Icon icon="mingcute:time-line" width={14} />
                    {formatRecipeTime(recipe.totalTime)}
                  </span>
                )}
                <span>Dibuat {formatDate(recipe.createdAt)}</span>
              </div>

              <h1 className="text-primary text-2xl font-bold sm:text-3xl">
                {recipe.title}
              </h1>
              <p className="text-sm leading-relaxed text-gray-700 sm:text-base">
                {recipe.description}
              </p>

              {recipe.categories.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {recipe.categories.map((category) => (
                    <span
                      key={category}
                      className="bg-footer border-accent-2/25 text-primary rounded-full border px-3 py-1 text-xs font-medium"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <hr className="border-gray-200" />

            {/* Ingredients */}
            <section className="space-y-3">
              <h2 className="text-primary text-lg font-semibold">
                Bahan-bahan
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {recipe.ingredients.map((ingredient, index) => (
                  <div
                    key={`${ingredient}-${index}`}
                    className="text-primary rounded-sm border border-gray-300 bg-gray-100 px-4 py-2.5 text-sm"
                  >
                    {ingredient}
                  </div>
                ))}
              </div>
            </section>

            {/* Nutrition */}
            {nutrition?.calories !== undefined && (
              <>
                <hr className="border-gray-200" />
                <NutritionFacts
                  nutrition={nutrition}
                  headingClassName="text-primary mb-3 text-lg font-semibold"
                />
              </>
            )}

            <hr className="border-gray-200" />

            {/* Steps & Video */}
            <section className="space-y-4">
              <h2 className="text-primary text-lg font-semibold">
                Langkah-langkah
              </h2>

              {youtubeId ? (
                <iframe
                  title={`Video resep ${recipe.title}`}
                  className="aspect-video w-full rounded-lg"
                  src={`https://www.youtube.com/embed/${youtubeId}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : recipe.video ? (
                <a
                  href={recipe.video}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-1 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
                >
                  <Icon icon="mdi:play-circle-outline" width={18} />
                  Tonton Video Resep
                </a>
              ) : null}

              <ol className="space-y-4">
                {recipe.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="bg-primary text-bg flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                      {index + 1}
                    </span>
                    <div className="flex-1 space-y-2">
                      <p className="text-primary text-sm leading-relaxed sm:text-base">
                        {step.description}
                      </p>
                      {step.image && (
                        <img
                          src={step.image}
                          alt={`Langkah ${index + 1}`}
                          className="aspect-square w-32 rounded-sm border border-gray-200 object-cover"
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </article>
        )}
      </AdminDataCard>

      <ConfirmDeleteModal
        show={confirmOpen}
        title="Hapus Resep?"
        description={
          recipe
            ? `Resep "${recipe.title}" beserta seluruh data terkaitnya akan dihapus permanen.`
            : ""
        }
        confirmLabel="Hapus Resep"
        loading={deleting}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </section>
  );
}
