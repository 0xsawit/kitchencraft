import { Checkbox, Label } from "flowbite-react";
import type { ChangeEvent } from "react";
import { useAdditionalInfo } from "../../../context/additionalInfoContext";

interface CategoriesTabProps {
  visible: boolean;
  selectedCategories: string[];
  onChangeCategories: (categories: string[]) => void;
}

export default function CategoriesTab({
  visible,
  selectedCategories,
  onChangeCategories,
}: CategoriesTabProps) {
  const { additionalInfo } = useAdditionalInfo();

  const handleCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    onChangeCategories(
      checked
        ? [...selectedCategories, name]
        : selectedCategories.filter((category) => category !== name),
    );
  };

  return (
    <div
      id="tambahan"
      className={`flex flex-col gap-7 ${visible ? "" : "hidden"}`}
    >
      <h2 className="text-primary font-semibold underline underline-offset-4">
        Kategori
      </h2>
      <div>
        <p>Tambahkan beberapa kategori agar resep anda mudah ditemukan</p>
        <p className="text-sm text-gray-500">*Pilih setidaknya satu kategori</p>
        <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4">
          {additionalInfo?.kategori.map((kat, index) => (
            <div key={kat._id ?? kat.title} className="flex items-center gap-2">
              <Checkbox
                id={`recipe-kat-${index}`}
                name={kat.title}
                checked={selectedCategories.includes(kat.title)}
                onChange={handleCheckboxChange}
              />
              <Label htmlFor={`recipe-kat-${index}`}>{kat.title}</Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
