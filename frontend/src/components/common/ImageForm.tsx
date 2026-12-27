import type { ChangeEvent, InputHTMLAttributes, Ref } from "react";

interface ImageFormProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "type"
> {
  id: string;
  label?: string;
  ref?: Ref<HTMLInputElement>;
  onChange: (file: File | null, previewUrl: string | null) => void;
}

export default function ImageForm({
  id,
  name,
  label,
  ref,
  onChange,
  ...props
}: ImageFormProps) {
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const previewUrl =
        typeof reader.result === "string" ? reader.result : null;
      onChange(file, previewUrl);
    };
    reader.readAsDataURL(file);
    event.currentTarget.value = "";
  };

  return (
    <div>
      {label && (
        <label className="text-primary" htmlFor={id}>
          {label}
        </label>
      )}
      <input
        {...props}
        ref={ref}
        id={id}
        name={name}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />
    </div>
  );
}
