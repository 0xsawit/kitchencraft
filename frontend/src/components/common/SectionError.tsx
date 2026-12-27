import { Icon } from "@iconify/react";
import RoundedButton from "./RoundedButton";

interface SectionErrorProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export default function SectionError({
  message,
  onRetry,
  className = "",
}: SectionErrorProps) {
  return (
    <div
      className={`my-6 flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-6 py-10 text-center ${className}`}
    >
      <Icon
        icon="mdi:alert-circle-outline"
        width={38}
        className="text-accent-1"
      />
      <p className="text-primary text-sm font-medium">{message}</p>
      {onRetry && (
        <RoundedButton
          name="Coba Lagi"
          onClick={onRetry}
          className="mt-1 text-sm"
        />
      )}
    </div>
  );
}
