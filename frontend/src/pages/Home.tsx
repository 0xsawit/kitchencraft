import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router";
import Banner1 from "../assets/banner/10.png";
import Banner2 from "../assets/banner/11.png";
import Banner6 from "../assets/banner/2.png";
import Banner5 from "../assets/banner/3.png";
import Banner4 from "../assets/banner/4.png";
import Banner3 from "../assets/banner/5.png";
import BannerCarousel, {
  type BannerItem,
} from "../components/common/BannerCarousel";
import CategoryCard from "../components/common/CategoryCard";
import RecipeGrid from "../components/common/RecipeGrid";
import RoundedButton from "../components/common/RoundedButton";
import SectionError from "../components/common/SectionError";
import { useAdditionalInfo } from "../context/additionalInfoContext";
import { useDragScroll } from "../hooks/useDragScroll";
import { api } from "../services/api";
import type { Recipe, RecipesResponse } from "../types/api";

const HOME_BANNERS: BannerItem[] = [
  { src: Banner1, alt: "Banner Kitchen Craft 1" },
  { src: Banner2, alt: "Banner Kitchen Craft 2" },
  { src: Banner3, alt: "Banner Kitchen Craft 3" },
  { src: Banner4, alt: "Banner Kitchen Craft 4" },
  { src: Banner5, alt: "Banner Kitchen Craft 5" },
  { src: Banner6, alt: "Banner Kitchen Craft 6" },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <main className="mx-auto my-24 w-full max-w-[1080px] min-w-[360px] px-5 py-1 lg:mx-auto lg:px-0">
      <section id="banner" className="mx-auto my-6 w-full overflow-hidden">
        <BannerCarousel banners={HOME_BANNERS} />
      </section>

      <section id="popular">
        <h2 className="mt-10 font-bold lg:text-lg">Resep Terpopuler</h2>
        <PopularSection />
      </section>

      <section id="category">
        <h2 className="mt-10 font-bold lg:text-lg">Berdasarkan Kategori</h2>
        <CategorySection />
      </section>

      <section id="for-you">
        <h2 className="mt-10 font-bold lg:text-lg">Untuk Kamu</h2>
        <ForYouSection />
        <div className="flex w-full justify-center">
          <RoundedButton
            className="mx-auto mt-10"
            btnStroke
            name="Lihat resep menarik lainya"
            onClick={() => navigate("/search")}
          />
        </div>
      </section>

      <section id="ingredients">
        <h2 className="mt-10 font-bold lg:text-lg">Berdasarkan Bahan</h2>
        <BasedOnIngredients />
        <div className="flex w-full justify-center">
          <button
            type="button"
            className="text-primary hover:text-primary/75 mx-auto mt-4 font-semibold underline transition-all active:scale-95"
            onClick={() => navigate("/search")}
          >
            Lihat Bahan Lainya
          </button>
        </div>
      </section>
    </main>
  );
}

function PopularSection() {
  const [popular, setPopular] = useState<Recipe[]>([]);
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
      .get<RecipesResponse>("/recipes?popular=true&limit=4")
      .then((data) => {
        if (cancelled) return;
        setPopular(data.recipes);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error(err);
        setError("Gagal mengambil rekomendasi resep");
        toast.error("Gagal mengambil rekomendasi resep");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (error) {
    return <SectionError message={error} onRetry={retry} />;
  }

  return <RecipeGrid recipes={popular} loading={loading} skeletonCount={4} />;
}

function CategorySection() {
  const navigate = useNavigate();
  const location = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const { events } = useDragScroll(ref);
  const { additionalInfo, loading } = useAdditionalInfo();
  const kategori = additionalInfo?.kategori ?? [];

  const handleClick = (title: string) => {
    const urlSearchParams = new URLSearchParams(location.search);
    urlSearchParams.set("category", title);
    navigate(`/search?${urlSearchParams.toString()}`);
  };

  return (
    <div
      className="no-scrollbar mt-2 h-fit w-full overflow-x-scroll"
      {...events}
      ref={ref}
    >
      <div className="flex w-full gap-3 whitespace-nowrap">
        {loading
          ? Array.from({ length: 7 }, (_, index) => (
              <CategoryCard key={index} isLoad />
            ))
          : kategori.map((item) => (
              <CategoryCard
                onClick={() => handleClick(item.title)}
                key={item._id ?? item.title}
                title={item.title}
                image={item.image}
              />
            ))}
      </div>
    </div>
  );
}

function ForYouSection() {
  const [forYou, setForYou] = useState<Recipe[]>([]);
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
      .get<{ recipes: Recipe[] }>("/for-you")
      .then((data) => {
        if (cancelled) return;
        setForYou(data.recipes);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error(err);
        setError("Gagal mengambil rekomendasi untuk Anda");
        toast.error("Gagal mengambil rekomendasi untuk Anda");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (error) {
    return <SectionError message={error} onRetry={retry} />;
  }

  return <RecipeGrid recipes={forYou} loading={loading} skeletonCount={8} />;
}

function BasedOnIngredients() {
  const navigate = useNavigate();
  const { additionalInfo, loading } = useAdditionalInfo();
  const bahan = additionalInfo?.bahan ?? [];

  if (loading) {
    return (
      <div className="mx-auto mt-2 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <RoundedButton key={index} btnStroke />
        ))}
      </div>
    );
  }

  return (
    <div className="mt-3 flex w-full flex-wrap justify-center gap-2">
      {bahan.slice(0, 28).map((item) => (
        <RoundedButton
          btnStroke
          key={item}
          name={item}
          onClick={() =>
            navigate(`/search?ingredients=${encodeURIComponent(item)}&page=1`)
          }
        />
      ))}
    </div>
  );
}
