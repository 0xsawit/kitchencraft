import {
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Radio,
  Textarea,
} from "flowbite-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { api } from "../../services/api";
import LoadingOverlay from "../common/LoadingOverlay";

const REPORT_REASONS = [
  {
    reason: "spam",
    detail:
      "Resep ini adalah spam atau berisi konten promosi yang tidak relevan.",
    title: "Spam",
  },
  {
    reason: "konten-tidak-pantas",
    detail: "Resep ini berisi konten yang tidak pantas atau ofensif.",
    title: "Konten Tidak Pantas",
  },
  {
    reason: "informasi-salah",
    detail: "Resep ini mengandung informasi yang salah atau menyesatkan.",
    title: "Informasi Salah",
  },
  {
    reason: "resep-tidak-lengkap",
    detail: "Resep ini tidak lengkap atau informasi pentingnya hilang.",
    title: "Resep Tidak Lengkap",
  },
  {
    reason: "tindakan-kekerasan-atau-berbahaya",
    detail: "Resep ini mengandung saran yang berbahaya atau tidak aman.",
    title: "Tindakan Kekerasan atau Berbahaya",
  },
  {
    reason: "lainnya",
    detail: "",
    title: "Lainnya",
  },
] as const;

interface ReportRecipeModalProps {
  open: boolean;
  onClose: () => void;
  isLogged: boolean | null;
  recipeId: string;
}

export default function ReportRecipeModal({
  open,
  onClose,
  isLogged,
  recipeId,
}: ReportRecipeModalProps) {
  const [report, setReport] = useState({ reason: "", detail: "" });
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setReport({ reason: "", detail: "" });
    onClose();
  };

  const handleSubmit = async () => {
    if (!report.reason) {
      toast.error("Pilih alasan terlebih dahulu");
      return;
    }
    if (report.reason === "lainnya" && !report.detail.trim()) {
      toast.error("Jelaskan alasan anda");
      return;
    }
    if (!isLogged) {
      toast.error("Silahkan Login terlebih dahulu untuk melaporkan resep");
      return;
    }

    try {
      setLoading(true);
      await api.post(`/recipes/${recipeId}/report`, {
        reason: report.reason,
        description: report.detail.trim(),
      });
      toast.success("Resep berhasil dilaporkan");
      handleClose();
    } catch {
      toast.error("Gagal melaporkan resep");
    } finally {
      setLoading(false);
    }
  };

  if (!open && !loading) return null;

  return (
    <>
      {loading && <LoadingOverlay />}
      <Modal show={open && !loading} dismissible onClose={handleClose}>
        <ModalHeader className="mx-4 mt-3">Laporkan Resep</ModalHeader>
        <ModalBody className="mx-4">
          <form className="flex max-w-md flex-col gap-4">
            <p className="font-medium">
              Pilih alasan untuk melaporkan resep ini:
            </p>
            {REPORT_REASONS.map((item) => (
              <div key={item.reason} className="flex items-start gap-2">
                <Radio
                  className="mt-1"
                  id={`report-${item.reason}`}
                  name="report_reason"
                  value={item.reason}
                  checked={report.reason === item.reason}
                  onChange={() =>
                    setReport({ reason: item.reason, detail: item.detail })
                  }
                />
                <Label htmlFor={`report-${item.reason}`}>
                  <p className="text-[16px]">{item.title}</p>
                  {item.detail && (
                    <p className="mt-1 font-normal text-gray-400">
                      {item.detail}
                    </p>
                  )}
                </Label>
              </div>
            ))}
            {report.reason === "lainnya" && (
              <Textarea
                id="report-details"
                name="report_details"
                placeholder="Jika memilih 'Lainnya', mohon jelaskan"
                value={report.detail}
                onChange={(event) =>
                  setReport({ reason: "lainnya", detail: event.target.value })
                }
              />
            )}
          </form>
        </ModalBody>
        <ModalFooter className="mx-4 flex justify-end gap-4">
          <button type="button" onClick={handleClose}>
            Batal
          </button>
          <button
            type="button"
            className="bg-primary text-bg h-10 rounded-full px-4"
            onClick={() => void handleSubmit()}
          >
            Kirim
          </button>
        </ModalFooter>
      </Modal>
    </>
  );
}
