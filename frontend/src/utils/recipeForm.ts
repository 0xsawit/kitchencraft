import type { Recipe } from "../types/api";

export interface IngredientDraft {
  bahan: string;
  unit: string;
  jumlah: string;
  jumlah_dec: string;
}

export interface ImageDraft {
  file: File | null;
  url: string | null;
}

export interface StepDraft {
  description: string;
  image: ImageDraft;
}

export interface RecipeDraft {
  title: string;
  image: ImageDraft;
  description: string;
  totalTime: number;
  ingredients: IngredientDraft[];
  video: string;
  steps: StepDraft[];
  categories: string[];
}

export const TIME_HOURS = Array.from({ length: 25 }, (_, index) => index);
export const TIME_MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export const INGREDIENT_FRACTIONS = ["0", "1/2", "1/3", "1/4", "1/8", "3/4"];
export const INGREDIENT_UNITS = [
  "--pilih--",
  "sdt",
  "sdm",
  "kg",
  "g",
  "mg",
  "liter",
  "ml",
  "gelas",
  "piring",
  "butir",
  "siung",
  "batang",
  "buah",
  "potong",
  "secukupnya",
];

export const EMPTY_INGREDIENT: IngredientDraft = {
  bahan: "",
  unit: "",
  jumlah: "0",
  jumlah_dec: "0",
};

export const EMPTY_STEP: StepDraft = {
  description: "",
  image: { file: null, url: null },
};

export const EMPTY_RECIPE_DRAFT: RecipeDraft = {
  title: "",
  image: { file: null, url: null },
  description: "",
  totalTime: 0,
  ingredients: [],
  video: "",
  steps: [],
  categories: [],
};

export function minutesToTime(totalMinutes: number): {
  jam: number;
  menit: number;
} {
  const safeMinutes = Math.max(0, Math.floor(totalMinutes));
  return {
    jam: Math.floor(safeMinutes / 60),
    menit: safeMinutes % 60,
  };
}

export function ingredientToString(ingredient: IngredientDraft): string {
  if (ingredient.unit === "secukupnya") {
    return `secukupnya ${ingredient.bahan.trim()}`.trim();
  }
  const parts = [
    Number.parseInt(ingredient.jumlah, 10) > 0 ? ingredient.jumlah.trim() : "",
    ingredient.jumlah_dec && ingredient.jumlah_dec !== "0"
      ? ingredient.jumlah_dec.trim()
      : "",
    ingredient.unit.trim(),
    ingredient.bahan.trim(),
  ].filter(Boolean);

  return parts.join(" ");
}

const INGREDIENT_REGEX =
  /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+)?\s*(secukupnya|[a-zA-Z]+)\s+(.*)$/;

export function parseIngredients(ingredients: string[]): IngredientDraft[] {
  return ingredients.map((item) => {
    const match = item.trim().match(INGREDIENT_REGEX);
    if (!match) {
      return {
        jumlah: "0",
        jumlah_dec: "0",
        unit: "secukupnya",
        bahan: item.trim(),
      };
    }

    let jumlah = match[1] || "0";
    let jumlah_dec = "0";

    if (jumlah.includes(" ")) {
      const [whole, fraction] = jumlah.split(/\s+/);
      jumlah = whole;
      jumlah_dec = fraction;
    } else if (jumlah.includes("/")) {
      jumlah_dec = jumlah;
      jumlah = "0";
    }

    return {
      jumlah,
      jumlah_dec,
      unit: match[2].trim(),
      bahan: match[3].trim(),
    };
  });
}

export function validateIngredient(ingredient: IngredientDraft): string | null {
  if (!ingredient.bahan.trim()) {
    return "Mohon masukan nama bahan!";
  }
  if (!ingredient.unit || ingredient.unit === INGREDIENT_UNITS[0]) {
    return 'Mohon pilih salah satu Unit, atau pilih Unit "secukupnya" jika jumlah tidak ditentukan';
  }
  if (ingredient.unit !== "secukupnya") {
    const whole = Number(ingredient.jumlah);
    const hasFraction =
      Boolean(ingredient.jumlah_dec) && ingredient.jumlah_dec !== "0";
    if ((!whole || whole <= 0) && !hasFraction) {
      return "Mohon masukan jumlah bahan!";
    }
  }
  return null;
}

export function validateRecipeDraft(
  draft: RecipeDraft,
  mode: "create" | "edit",
): string | null {
  if (!draft.title.trim()) return "Nama Resep belum terisi!";
  if (mode === "create" && !draft.image.file) return "Foto Resep belum terisi!";
  if (mode === "edit" && !draft.image.file && !draft.image.url) {
    return "Foto Resep belum terisi!";
  }
  if (!draft.description.trim()) return "Deskripsi Resep belum terisi!";
  if (!draft.totalTime || draft.totalTime <= 0) {
    return "Waktu Memasak belum terisi!";
  }
  if (draft.ingredients.length === 0) return "Bahan-bahan masih kosong!";
  if (draft.steps.length === 0) return "Langkah-langkah masih kosong!";
  if (draft.categories.length === 0) return "Pilih kategori setidaknya satu!";
  return null;
}

export function recipeToDraft(recipe: Recipe): RecipeDraft {
  return {
    title: recipe.title,
    image: { file: null, url: recipe.image || null },
    description: recipe.description,
    totalTime: Number(recipe.totalTime) || 0,
    ingredients: parseIngredients(recipe.ingredients),
    video: recipe.video || "",
    steps: recipe.steps.map((step) => ({
      description: step.description,
      image: { file: null, url: step.image || null },
    })),
    categories: recipe.categories,
  };
}

function isRemoteHttpUrl(value: string | null): value is string {
  if (!value) return false;
  return value.startsWith("http://") || value.startsWith("https://");
}

export function buildRecipeFormData(draft: RecipeDraft): FormData {
  const data = new FormData();
  data.append("title", draft.title.trim());
  if (draft.image.file) {
    data.append("image", draft.image.file);
  }
  data.append("description", draft.description.trim());
  data.append("totalTime", String(draft.totalTime));
  draft.ingredients
    .map(ingredientToString)
    .forEach((item) => data.append("ingredients", item));
  data.append("video", draft.video.trim());

  const serializedSteps = draft.steps.map((step) => ({
    description: step.description.trim(),
    image: step.image.file
      ? ""
      : isRemoteHttpUrl(step.image.url)
        ? step.image.url
        : "",
  }));
  data.append("steps", JSON.stringify(serializedSteps));

  draft.steps.forEach((step) => {
    if (step.image.file) {
      data.append("stepImages", step.image.file);
    }
  });

  draft.categories.forEach((category) => {
    data.append("categories", category);
  });

  return data;
}
