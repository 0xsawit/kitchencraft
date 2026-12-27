import { Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
import { useState } from "react";
import {
  EMPTY_INGREDIENT,
  INGREDIENT_FRACTIONS,
  INGREDIENT_UNITS,
  validateIngredient,
  type IngredientDraft,
} from "../../../utils/recipeForm";
import DropdownForm from "../../common/DropdownForm";
import InputForm from "../../common/InputForm";

interface EditIngredientModalProps {
  ingredient: IngredientDraft | null;
  onClose: () => void;
  onSave: (value: IngredientDraft) => void;
  onAlert: (message: string) => void;
}

export default function EditIngredientModal({
  ingredient,
  onClose,
  onSave,
  onAlert,
}: EditIngredientModalProps) {
  const [draft, setDraft] = useState<IngredientDraft>(
    () => ingredient ?? EMPTY_INGREDIENT,
  );

  const updateField = (name: keyof IngredientDraft, value: string) => {
    setDraft((current) => ({ ...current, [name]: value }));
  };

  const handleSave = () => {
    const error = validateIngredient(draft);
    if (error) {
      onAlert(error);
      return;
    }
    onSave(draft);
    onClose();
  };

  return (
    <Modal show onClose={onClose} dismissible size="2xl">
      <ModalHeader>Edit Bahan</ModalHeader>
      <ModalBody>
        <div className="flex w-full flex-col items-end gap-3 md:flex-row">
          <div className="flex w-full items-end gap-2 md:w-fit">
            <InputForm
              className="w-full sm:w-24"
              type="number"
              label="Jumlah"
              name="edit-bahan-jumlah"
              placeholder="0"
              value={draft.unit === "secukupnya" ? "" : draft.jumlah || ""}
              onChange={(event) => updateField("jumlah", event.target.value)}
              disabled={draft.unit === "secukupnya"}
            />
            <DropdownForm
              items={INGREDIENT_FRACTIONS}
              onChange={(value) => updateField("jumlah_dec", value)}
              selected={draft.unit === "secukupnya" ? "0" : draft.jumlah_dec}
              disabled={draft.unit === "secukupnya"}
            />
            <DropdownForm
              label="Unit"
              items={INGREDIENT_UNITS}
              onChange={(value) => updateField("unit", value)}
              selected={draft.unit}
            />
          </div>
          <InputForm
            className="w-full md:ml-2"
            label="Bahan"
            value={draft.bahan || ""}
            name="edit-bahan-nama"
            placeholder="Cth. Bawang Merah"
            onChange={(event) => updateField("bahan", event.target.value)}
          />
        </div>
      </ModalBody>
      <ModalFooter className="flex justify-end gap-4">
        <button
          type="button"
          className="bg-bg text-primary rounded-md border border-gray-400 px-4 py-2"
          onClick={onClose}
        >
          Batal
        </button>
        <button
          type="button"
          className="bg-accent-2 text-bg rounded-md border px-4 py-2"
          onClick={handleSave}
        >
          Simpan
        </button>
      </ModalFooter>
    </Modal>
  );
}
