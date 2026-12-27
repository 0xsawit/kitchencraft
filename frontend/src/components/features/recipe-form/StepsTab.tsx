import { Icon } from "@iconify/react";
import { useRef, useState, type MouseEvent } from "react";
import { EMPTY_STEP, type StepDraft } from "../../../utils/recipeForm";
import ImageForm from "../../common/ImageForm";
import InputForm from "../../common/InputForm";
import TextAreaForm from "../../common/TextAreaForm";
import EditStepModal from "./EditStepModal";

interface StepsTabProps {
  visible: boolean;
  video: string;
  steps: StepDraft[];
  onChangeVideo: (video: string) => void;
  onChangeSteps: (steps: StepDraft[]) => void;
  onAlert: (message: string) => void;
}

export default function StepsTab({
  visible,
  video,
  steps,
  onChangeVideo,
  onChangeSteps,
  onAlert,
}: StepsTabProps) {
  const [inputStep, setInputStep] = useState<StepDraft>(EMPTY_STEP);
  const [editing, setEditing] = useState<{
    index: number;
    step: StepDraft;
  } | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => {
    imageInputRef.current?.click();
  };

  const handleAddStep = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!inputStep.description.trim()) {
      onAlert("Mohon masukan deskripsi langkah!");
      return;
    }

    onChangeSteps([...steps, inputStep]);
    setInputStep(EMPTY_STEP);
  };

  const handleUpdateStep = (index: number, nextValue: StepDraft) => {
    onChangeSteps(
      steps.map((item, itemIndex) => (itemIndex === index ? nextValue : item)),
    );
  };

  const handleDeleteStep = (index: number) => {
    onChangeSteps(steps.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div
      id="langkah"
      className={`flex flex-col gap-7 ${visible ? "" : "hidden"}`}
    >
      <div>
        <InputForm
          label="Video (optional)"
          name="video-langkah"
          placeholder="Masukan video berupa link video youtube"
          value={video}
          onChange={(event) => onChangeVideo(event.target.value)}
        />
      </div>

      <div>
        <p>Tambahkan Langkah</p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row">
          <div>
            {inputStep.image.url ? (
              <img
                src={inputStep.image.url}
                alt="Gambar langkah"
                className="aspect-square max-w-56 cursor-pointer rounded-sm border bg-gray-100 object-cover"
                onClick={openFilePicker}
              />
            ) : (
              <button
                type="button"
                className="flex aspect-square w-56 cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border bg-gray-100 p-4 text-gray-400 select-none hover:border-4"
                onClick={openFilePicker}
              >
                <Icon icon="majesticons:image-plus-line" width={50} />
                <p className="text-center text-sm">
                  Tambahkan gambar yang menjelaskan langkah ini (optional)
                </p>
              </button>
            )}
            {inputStep.image.url && (
              <button
                type="button"
                onClick={() =>
                  setInputStep((current) => ({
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
              id="langkah-image"
              name="langkah-image"
              onChange={(file, url) =>
                setInputStep((current) => ({
                  ...current,
                  image: { file, url },
                }))
              }
            />
          </div>

          <div className="flex w-full flex-col items-end gap-4">
            <TextAreaForm
              name="langkah"
              placeholder="Masukan deskripsi yang dilakukan pada langkah ini"
              value={inputStep.description}
              onChange={(event) =>
                setInputStep((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
            />
            <button
              type="button"
              className="bg-primary text-bg rounded-sm px-3 py-2"
              onClick={handleAddStep}
            >
              Tambahkan Langkah
            </button>
          </div>
        </div>
      </div>

      <hr />

      <h2 className="font-medium underline underline-offset-4">
        Langkah-langkah
      </h2>
      <div className="flex flex-col gap-4">
        {steps.length > 0 ? (
          steps.map((step, index) => (
            <div
              key={index}
              className="flex w-full flex-col gap-4 rounded-sm border border-gray-400 p-4 shadow-sm"
            >
              <div className="flex gap-4 font-medium">
                <p>Langkah {index + 1}</p>
                <button
                  type="button"
                  className="text-primary ml-auto underline underline-offset-2"
                  onClick={() => setEditing({ index, step })}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-accent-1 underline underline-offset-2"
                  onClick={() => handleDeleteStep(index)}
                >
                  Hapus
                </button>
              </div>
              <hr />
              <div className="flex gap-4">
                {step.image.url && (
                  <img
                    src={step.image.url}
                    className="aspect-square w-28 rounded-sm bg-inherit object-cover"
                    alt={`Langkah ${index + 1}`}
                  />
                )}
                <p>{step.description}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400">List langkah masih kosong</p>
        )}
      </div>

      {editing && (
        <EditStepModal
          step={editing.step}
          onClose={() => setEditing(null)}
          onSave={(updated) => handleUpdateStep(editing.index, updated)}
          onAlert={onAlert}
        />
      )}
    </div>
  );
}
