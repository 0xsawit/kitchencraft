import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router";
import LoadingOverlay from "../components/common/LoadingOverlay";
import RecipeForm from "../components/features/recipe-form/RecipeForm";
import { api } from "../services/api";
import type { RecipeResponse } from "../types/api";
import { recipeToDraft, type RecipeDraft } from "../utils/recipeForm";

export default function EditRecipe() {
  const { idRecipe } = useParams();
  const navigate = useNavigate();
  const [initialDraft, setInitialDraft] = useState<RecipeDraft | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!idRecipe) {
      navigate("/search", { replace: true });
      return;
    }

    let cancelled = false;
    const fetchRecipe = async () => {
      try {
        setLoading(true);
        const data = await api.get<RecipeResponse>(`/recipes/${idRecipe}`);
        if (!cancelled) {
          setInitialDraft(recipeToDraft(data.recipe));
        }
      } catch {
        if (!cancelled) {
          toast.error("Resep tidak ditemukan");
          navigate("/search", { replace: true });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchRecipe();
    return () => {
      cancelled = true;
    };
  }, [idRecipe, navigate]);

  if (loading) {
    return <LoadingOverlay message="Memuat resep..." />;
  }

  if (!initialDraft || !idRecipe) {
    return null;
  }

  return (
    <RecipeForm
      key={idRecipe}
      mode="edit"
      recipeId={idRecipe}
      initialDraft={initialDraft}
    />
  );
}
