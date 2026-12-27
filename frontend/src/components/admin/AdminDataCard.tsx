import { Icon } from "@iconify/react";
import type { ReactNode } from "react";
import RoundedButton from "../common/RoundedButton";

interface AdminDataCardProps {
  loading: boolean;
  loadingMessage: string;
  error?: string | null;
  errorIcon?: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
}

export default function AdminDataCard({
  loading,
  loadingMessage,
  error,
  errorIcon = "mdi:alert-circle-outline",
  actionLabel = "Coba Lagi",
  onAction,
  children,
}: AdminDataCardProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white py-16 text-gray-500 shadow-xs">
        <Icon icon="svg-spinners:180-ring-with-bg" width={36} />
        <p className="text-sm font-medium">{loadingMessage}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white px-6 py-16 text-center shadow-xs">
        <Icon icon={errorIcon} width={40} className="text-accent-1" />
        <p className="text-primary font-medium">{error}</p>
        {onAction && (
          <RoundedButton
            name={actionLabel}
            onClick={onAction}
            className="mt-1 text-sm"
          />
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs">
      {children}
    </div>
  );
}
