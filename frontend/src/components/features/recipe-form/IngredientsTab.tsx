import { useState, type MouseEvent } from "react";
import {
  EMPTY_INGREDIENT,
  INGREDIENT_FRACTIONS,
  INGREDIENT_UNITS,
  ingredientToString,
  validateIngredient,
  type IngredientDraft,
} from "../../../utils/recipeForm";
import DropdownForm from "../../common/DropdownForm";
import InputForm from "../../common/InputForm";
import EditIngredientModal from "./EditIngredientModal";

interface IngredientsTabProps {
  visible: boolean;
  ingredients: IngredientDraft[];
  onChangeIngredients: (next: IngredientDraft[]) => void;
  onAlert: (message: string) => void;
}

export default function IngredientsTab({
  visible,
  ingredients,
  onChangeIngredients,
  onAlert,
}: IngredientsTabProps) {
  const [inputBahan, setInputBahan] =
    useState<IngredientDraft>(EMPTY_INGREDIENT);
  const [editing, setEditing] = useState<{
    index: number;
    ingredient: IngredientDraft;
  } | null>(null);

  const handleFieldChange = (name: keyof IngredientDraft, value: string) => {
    setInputBahan((current) => ({ ...current, [name]: value }));
  };

  const handleAdd = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const error = validateIngredient(inputBahan);
    if (error) {
      onAlert(error);
      return;
    }

    onChangeIngredients([inputBahan, ...ingredients]);
    setInputBahan(EMPTY_INGREDIENT);
  };

  const handleUpdate = (index: number, nextValue: IngredientDraft) => {
    onChangeIngredients(
      ingredients.map((item, itemIndex) =>
        itemIndex === index ? nextValue : item,
      ),
    );
  };

  const handleDelete = (index: number) => {
    onChangeIngredients(
      ingredients.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  return (
    <div id="bahan" className={`flex flex-col ${visible ? "" : "hidden"}`}>
      <h2 className="mb-8 font-medium underline underline-offset-4">
        Tambahkan Bahan
      </h2>
      <div className="mb-8 flex flex-col items-end gap-5">
        <div className="flex w-full flex-col items-end gap-2 md:flex-row">
          <div className="flex w-full items-end gap-2 md:w-fit">
            <InputForm
              className="w-full sm:w-24"
              type="number"
              label="Jumlah"
              name="bahan-jumlah"
              placeholder="0"
              value={
                inputBahan.unit === "secukupnya" ? "" : inputBahan.jumlah || ""
              }
              onChange={(event) =>
                handleFieldChange("jumlah", event.target.value)
              }
              disabled={inputBahan.unit === "secukupnya"}
            />
            <DropdownForm
              items={INGREDIENT_FRACTIONS}
              onChange={(value) => handleFieldChange("jumlah_dec", value)}
              selected={
                inputBahan.unit === "secukupnya" ? "0" : inputBahan.jumlah_dec
              }
              disabled={inputBahan.unit === "secukupnya"}
            />
            <DropdownForm
              label="Unit *"
              items={INGREDIENT_UNITS}
              onChange={(value) => handleFieldChange("unit", value)}
              selected={inputBahan.unit}
            />
          </div>
          <InputForm
            className="w-full md:ml-4"
            label="Bahan *"
            value={inputBahan.bahan || ""}
            name="bahan-nama"
            placeholder="Cth. Bawang Merah"
            onChange={(event) => handleFieldChange("bahan", event.target.value)}
          />
        </div>
        <button
          type="button"
          className="bg-primary text-bg hover:bg-primary/90 rounded-sm px-3 py-2 transition-all active:scale-95"
          onClick={handleAdd}
        >
          Tambahkan ke list bahan
        </button>
      </div>

      <hr />

      <h2 className="my-8 font-medium underline underline-offset-4">
        List Bahan Resep
      </h2>
      <div className="flex flex-col gap-4">
        {ingredients.length > 0 ? (
          ingredients.map((bahan, index) => (
            <div
              key={`${bahan.bahan}-${index}`}
              className="flex w-full items-center justify-between gap-4 rounded-sm border border-gray-400 px-5 py-4 shadow-sm"
            >
              <p>{ingredientToString(bahan)}</p>
              <div className="flex gap-4 font-medium">
                <button
                  type="button"
                  className="text-primary underline underline-offset-2"
                  onClick={() => setEditing({ index, ingredient: bahan })}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-accent-1 underline underline-offset-2"
                  onClick={() => handleDelete(index)}
                >
                  Hapus
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400">List bahan masih kosong</p>
        )}
      </div>

      {editing && (
        <EditIngredientModal
          ingredient={editing.ingredient}
          onClose={() => setEditing(null)}
          onSave={(updated) => handleUpdate(editing.index, updated)}
          onAlert={onAlert}
        />
      )}
    </div>
  );
}
