import { Icon } from "@iconify/react";
import type { Recipe } from "../../types/api";
import Card from "./Card";

interface RecipeGridProps {
  recipes: Recipe[];
  loading?: boolean;
  skeletonCount?: number;
  emptyMessage?: string;
  emptyHint?: string;
  gridClassName?: string;
  fallbackCreatorName?: string;
  fallbackCreatorImage?: string;
  editor?: boolean;
  deletable?: boolean;
  onReload?: () => void;
}

const DEFAULT_GRID_CLASS =
  "mx-auto mt-2 grid w-full grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4";

export default function RecipeGrid({
  recipes,
  loading = false,
  skeletonCount = 8,
  emptyMessage,
  emptyHint,
  gridClassName = DEFAULT_GRID_CLASS,
  fallbackCreatorName,
  fallbackCreatorImage,
  editor = false,
  deletable = false,
  onReload,
}: RecipeGridProps) {
  if (loading) {
    return (
      <div className={gridClassName}>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <Card key={index} isLoad />
        ))}
      </div>
    );
  }

  if (recipes.length === 0 && emptyMessage) {
    return (
      <div className="mt-16 mb-4 flex w-full flex-col items-center justify-center gap-2 text-gray-400">
        <Icon icon="hugeicons:album-not-found-01" width={50} />
        <p className="text-lg font-medium">{emptyMessage}</p>
        {emptyHint && <p className="text-sm">{emptyHint}</p>}
      </div>
    );
  }

  return (
    <div className={gridClassName}>
      {recipes.map((recipe) => (
        <Card
          key={recipe._id}
          id={recipe._id}
          title={recipe.title}
          image={recipe.image}
          time={recipe.totalTime}
          likes={recipe.likeCount}
          creatorName={recipe.author?.fullName || fallbackCreatorName}
          creatorImage={recipe.author?.image || fallbackCreatorImage}
          editor={editor}
          deletable={deletable}
          onDeleted={onReload}
        />
      ))}
    </div>
  );
}
