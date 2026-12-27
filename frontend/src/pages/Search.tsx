import { Icon } from "@iconify/react";
import {
  Checkbox,
  Label,
  Pagination,
  Sidebar,
  SidebarCollapse,
  SidebarItem,
  SidebarItemGroup,
  SidebarItems,
} from "flowbite-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from "react";
import { toast } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router";
import InputWbtn from "../components/common/InputWbtn";
import RecipeGrid from "../components/common/RecipeGrid";
import SectionError from "../components/common/SectionError";
import { useAdditionalInfo } from "../context/additionalInfoContext";
import { api } from "../services/api";
import type { RecipesResponse } from "../types/api";

interface ParsedSearchParams {
  recipe: string;
  category: string[];
  ingredients: string[];
  page: number;
}

function parseSearchParams(search: string): ParsedSearchParams {
  const urlSearchParams = new URLSearchParams(search);
  const categoryParam = urlSearchParams.get("category") ?? "";
  const ingredientsParam = urlSearchParams.get("ingredients") ?? "";

  return {
    recipe: urlSearchParams.get("recipe") ?? "",
    category: categoryParam
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    ingredients: ingredientsParam
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    page: Number(urlSearchParams.get("page")) || 1,
  };
}

function buildSearchEndpoint(search: string): string {
  const incoming = new URLSearchParams(search);
  const outgoing = new URLSearchParams();

  incoming.forEach((value, key) => {
    if (!value.trim()) return;
    if (key === "recipe") {
      outgoing.set("search", value);
    } else {
      outgoing.set(key, value);
    }
  });
  outgoing.set("limit", "12");

  return `/recipes?${outgoing.toString()}`;
}

export default function Search() {
  const location = useLocation();
  const params = useMemo(
    () => parseSearchParams(location.search),
    [location.search],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="mx-auto box-border flex min-h-svh w-full max-w-[1080px] min-w-[360px] flex-col gap-5 px-5 py-24 md:flex-row lg:mx-auto lg:px-0">
      <SidebarFilter key={location.search} params={params} />
      <section className="mt-4 w-full">
        <header className="mb-6 flex flex-col gap-4">
          <h1 className="text-primary line-clamp-1 w-full font-medium">
            {`Menampilkan Hasil Pencarian "${params.recipe || "All"}"`}
          </h1>
          <div className="flex flex-wrap gap-2">
            {params.category.map((category) => (
              <span
                key={`cat-${category}`}
                className="bg-bg text-primary inline-block rounded-full border border-gray-400 px-3 py-1 text-xs font-medium"
              >
                {category}
              </span>
            ))}
            {params.ingredients.map((ingredient) => (
              <span
                key={`ing-${ingredient}`}
                className="bg-bg text-primary inline-block rounded-full border border-gray-400 px-3 py-1 text-xs font-medium"
              >
                {ingredient}
              </span>
            ))}
          </div>
        </header>
        <ResultSearch
          key={location.search}
          search={location.search}
          page={params.page}
        />
      </section>
    </main>
  );
}

