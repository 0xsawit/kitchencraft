import { Icon } from "@iconify/react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate, useParams } from "react-router";
import RecipeGrid from "../components/common/RecipeGrid";
import SectionError from "../components/common/SectionError";
import ProfileHeader from "../components/features/ProfileHeader";
import { useUser } from "../context/userContext";
import { api } from "../services/api";
import type { Recipe, UserResponse } from "../types/api";

export default function Profile() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLogged } = useUser();
  const { username } = useParams();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserResponse | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const activeTab =
    new URLSearchParams(location.search).get("tab") === "saved"
      ? "saved"
      : "recipes";

  const reloadProfile = useCallback(() => {
    setLoading(true);
    setReloadKey((count) => count + 1);
  }, []);

  useEffect(() => {
    if (isLogged === null) return;
    if (!username) {
      navigate("/", { replace: true });
      return;
    }
    if (!isLogged) {
      navigate(`/user/${username}`, { replace: true });
      return;
    }

    let cancelled = false;
    Promise.all([
      api.get(`/auth/authorized/${username}`),
      api.get<UserResponse>(`/users/${username}`),
    ])
      .then(([, userData]) => {
        if (!cancelled) setUser(userData);
      })
      .catch(() => {
        if (!cancelled) navigate(`/user/${username}`, { replace: true });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isLogged, navigate, reloadKey, username]);

  const tabHandler = (tab: "recipes" | "saved") => {
    const urlSearchParams = new URLSearchParams(location.search);
    urlSearchParams.set("tab", tab);
    navigate(`/profile/${username}?${urlSearchParams.toString()}`);
  };

  return (
    <main className="mt-32 mb-24 min-h-svh px-5 lg:px-0">
      <ProfileHeader
        profile={user?.user}
        action={
          <button
            type="button"
            onClick={() => navigate("/profile/edit")}
            className="border-primary hover:bg-primary hover:text-bg mt-2 flex h-fit w-fit items-center gap-2 rounded-full border px-4 py-2 transition-all active:scale-95 sm:ml-auto"
          >
            <Icon icon="uil:setting" />
            Pengaturan
          </button>
        }
      />

      <hr className="mx-auto mt-6 w-full max-w-[1080px]" />

      <div className="mx-auto mt-6 flex w-full max-w-[1080px] justify-end">
        <button
          type="button"
          onClick={() => navigate("/recipe/input")}
          className="bg-primary text-bg hover:border-primary hover:bg-bg hover:text-primary flex items-center gap-2 rounded-full border px-4 py-2 transition-all active:scale-95"
        >
          Tambah Resep Baru
          <Icon icon="fluent:add-12-filled" />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-[1080px] items-center justify-center gap-10 pt-4">
        <button
          type="button"
          onClick={() => tabHandler("recipes")}
          className={`w-44 border-b-2 py-3 ${activeTab === "recipes" ? "border-accent-1" : ""}`}
        >
          Resep Kamu
        </button>
        <button
          type="button"
          onClick={() => tabHandler("saved")}
          className={`w-44 border-b-2 py-3 ${activeTab === "saved" ? "border-accent-1" : ""}`}
        >
          Resep Disimpan
        </button>
      </div>

      <section className="mx-auto mt-4 flex w-full max-w-[1080px]">
        {activeTab === "recipes" ? (
          <RecipeGrid
            recipes={user?.recipes ?? []}
            loading={loading}
            skeletonCount={8}
            emptyMessage="Belum ada resep yang dibuat."
            fallbackCreatorName={user?.user.fullName || "User Full Name"}
            fallbackCreatorImage={user?.user.image || ""}
            editor
            deletable
            onReload={reloadProfile}
          />
        ) : (
          <SavedRecipesTab username={username} />
        )}
      </section>
    </main>
  );
}

function SavedRecipesTab({ username }: { username?: string }) {
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!username) return;
    let cancelled = false;
    api
      .get<{ recipes: Recipe[] }>(`/users/${username}/saved-recipes`)
      .then((data) => {
        if (cancelled) return;
        setSavedRecipes(data.recipes);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error(err);
        setError("Gagal mengambil resep tersimpan");
        toast.error("Gagal mengambil resep tersimpan");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey, username]);

  if (error) {
    return <SectionError message={error} onRetry={retry} />;
  }

  return (
    <RecipeGrid
      recipes={savedRecipes}
      loading={loading}
      skeletonCount={8}
      emptyMessage="Belum ada resep yang disimpan."
      fallbackCreatorName="User Full Name"
    />
  );
}
