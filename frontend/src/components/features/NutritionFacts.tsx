import type { Nutrient, Nutrition } from "../../types/api";

interface NutritionFactsProps {
  nutrition?: Nutrition | null;
  showDisclaimer?: boolean;
  headingClassName?: string;
}

function formatNutrient(nutrient?: Nutrient): string {
  if (!nutrient) return "-";
  return `${nutrient.amount} ${nutrient.unit}`;
}

export default function NutritionFacts({
  nutrition,
  showDisclaimer = false,
  headingClassName = "mb-4 font-semibold",
}: NutritionFactsProps) {
  if (nutrition?.calories === undefined) return null;

  const items = [
    { label: "Energi Total", value: `${nutrition.calories} kkal` },
    { label: "Lemak Total", value: formatNutrient(nutrition.totalFat) },
    { label: "Lemak Jenuh", value: formatNutrient(nutrition.saturatedFat) },
    { label: "Protein", value: formatNutrient(nutrition.protein) },
    { label: "Karbohidrat", value: formatNutrient(nutrition.carbohydrates) },
    { label: "Gula", value: formatNutrient(nutrition.sugar) },
    { label: "Garam", value: formatNutrient(nutrition.sodium) },
  ];

  return (
    <section>
      <h2 className={headingClassName}>Informasi Nilai Gizi</h2>
      <div className="grid w-full grid-cols-2 items-start gap-4 rounded-sm border border-gray-300 bg-gray-100 px-6 py-4 sm:grid-cols-4 lg:grid-cols-7">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center text-center"
          >
            <p className="text-xs text-gray-600 sm:text-sm">{item.label}</p>
            <p className="text-primary mt-0.5 text-sm font-semibold">
              {item.value}
            </p>
          </div>
        ))}
      </div>
      {showDisclaimer && (
        <p className="mt-2 text-xs text-gray-500 italic">
          *Nilai gizi yang ditampilkan merupakan perkiraan dan mungkin tidak
          sepenuhnya akurat.
        </p>
      )}
    </section>
  );
}
