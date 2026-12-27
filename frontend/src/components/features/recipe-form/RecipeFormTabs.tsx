const TAB_LABELS = ["Dasar", "Bahan", "Langkah", "Tambahan"] as const;

interface RecipeFormTabsProps {
  activeTab: number;
  onChangeTab: (tab: number) => void;
}

export default function RecipeFormTabs({
  activeTab,
  onChangeTab,
}: RecipeFormTabsProps) {
  return (
    <header className="mx-auto grid h-fit w-full max-w-[1080px] grid-cols-2 gap-x-2 gap-y-5 pt-5 select-none sm:h-16 sm:grid-cols-4 sm:gap-y-0 sm:border-b sm:pt-0">
      {TAB_LABELS.map((label, index) => (
        <button
          key={label}
          type="button"
          onClick={() => onChangeTab(index)}
          className={`box-border flex cursor-pointer items-end justify-center border-b pb-4 hover:border-b-2 ${activeTab >= index ? "border-accent-2 border-b-2" : ""}`}
        >
          <span>{label}</span>
        </button>
      ))}
    </header>
  );
}
