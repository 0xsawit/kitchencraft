import { describe, expect, it } from "vitest";
import {
  buildRecipeFormData,
  EMPTY_RECIPE_DRAFT,
  ingredientToString,
  minutesToTime,
  parseIngredients,
  validateIngredient,
  validateRecipeDraft,
  type RecipeDraft,
} from "./recipeForm";

describe("recipeForm utilities", () => {
  it("converts total minutes into hours and remaining minutes", () => {
    expect(minutesToTime(0)).toEqual({ jam: 0, menit: 0 });
    expect(minutesToTime(45)).toEqual({ jam: 0, menit: 45 });
    expect(minutesToTime(125)).toEqual({ jam: 2, menit: 5 });
    expect(minutesToTime(-10)).toEqual({ jam: 0, menit: 0 });
  });

  it("formats and parses ingredients round-trip", () => {
    const formatted = [
      ingredientToString({
        jumlah: "2",
        jumlah_dec: "0",
        unit: "sdm",
        bahan: "Kecap Manis",
      }),
      ingredientToString({
        jumlah: "0",
        jumlah_dec: "1/2",
        unit: "sdt",
        bahan: "Garam",
      }),
      ingredientToString({
        jumlah: "1",
        jumlah_dec: "1/2",
        unit: "kg",
        bahan: "Ayam Potong",
      }),
      ingredientToString({
        jumlah: "5",
        jumlah_dec: "1/2",
        unit: "secukupnya",
        bahan: "Minyak Goreng",
      }),
    ];

    expect(formatted).toEqual([
      "2 sdm Kecap Manis",
      "1/2 sdt Garam",
      "1 1/2 kg Ayam Potong",
      "secukupnya Minyak Goreng",
    ]);

    expect(parseIngredients(formatted)).toEqual([
      { jumlah: "2", jumlah_dec: "0", unit: "sdm", bahan: "Kecap Manis" },
      { jumlah: "0", jumlah_dec: "1/2", unit: "sdt", bahan: "Garam" },
      { jumlah: "1", jumlah_dec: "1/2", unit: "kg", bahan: "Ayam Potong" },
      {
        jumlah: "0",
        jumlah_dec: "0",
        unit: "secukupnya",
        bahan: "Minyak Goreng",
      },
    ]);
  });

  it("validates ingredients before adding or saving", () => {
    expect(
      validateIngredient({
        bahan: "",
        unit: "sdm",
        jumlah: "1",
        jumlah_dec: "0",
      }),
    ).toBe("Mohon masukan nama bahan!");
    expect(
      validateIngredient({
        bahan: "Gula",
        unit: "--pilih--",
        jumlah: "1",
        jumlah_dec: "0",
      }),
    ).toContain("Unit");
    expect(
      validateIngredient({
        bahan: "Gula",
        unit: "sdm",
        jumlah: "0",
        jumlah_dec: "0",
      }),
    ).toBe("Mohon masukan jumlah bahan!");
    expect(
      validateIngredient({
        bahan: "Garam",
        unit: "secukupnya",
        jumlah: "0",
        jumlah_dec: "0",
      }),
    ).toBeNull();
    expect(
      validateIngredient({
        bahan: "Gula",
        unit: "sdt",
        jumlah: "0",
        jumlah_dec: "1/2",
      }),
    ).toBeNull();
  });

  it("validates recipe draft for create and edit modes", () => {
    const file = new File(["img"], "nasi.png", { type: "image/png" });
    const baseDraft: RecipeDraft = {
      title: "Nasi Goreng",
      image: { file: null, url: "https://cdn.example.com/nasi.png" },
      description: "Enak dan praktis",
      totalTime: 25,
      ingredients: [
        { jumlah: "2", jumlah_dec: "0", unit: "piring", bahan: "Nasi" },
      ],
      video: "",
      steps: [
        { description: "Panaskan minyak", image: { file: null, url: null } },
      ],
      categories: ["Makanan Berat"],
    };

    expect(validateRecipeDraft(EMPTY_RECIPE_DRAFT, "create")).toBe(
      "Nama Resep belum terisi!",
    );
    expect(validateRecipeDraft(baseDraft, "create")).toBe(
      "Foto Resep belum terisi!",
    );
    expect(validateRecipeDraft(baseDraft, "edit")).toBeNull();
    expect(
      validateRecipeDraft(
        { ...baseDraft, image: { file, url: "data:image/png;base64,abc" } },
        "create",
      ),
    ).toBeNull();
  });

  it("builds FormData while preserving remote step URLs on edit", () => {
    const newStepFile = new File(["step"], "step.png", { type: "image/png" });
    const draft: RecipeDraft = {
      title: "  Soto Ayam  ",
      image: { file: null, url: "https://cdn.example.com/main.png" },
      description: "Segar dan gurih",
      totalTime: 45,
      ingredients: [
        { jumlah: "1", jumlah_dec: "0", unit: "kg", bahan: "Ayam" },
      ],
      video: "https://youtu.be/abc123",
      steps: [
        {
          description: "Rebus ayam",
          image: { file: null, url: "https://cdn.example.com/step-0.png" },
        },
        {
          description: "Tumis bumbu",
          image: { file: newStepFile, url: "data:image/png;base64,xyz" },
        },
      ],
      categories: ["Berkuah"],
    };

    const formData = buildRecipeFormData(draft);
    expect(formData.get("title")).toBe("Soto Ayam");
    expect(formData.get("image")).toBeNull();
    expect(formData.get("totalTime")).toBe("45");
    expect(formData.getAll("ingredients")).toEqual(["1 kg Ayam"]);
    expect(formData.getAll("categories")).toEqual(["Berkuah"]);
    expect(JSON.parse(String(formData.get("steps")))).toEqual([
      {
        description: "Rebus ayam",
        image: "https://cdn.example.com/step-0.png",
      },
      { description: "Tumis bumbu", image: "" },
    ]);
    expect(formData.getAll("stepImages")).toEqual([newStepFile]);
  });
});
