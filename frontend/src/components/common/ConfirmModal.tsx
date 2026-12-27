import { Icon } from "@iconify/react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
import RoundedButton from "./RoundedButton";

export interface ConfirmModalProps {
  show: boolean;
  title?: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  showCancel?: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmModal({
  show,
  title,
  description,
  confirmLabel = "Oke",
  cancelLabel = "Batal",
  showCancel = true,
  loading = false,
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  if (!show) return null;

  return (
    <Modal
      show={show}
      size="md"
      popup
      dismissible={!loading}
      onClose={() => {
        if (!loading) onClose();
      }}
    >
      <ModalHeader />
      <ModalBody>
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="bg-accent-1/10 text-accent-1 flex h-12 w-12 items-center justify-center rounded-full">
            <Icon icon="mdi:alert-circle-outline" width={28} />
          </div>
          {title && (
            <h3 className="text-primary text-lg font-semibold">{title}</h3>
          )}
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </ModalBody>
      <ModalFooter className="justify-center gap-3 border-t-0 pt-0">
        {showCancel && (
          <RoundedButton
            name={cancelLabel}
            btnStroke
            disabled={loading}
            onClick={onClose}
            className="px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          />
        )}
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="bg-accent-1 text-bg hover:bg-accent-1/90 flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Icon icon="svg-spinners:180-ring-with-bg" width={16} />}
          {confirmLabel}
        </button>
      </ModalFooter>
    </Modal>
  );
}
