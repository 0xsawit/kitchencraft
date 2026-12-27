import { Icon } from "@iconify/react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
import { useRef, useState } from "react";
import type { StepDraft } from "../../../utils/recipeForm";
import ImageForm from "../../common/ImageForm";
import TextAreaForm from "../../common/TextAreaForm";

interface EditStepModalProps {
  step: StepDraft;
  onClose: () => void;
  onSave: (value: StepDraft) => void;
  onAlert: (message: string) => void;
}

export default function EditStepModal({
  step,
  onClose,
  onSave,
  onAlert,
}: EditStepModalProps) {
  const [draft, setDraft] = useState<StepDraft>(() => step);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => {
    imageInputRef.current?.click();
  };

  const handleSave = () => {
    if (!draft.description.trim()) {
      onAlert("Mohon masukan deskripsi langkah!");
      return;
    }
    onSave(draft);
    onClose();
  };

  return (
    <Modal show onClose={onClose} dismissible size="2xl">
      <ModalHeader>Edit Langkah</ModalHeader>
      <ModalBody>
        <div className="flex w-full flex-col gap-4 sm:flex-row">
          <div>
            {draft.image.url ? (
              <img
                src={draft.image.url}
                alt="Gambar langkah"
                className="aspect-square max-w-40 cursor-pointer rounded-sm border bg-gray-100 object-cover"
                onClick={openFilePicker}
              />
            ) : (
              <button
                type="button"
                className="flex aspect-square w-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border bg-gray-100 p-2 text-gray-400 select-none hover:border-4"
                onClick={openFilePicker}
              >
                <Icon icon="majesticons:image-plus-line" width={50} />
                <p className="text-center text-sm">
                  Tambahkan gambar yang menjelaskan langkah ini (optional)
                </p>
              </button>
            )}
            {draft.image.url && (
              <button
                type="button"
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    image: { file: null, url: null },
                  }))
                }
                className="text-accent-1 mt-2 font-medium underline underline-offset-2 select-none"
              >
                Hapus Gambar
              </button>
            )}
            <ImageForm
              ref={imageInputRef}
              id="langkah-image-update"
              name="langkah-image-update"
              onChange={(file, url) => {
                if (file && url) {
                  setDraft((current) => ({
                    ...current,
                    image: { file, url },
                  }));
                }
              }}
            />
          </div>

          <div className="flex w-full flex-col items-end gap-4">
            <TextAreaForm
              name="edit-langkah"
              placeholder="Masukan deskripsi yang dilakukan pada langkah ini"
              value={draft.description}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
            />
          </div>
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
