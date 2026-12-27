import { Modal, ModalBody, ModalHeader } from "flowbite-react";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

export type AuthModalMode = "login" | "register" | null;

interface AuthModalProps {
  mode: AuthModalMode;
  onModeChange: (mode: AuthModalMode) => void;
}

export default function AuthModal({ mode, onModeChange }: AuthModalProps) {
  if (!mode) return null;

  return (
    <Modal
      show
      size="md"
      popup
      dismissible
      onClose={() => onModeChange(null)}
      className="shadow-sm"
    >
      <ModalHeader>
        {mode === "register" && (
          <span className="m-4 block font-semibold">Buat Akun Baru.</span>
        )}
      </ModalHeader>
      <ModalBody
        className={mode === "register" ? "max-h-[80vh] overflow-y-auto" : ""}
      >
        {mode === "login" ? (
          <LoginForm
            onSuccess={() => onModeChange(null)}
            onSwitchToRegister={() => onModeChange("register")}
          />
        ) : (
          <RegisterForm onSwitchToLogin={() => onModeChange("login")} />
        )}
      </ModalBody>
    </Modal>
  );
}
