import { Icon } from "@iconify/react";
import { useState, type MouseEvent } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import BlankProfile from "../../assets/blank_profile.webp";
import { api } from "../../services/api";
import { formatRecipeTime } from "../../utils/format";
import ConfirmModal from "./ConfirmModal";
import LoadingOverlay from "./LoadingOverlay";

export interface CardProps {
  id?: string;
  image?: string;
  time?: string | number;
  likes?: number | string;
  title?: string;
  creatorImage?: string;
  creatorName?: string;
  editor?: boolean;
  deletable?: boolean;
  isLoad?: boolean;
  onClick?: () => void;
  onDeleted?: () => void;
}

export default function Card({
  id,
  image,
  time,
  likes,
  title,
  creatorImage,
  creatorName,
  editor = false,
  deletable = false,
  isLoad = false,
  onClick,
  onDeleted,
}: CardProps) {
  const navigate = useNavigate();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleClick = () => {
    if (id) {
      navigate(`/recipe/${id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleEditClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (id) navigate(`/recipe/edit/${id}`);
  };

  const handleDeleteClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setConfirmDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!id) return;
    setConfirmDeleteOpen(false);
    try {
      setDeleting(true);
      await api.delete(`/recipes/${id}`);
      toast.success("Resep berhasil dihapus");
      onDeleted?.();
    } catch (error) {
      console.error(error);
      toast.error("Gagal menghapus resep");
    } finally {
      setDeleting(false);
    }
  };

  if (isLoad) {
    return (
      <div className="flex aspect-[9/10] w-full max-w-[255px] animate-pulse flex-col gap-2 overflow-hidden rounded-lg">
        <div className="h-[75%] w-full rounded-lg bg-gray-300" />
        <div className="h-[6%] w-full rounded-lg bg-gray-300" />
        <div className="flex items-center gap-3">
          <div className="aspect-square w-[15%] rounded-full bg-gray-300" />
          <div className="h-[35%] w-[50%] rounded-full bg-gray-300" />
        </div>
      </div>
    );
  }

  return (
    <>
      {deleting && <LoadingOverlay />}
      <div
        className="group w-full max-w-[255px] cursor-pointer select-none"
        onClick={onClick || handleClick}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-lg">
          <img
            src={image}
            alt={title ? `Resep ${title}` : "Foto resep"}
            loading="lazy"
            decoding="async"
            className="absolute -z-10 aspect-square w-full rounded-lg object-cover transition duration-300 ease-in-out group-hover:scale-105"
          />

          <div className="bg-accent-2 text-bg absolute top-3 left-3 flex w-fit items-center gap-1 rounded-full px-2 py-1 shadow-md">
            <Icon className="text-sm" icon="mingcute:time-line" />
            <p className="text-xs">{formatRecipeTime(time ?? 0)}</p>
          </div>

          <div className="absolute top-3 right-3 flex flex-col gap-2">
            {editor && (
              <button
                type="button"
                aria-label={`Edit resep ${title ?? ""}`.trim()}
                className="bg-bg text-primary flex aspect-square w-9 items-center justify-center rounded-full p-1 shadow-md transition-none hover:bg-gray-200 lg:w-10"
                onClick={handleEditClick}
              >
                <Icon
                  className="text-lg"
                  icon="material-symbols:edit-outline"
                />
              </button>
            )}
            {deletable && (
              <button
                type="button"
                aria-label={`Hapus resep ${title ?? ""}`.trim()}
                className="bg-accent-1 text-bg flex aspect-square w-9 items-center justify-center rounded-full p-1 shadow-md transition-opacity duration-200 group-hover:visible group-hover:opacity-100 hover:bg-red-500 lg:invisible lg:w-10 lg:opacity-0"
                onClick={handleDeleteClick}
              >
                <Icon
                  className="text-lg"
                  icon="material-symbols:delete-outline"
                />
              </button>
            )}
          </div>

          <div className="bg-bg text-primary absolute right-3 bottom-3 flex w-fit items-center gap-1 rounded-full px-2 py-1 shadow-lg">
            <Icon icon="icon-park-outline:like" />
            <p className="text-sm font-medium">{likes}</p>
          </div>
        </div>

        <div className="mt-2 flex w-full flex-col gap-2">
          <h3 className="line-clamp-2 max-w-[255px] leading-tight font-medium md:font-semibold">
            {title}
          </h3>

          <div className="flex items-center gap-2">
            <img
              className="aspect-square w-8 rounded-full object-cover"
              src={creatorImage || BlankProfile}
              alt={creatorName ? `Foto ${creatorName}` : "Foto kreator"}
            />
            <p className="text-accent-1/80 line-clamp-1 md:font-medium">
              {creatorName || "Creator"}
            </p>
          </div>
        </div>
      </div>

      {deletable && confirmDeleteOpen && (
        <ConfirmModal
          show={confirmDeleteOpen}
          title="Hapus Resep?"
          description={`Yakin ingin menghapus "${title ?? "resep ini"}"?`}
          confirmLabel="Hapus"
          onClose={() => setConfirmDeleteOpen(false)}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </>
  );
}
