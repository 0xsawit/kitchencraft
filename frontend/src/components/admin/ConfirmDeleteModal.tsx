import ConfirmModal, { type ConfirmModalProps } from "../common/ConfirmModal";

type ConfirmDeleteModalProps = Omit<
  ConfirmModalProps,
  "cancelLabel" | "showCancel"
> & {
  title: string;
};

export default function ConfirmDeleteModal({
  confirmLabel = "Hapus",
  ...props
}: ConfirmDeleteModalProps) {
  return (
    <ConfirmModal
      {...props}
      confirmLabel={confirmLabel}
      cancelLabel="Batal"
      showCancel
    />
  );
}
