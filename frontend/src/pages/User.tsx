import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate, useParams } from "react-router";
import BlankProfile from "../assets/blank_profile.webp";
import RecipeGrid from "../components/common/RecipeGrid";
import ProfileHeader from "../components/features/ProfileHeader";
import { api } from "../services/api";
import type { UserResponse } from "../types/api";

export default function User() {
  const navigate = useNavigate();
  const { username } = useParams();
  const [data, setData] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!username) {
      navigate("/", { replace: true });
      return;
    }

    let cancelled = false;
    async function fetchUser() {
      try {
        setLoading(true);
        const response = await api.get<UserResponse>(`/users/${username}`);
        if (!cancelled) setData(response);
      } catch {
        if (!cancelled) {
          toast.error("Pengguna tidak ditemukan");
          navigate("/", { replace: true });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchUser();
    return () => {
      cancelled = true;
    };
  }, [navigate, username]);

  const profile = data?.user;

  return (
    <main className="mt-32 mb-20 min-h-svh w-full px-5 lg:px-0">
      <ProfileHeader profile={profile} />
      <hr className="mx-auto mt-6 w-full max-w-[1080px]" />
      <section className="mx-auto mt-4 flex w-full max-w-[1080px] flex-col gap-2 font-semibold">
        <h2>Resep dari {profile?.fullName}</h2>
        <RecipeGrid
          recipes={data?.recipes ?? []}
          loading={loading}
          skeletonCount={8}
          emptyMessage="User belum menambahkan resep"
          fallbackCreatorName={profile?.fullName}
          fallbackCreatorImage={profile?.image || BlankProfile}
        />
      </section>
    </main>
  );
}
