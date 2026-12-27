import { Icon } from "@iconify/react";

interface LoadingOverlayProps {
  message?: string;
  blur?: boolean;
}

export default function LoadingOverlay({
  message = "Loading...",
  blur = false,
}: LoadingOverlayProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`bg-primary/50 fixed inset-0 z-50 flex items-center justify-center ${blur ? "backdrop-blur-lg" : ""}`}
    >
      <div className="bg-bg flex h-40 w-40 flex-col items-center justify-center gap-2 rounded-sm font-medium shadow-md">
        <Icon icon="svg-spinners:180-ring-with-bg" width={40} />
        <p>{message}</p>
      </div>
    </div>
  );
}
