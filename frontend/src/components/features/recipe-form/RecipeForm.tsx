import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import { api, getErrorMessage } from "../../../services/api";
import {
  buildRecipeFormData,
  EMPTY_RECIPE_DRAFT,
  validateRecipeDraft,
  type RecipeDraft,
} from "../../../utils/recipeForm";
import ConfirmModal from "../../common/ConfirmModal";
import LoadingOverlay from "../../common/LoadingOverlay";
import BasicInfoTab from "./BasicInfoTab";
import CategoriesTab from "./CategoriesTab";
import IngredientsTab from "./IngredientsTab";
import RecipeFormTabs from "./RecipeFormTabs";
import StepsTab from "./StepsTab";

interface RecipeFormProps {
  mode: "create" | "edit";
  recipeId?: string;
  initialDraft?: RecipeDraft;
}

export default function RecipeForm({
  mode,
  recipeId,
  initialDraft,
}: RecipeFormProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [draft, setDraft] = useState<RecipeDraft>(
    () => initialDraft ?? EMPTY_RECIPE_DRAFT,
  );
  const [submitting, setSubmitting] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    const validationError = validateRecipeDraft(draft, mode);
    if (validationError) {
      setAlertMessage(validationError);
      return;
    }

    const payload = buildRecipeFormData(draft);

    try {
      setSubmitting(true);
      if (mode === "edit" && recipeId) {
        await api.put(`/recipes/${recipeId}`, payload);
        toast.success("Resep berhasil diedit");
      } else {
        await api.post("/recipes", payload);
        toast.success("Resep berhasil diunggah");
      }
      navigate(-1);
    } catch (error) {
      const fallback =
        mode === "edit"
          ? "Gagal menyimpan perubahan resep"
          : "Gagal mengunggah resep";
      setAlertMessage(getErrorMessage(error, fallback));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="px-5 pb-10">
      {submitting && <LoadingOverlay message="Upload data..." />}

      <RecipeFormTabs activeTab={activeTab} onChangeTab={setActiveTab} />

      <form
        className="mx-auto mt-9 max-w-[720px]"
        onSubmit={(event) => event.preventDefault()}
      >
        <BasicInfoTab
          visible={activeTab === 0}
          title={draft.title}
          image={draft.image}
          description={draft.description}
          totalTime={draft.totalTime}
          onChangeTitle={(title) =>
            setDraft((current) => ({ ...current, title }))
          }
          onChangeImage={(image) =>
            setDraft((current) => ({ ...current, image }))
          }
          onChangeDescription={(description) =>
            setDraft((current) => ({ ...current, description }))
          }
          onChangeTotalTime={(totalTime) =>
            setDraft((current) => ({ ...current, totalTime }))
          }
        />

        <IngredientsTab
          visible={activeTab === 1}
          ingredients={draft.ingredients}
          onChangeIngredients={(ingredients) =>
            setDraft((current) => ({ ...current, ingredients }))
          }
          onAlert={setAlertMessage}
        />

        <StepsTab
          visible={activeTab === 2}
          video={draft.video}
          steps={draft.steps}
          onChangeVideo={(video) =>
            setDraft((current) => ({ ...current, video }))
          }
          onChangeSteps={(steps) =>
            setDraft((current) => ({ ...current, steps }))
          }
          onAlert={setAlertMessage}
        />

        <CategoriesTab
          visible={activeTab === 3}
          selectedCategories={draft.categories}
          onChangeCategories={(categories) =>
            setDraft((current) => ({ ...current, categories }))
          }
        />
      </form>

      <hr className="mx-auto mt-8 max-w-[720px]" />
      <div className="mx-auto mt-6 flex max-w-[720px] justify-between">
        <button
          type="button"
          className="text-bg rounded-sm border bg-gray-300 px-3 py-2 transition-all hover:bg-slate-400"
          onClick={() => setCancelModalOpen(true)}
        >
          Batal
        </button>
        <div className="flex gap-2">
          {activeTab > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab((tab) => tab - 1)}
              className="border-primary bg-bg text-primary hover:text-bg rounded-sm border px-3 py-2 transition-all hover:border-slate-400 hover:bg-slate-400"
            >
              Sebelumnya
            </button>
          )}
          {activeTab < 3 ? (
            <button
              type="button"
              onClick={() => setActiveTab((tab) => tab + 1)}
              className="bg-primary text-bg rounded-sm border px-3 py-2 transition-all hover:bg-slate-400"
            >
              Selanjutnya
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              className="bg-accent-2 text-bg hover:bg-accent-2/85 rounded-sm border px-7 py-2 transition-all disabled:opacity-60"
              onClick={() => void handleSubmit()}
            >
              Simpan
            </button>
          )}
        </div>
      </div>

      <ConfirmModal
        show={cancelModalOpen}
        description="Yakin ingin membatalkan?"
        confirmLabel="Ya, Batalkan"
        cancelLabel="Kembali"
        onClose={() => setCancelModalOpen(false)}
        onConfirm={() => navigate(-1)}
      />

      <ConfirmModal
        show={Boolean(alertMessage)}
        description={alertMessage ?? ""}
        confirmLabel="Oke"
        showCancel={false}
        onClose={() => setAlertMessage(null)}
        onConfirm={() => setAlertMessage(null)}
      />
    </main>
  );
}