function ResultSearch({ search, page }: { search: string; page: number }) {
  const [resultSearch, setResultSearch] = useState<RecipesResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const endpoint = useMemo(() => buildSearchEndpoint(search), [search]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((count) => count + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get<RecipesResponse>(endpoint)
      .then((data) => {
        if (cancelled) return;
        setResultSearch(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error(err);
        setError("Terjadi kesalahan saat memuat data");
        toast.error("Terjadi kesalahan saat memuat data");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint, reloadKey]);

  if (error) {
    return <SectionError message={error} onRetry={retry} />;
  }

  const recipes = resultSearch?.recipes ?? [];
  const totalPages = resultSearch?.pagination.totalPages ?? 0;

  return (
    <>
      <RecipeGrid
        recipes={recipes}
        loading={loading}
        skeletonCount={9}
        emptyMessage="Resep tidak ditemukan"
        emptyHint="Coba gunakan kata kunci lain"
        gridClassName="mx-auto mt-2 grid w-full grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3"
      />
      {!loading && recipes.length > 0 && totalPages > 0 && (
        <SearchPagination page={page} totalPages={totalPages} search={search} />
      )}
    </>
  );
}

function SearchPagination({
  page,
  totalPages,
  search,
}: {
  page: number;
  totalPages: number;
  search: string;
}) {
  const navigate = useNavigate();

  const onPageChange = (nextPage: number) => {
    const urlSearchParams = new URLSearchParams(search);
    urlSearchParams.set("page", String(nextPage));
    navigate(`/search?${urlSearchParams.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-4 overflow-x-auto">
      <Pagination
        layout="navigation"
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        showIcons
      />
      <div className="flex items-center gap-4">
        <p className="text-sm text-gray-500">
          Halaman saat ini <strong>{page}</strong>
        </p>
        <p className="text-sm text-gray-500">-</p>
        <p className="text-sm text-gray-400">
          Total Halaman <strong>{totalPages}</strong>
        </p>
      </div>
    </div>
  );
}

function SidebarFilter({ params }: { params: ParsedSearchParams }) {
  const navigate = useNavigate();
  const { additionalInfo } = useAdditionalInfo();
  const [ingredients, setIngredients] = useState<string[]>(
    () => params.ingredients,
  );
  const [checkedCategories, setCheckedCategories] = useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(params.category.map((category) => [category, true])),
  );
  const [toggleFilter, setToggleFilter] = useState(false);

  const handleCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    setCheckedCategories((prev) => ({ ...prev, [name]: checked }));
  };

  const handleAddIngredient = (bahan: string) => {
    const trimmed = bahan.trim();
    if (!trimmed) return;
    setIngredients((prev) =>
      prev.includes(trimmed) ? prev : [...prev, trimmed],
    );
  };

  const handleRemoveIngredient = (bahan: string) => {
    setIngredients((prev) => prev.filter((item) => item !== bahan));
  };

  const applyFilter = () => {
    const selectedCategories = Object.keys(checkedCategories).filter(
      (category) => checkedCategories[category],
    );
    const query = new URLSearchParams({ page: "1" });
    if (params.recipe) query.set("recipe", params.recipe);
    if (selectedCategories.length > 0) {
      query.set("category", selectedCategories.join(","));
    }
    if (ingredients.length > 0) {
      query.set("ingredients", ingredients.join(","));
    }

    navigate(`/search?${query.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleFilter = (event: MouseEvent) => {
    event.stopPropagation();
    if (window.innerWidth < 768) {
      setToggleFilter((current) => !current);
    }
  };

  const mobileVisibilityClass = toggleFilter ? "block" : "hidden";

  return (
    <Sidebar
      aria-label="sidebar-filter"
      className="text-primary mt-4 w-full rounded-lg border border-gray-300 bg-gray-100 shadow-sm select-none md:h-fit md:max-w-[255px]"
    >
      <SidebarItems>
        <SidebarItemGroup
          onClick={handleToggleFilter}
          className="m-0 cursor-pointer border-none p-0 md:cursor-default"
        >
          <SidebarItem className="justify-start hover:bg-gray-200 md:hover:bg-gray-100">
            <div className="flex items-center gap-2">
              <Icon className="text-primary" icon="uil:filter" width={22} />
              <span className="font-semibold">Filter</span>
              <Icon
                className="text-primary ml-auto md:hidden"
                icon="mingcute:down-fill"
                width={19}
              />
            </div>
          </SidebarItem>
        </SidebarItemGroup>

        <hr
          className={`my-2 ${mobileVisibilityClass} border border-gray-200 md:block`}
        />

        <SidebarItemGroup
          className={`m-0 ${mobileVisibilityClass} border-none p-0 md:block`}
        >
          <SidebarCollapse
            className="gap-4 font-medium hover:bg-gray-200"
            label="Berdasarkan Kategori"
          >
            {additionalInfo?.kategori.map((kat, index) => (
              <SidebarItem
                key={kat._id ?? kat.title}
                className="ml-2 justify-start"
              >
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`filter-kat-${index}`}
                    name={kat.title}
                    checked={Boolean(checkedCategories[kat.title])}
                    onChange={handleCheckboxChange}
                  />
                  <Label htmlFor={`filter-kat-${index}`}>{kat.title}</Label>
                </div>
              </SidebarItem>
            ))}
          </SidebarCollapse>
        </SidebarItemGroup>

        <hr
          className={`my-2 ${mobileVisibilityClass} border border-gray-200 md:block`}
        />

        <SidebarItemGroup
          className={`m-0 ${mobileVisibilityClass} border-none p-0 md:block`}
        >
          <SidebarItem className="justify-start">
            <div className="flex flex-col gap-4">
              <p className="font-medium">Berdasarkan Bahan</p>
              <IngredientAutocomplete
                data={additionalInfo?.bahan ?? []}
                onAdd={handleAddIngredient}
              />
              <div className="flex flex-col gap-2">
                {ingredients.map((bahan) => (
                  <div
                    key={bahan}
                    className="flex justify-between gap-2 border px-2 py-1"
                  >
                    <span className="line-clamp-1 max-w-full">{bahan}</span>
                    <button
                      type="button"
                      aria-label={`Hapus bahan ${bahan}`}
                      onClick={() => handleRemoveIngredient(bahan)}
                    >
                      <Icon icon="iconoir:cancel" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </SidebarItem>
        </SidebarItemGroup>

        <hr
          className={`my-2 ${mobileVisibilityClass} border border-gray-200 md:block`}
        />

        <SidebarItemGroup
          className={`m-0 ${mobileVisibilityClass} border-none p-0 md:block`}
        >
          <SidebarItem>
            <button
              type="button"
              className="bg-primary text-bg hover:bg-primary/90 rounded-full border border-gray-300 px-4 py-2 shadow-xs active:scale-95"
              onClick={applyFilter}
            >
              Terapkan
            </button>
          </SidebarItem>
        </SidebarItemGroup>
      </SidebarItems>
    </Sidebar>
  );
}

function IngredientAutocomplete({
  data,
  onAdd,
}: {
  data: string[];
  onAdd: (value: string) => void;
}) {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    const query = inputValue.trim().toLowerCase();
    if (!query) return [];
    return data
      .filter((item) => item.toLowerCase().includes(query))
      .slice(0, 5);
  }, [data, inputValue]);

  const handleDone = () => {
    if (!inputValue.trim()) {
      toast.error("Masukan bahan terlebih dahulu");
      return;
    }
    onAdd(inputValue);
    setInputValue("");
    setShowSuggestions(false);
  };

  return (
    <div className="relative">
      <InputWbtn
        type="text"
        iconify="entypo:check"
        value={inputValue}
        onChange={(value) => {
          setInputValue(value);
          setShowSuggestions(value.trim().length > 0);
        }}
        placeholder="Pilih bahan..."
        onBlur={() => setShowSuggestions(false)}
        onClick={handleDone}
        required
      />
      {showSuggestions && suggestions.length > 0 && (
        <ul className="bg-bg absolute z-50 mt-2 w-52 list-none overflow-hidden rounded-lg shadow-lg">
          {suggestions.map((suggestion) => (
            <li
              key={suggestion}
              onMouseDown={(event) => {
                event.preventDefault();
                setInputValue(suggestion);
                setShowSuggestions(false);
              }}
              className="cursor-pointer border p-2 hover:bg-gray-200"
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
