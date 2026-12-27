import { Icon } from "@iconify/react";
import { useRef } from "react";
import {
  minutesToTime,
  TIME_HOURS,
  TIME_MINUTES,
  type ImageDraft,
} from "../../../utils/recipeForm";
import DropdownForm from "../../common/DropdownForm";
import ImageForm from "../../common/ImageForm";
import InputForm from "../../common/InputForm";
import TextAreaForm from "../../common/TextAreaForm";

interface BasicInfoTabProps {
  visible: boolean;
  title: string;
  image: ImageDraft;
  description: string;
  totalTime: number;
  onChangeTitle: (value: string) => void;
  onChangeImage: (image: ImageDraft) => void;
  onChangeDescription: (value: string) => void;
  onChangeTotalTime: (minutes: number) => void;
}

export default function BasicInfoTab({
  visible,
  title,
  image,
  description,
  totalTime,
  onChangeTitle,
  onChangeImage,
  onChangeDescription,
  onChangeTotalTime,
}: BasicInfoTabProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const { jam, menit } = minutesToTime(totalTime);

  const openFilePicker = () => {
    imageInputRef.current?.click();
  };

  return (
    <div
      id="dasar"
      className={`flex flex-col gap-7 ${visible ? "" : "hidden"}`}
    >
      <InputForm
        type="text"
        label="Nama Resep Anda *"
        name="title"
        placeholder="Cth. Nasi Goreng Ayam Rumahan"
        value={title}
        onChange={(event) => onChangeTitle(event.target.value)}
      />

      <div>
        <p>Tambahkan Foto *</p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          {image.url ? (
            <img
              src={image.url}
              alt="Foto resep"
              className="aspect-square max-w-56 rounded-sm border bg-gray-100 object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={openFilePicker}
              className="flex aspect-square max-w-56 cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border bg-gray-100 p-4 text-gray-400 select-none hover:border-4"
            >
              <Icon icon="majesticons:image-plus-line" width={50} />
              <p className="text-center text-sm">
                Tambahkan foto hidangan dari resep anda
              </p>
            </button>
          )}

          <div className="w-fit">
            <button
              type="button"
              onClick={openFilePicker}
              className="text-primary w-fit cursor-pointer font-semibold underline select-none"
            >
              {image.url ? "Ganti Foto" : "Unggah Foto"}
            </button>
            <p className="mt-1 text-sm text-gray-400">
              Untuk tampilan yang lebih baik, mohon masukan gambar dengan rasio
              1 : 1 dan resolusi HD
            </p>
          </div>
        </div>
        <ImageForm
          ref={imageInputRef}
          id="recipe-image"
          name="recipe-image"
          onChange={(file, url) => onChangeImage({ file, url })}
        />
      </div>

      <TextAreaForm
        name="desc"
        label="Deskripsi Untuk Resep Anda *"
        placeholder="Cth. Resep nasi goreng ayam rumahan yang lezat dan mudah dibuat. Cocok untuk ..."
        value={description}
        onChange={(event) => onChangeDescription(event.target.value)}
      />

      <div id="time" className="flex flex-wrap gap-2">
        <p className="block w-full">Waktu Memasak *</p>
        <DropdownForm
          items={TIME_HOURS}
          selected={jam}
          onChange={(nextJam) =>
            onChangeTotalTime(Number.parseInt(nextJam, 10) * 60 + menit)
          }
          postfix="Jam"
        />
        <DropdownForm
          items={TIME_MINUTES}
          selected={menit}
          onChange={(nextMenit) =>
            onChangeTotalTime(jam * 60 + Number.parseInt(nextMenit, 10))
          }
          postfix="Menit"
        />
      </div>

      <p className="text-sm text-gray-500 italic">*Required</p>
    </div>
  );
}
