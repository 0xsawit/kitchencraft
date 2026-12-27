import { Icon } from "@iconify/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate, useParams } from "react-router";
import BlankProfile from "../assets/blank_profile.webp";
import LoadingOverlay from "../components/common/LoadingOverlay";
import RecipeGrid from "../components/common/RecipeGrid";
import SectionError from "../components/common/SectionError";
import NutritionFacts from "../components/features/NutritionFacts";
import ReportRecipeModal from "../components/features/ReportRecipeModal";
import { useUser } from "../context/userContext";
import { api } from "../services/api";
import type { Recipe as RecipeData, RecipeResponse } from "../types/api";
import { extractYouTubeId, formatRecipeTime } from "../utils/format";

export default function Recipe() {
  const navigate = useNavigate();
  const { isLogged } = useUser();
  const { id } = useParams();
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [recipe, setRecipe] = useState<RecipeData | null>(null);
  const [toggleActivity, setToggleActivity] = useState({
    like: false,
    save: false,
  });

  useEffect(() => {
    if (isLogged === null) return;
    if (!id) {
      navigate("/search", { replace: true });
      return;
    }

    window.scrollTo(0, 0);
    let cancelled = false;

    const fetchRecipe = async () => {
      try {
        setLoading(true);
        const response = await api.get<RecipeResponse>(`/recipes/${id}`);
        if (cancelled) return;
        const data = response.recipe;
        setRecipe(data);
        setToggleActivity({
          like: data.isLiked ?? false,
          save: data.isSaved ?? false,
        });
      } catch {
        if (cancelled) return;
        toast.error("Resep tidak ditemukan");
        navigate("/search", { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchRecipe();
    return () => {
      cancelled = true;
    };
  }, [id, isLogged, navigate]);

  const handleShare = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        toast.success(
          "Alamat resep berhasil disalin ke clipboard, bagikan ke teman anda!",
        );
      })
      .catch((error) => {
        console.error("Gagal menyalin URL: ", error);
        toast.error("Gagal menyalin tautan resep");
      });
  };

  const toggleLike = async () => {
    if (!isLogged) {
      toast.error("Silahkan login terlebih dahulu untuk menyukai resep");
      return;
    }
    try {
      const result = await api.post<{ liked: boolean; likeCount: number }>(
        `/recipes/${id}/like`,
      );
      setToggleActivity((current) => ({ ...current, like: result.liked }));
      setRecipe((current) =>
        current ? { ...current, likeCount: result.likeCount } : current,
      );
    } catch {
      toast.error("Gagal menyukai resep");
    }
  };

  const toggleSave = async () => {
    if (!isLogged) {
      toast.error("Silahkan login terlebih dahulu untuk menyimpan resep");
      return;
    }
    try {
      const result = await api.post<{ saved: boolean }>(`/recipes/${id}/save`);
      setToggleActivity((current) => ({ ...current, save: result.saved }));
    } catch {
      toast.error("Gagal menyimpan resep");
    }
  };

  if (loading) {
    return (
      <>
        <LoadingOverlay blur />
        <div className="h-svh w-full" />
      </>
    );
  }

  if (!recipe || !id) return null;

  const youtubeId = recipe.video ? extractYouTubeId(recipe.video) : null;

  return (
    <main className="mt-28 mb-20 w-full px-5 lg:px-0">
      {/* Header */}
      <section className="relative mx-auto h-fit w-full max-w-[1080px] overflow-hidden rounded-lg">
        <img
          src={recipe.image}
          className="aspect-[16/11] w-full bg-gray-200 object-cover md:aspect-[16/6] md:blur-[5px]"
          alt={recipe.title}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 p-8">
          <h1 className="text-bg text-xl font-bold drop-shadow-sm sm:text-3xl">
            {recipe.title}
          </h1>
          <img
            src="/kitchen-craft-ic.svg"
            alt=""
            width={30}
            className="absolute right-4 bottom-4 opacity-50 md:right-8 md:bottom-8"
          />
          <div className="bg-accent-2 text-bg absolute bottom-4 left-4 flex h-fit w-fit items-center gap-1 rounded-full px-3 py-1 text-xs sm:bottom-6 sm:left-6 sm:text-sm">
            <Icon width={19} icon="mingcute:time-line" />
            <p>{formatRecipeTime(recipe.totalTime)}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-5 flex max-w-[1080px] flex-col gap-8 md:flex-row">
        <article className="w-full min-w-[70%]">
          {/* Actions */}
          <header className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => void toggleLike()}
              className="group flex w-fit cursor-pointer flex-col items-center justify-center font-medium select-none"
            >
              <Icon
                icon={
                  toggleActivity.like
                    ? "icon-park-solid:like"
                    : "icon-park-outline:like"
                }
                width={23}
                className="transition-all group-active:scale-125"
              />
              <span>{recipe.likeCount}</span>
            </button>

            <button
              type="button"
              onClick={() => void toggleSave()}
              className="group flex w-fit cursor-pointer flex-col items-center justify-center font-medium"
            >
              <Icon
                icon={
                  toggleActivity.save
                    ? "majesticons:bookmark"
                    : "majesticons:bookmark-line"
                }
                width={23}
                className="transition-all group-active:scale-125"
              />
              <span>Simpan</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="group flex w-fit cursor-pointer flex-col items-center justify-center font-medium"
            >
              <Icon
                icon="tabler:share"
                width={24}
                className="transition-all group-active:scale-125"
              />
              <span>Bagikan</span>
            </button>

            <button
              type="button"
              aria-label="Laporkan resep"
              onClick={() => setOpenModal(true)}
              className="group relative ml-auto"
            >
              <Icon width={24} icon="material-symbols:report-outline-rounded" />
              <span className="text-primary invisible absolute -top-5 right-1/2 translate-x-1/2 text-sm opacity-0 transition-opacity duration-300 group-hover:visible group-hover:opacity-100">
                Laporkan
              </span>
            </button>
          </header>

          <hr className="my-4 border-gray-300" />

          {/* Author */}
          <section className="flex flex-col items-start gap-2">
            <button
              type="button"
              onClick={() => navigate(`/user/${recipe.author.username}`)}
              className="text-accent-1 flex cursor-pointer items-center gap-2 hover:underline"
            >
              <img
                src={recipe.author.image || BlankProfile}
                alt={recipe.author.fullName || "User Creator"}
                className="aspect-square w-11 rounded-full border object-cover shadow-xs"
              />
              <span className="font-semibold">
                {recipe.author.fullName || "User Creator"}
              </span>
            </button>
            <p>{recipe.description}</p>
          </section>

          <hr className="my-4 border-gray-300" />

          {/* Ingredients */}
          <section className="flex flex-col gap-3">
            <h2 className="font-semibold">Bahan-bahan</h2>
            {recipe.ingredients?.map((item, index) => (
              <div
                key={`${item}-${index}`}
                className="flex min-h-11 w-full max-w-[90%] items-center justify-between gap-3 rounded-sm border border-gray-300 bg-gray-100 px-4 py-2 md:max-w-[80%]"
              >
                <p>{item}</p>
                <a
                  href={`https://mart.grab.com/id/id/search?keyword=${encodeURIComponent(item)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-1 shrink-0 font-medium hover:underline"
                >
                  Cek Harga
                </a>
              </div>
            ))}
          </section>

          {recipe.nutrition?.calories !== undefined && (
            <>
              <hr className="my-4 border-gray-300" />
              <NutritionFacts nutrition={recipe.nutrition} showDisclaimer />
            </>
          )}

          <hr className="my-4 border-gray-300" />

          {/* Steps */}
          <section className="flex flex-col gap-4">
            <h2 className="mt-4 font-semibold">Langkah-langkah</h2>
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

            {recipe.steps.map((item, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="bg-primary text-bg flex aspect-square w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                  {index + 1}
                </span>
                <div className="flex w-full flex-col gap-2">
                  <p>{item.description}</p>
                  {item.image && (
                    <img
                      src={item.image}
                      alt={`Langkah ${index + 1}`}
                      className="aspect-square w-32 rounded-sm object-cover"
                    />
                  )}
                </div>
              </div>
            ))}
          </section>
        </article>

        <hr className="border-gray-300 md:invisible" />

        <MoreRecipes categories={recipe.categories} />
      </div>

      <ReportRecipeModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        isLogged={isLogged}
        recipeId={id}
      />
    </main>
  );
}

function MoreRecipes({ categories }: { categories: string[] }) {
  const categoryEncode = encodeURIComponent(categories.join(","));
  const [recipes, setRecipes] = useState<RecipeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((count) => count + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ recipes: RecipeData[] }>(
        `/recipes?category=${categoryEncode}&limit=4`,
      )
      .then((data) => {
        if (cancelled) return;
        setRecipes(data.recipes);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error(err);
        setError("Gagal mengambil resep lainnya");
        toast.error("Gagal mengambil resep lainnya");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryEncode, reloadKey]);

  return (
    <aside className="h-fit w-full md:max-w-[255px]">
      <h2 className="mt-2 mb-3 font-semibold">Resep Lainnya Untuk Kamu</h2>
      {error ? (
        <SectionError message={error} onRetry={retry} />
      ) : (
        <RecipeGrid
          recipes={recipes}
          loading={loading}
          skeletonCount={4}
          gridClassName="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-1"
        />
      )}
    </aside>
  );
}
