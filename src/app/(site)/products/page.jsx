"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import ShopCardComponent from "../../../components/shop/ShopCardComponent";
import { getAllProductsService, getCategoriesService } from "@/service/product.service";

const QUICK_PRESETS = [
  { label: "Under $50", max: 50 },
  { label: "Under $100", max: 100 },
  { label: "Under $150", max: 150 },
  { label: "All prices", max: null },
];

export default function ProductsPage() {
  const { data: session } = useSession();
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState(null); // null = no limit
  const [sliderValue, setSliderValue] = useState(300);
  const [selectedCategories, setSelectedCategories] = useState([]); // [] = all

  const token =
    session?.user?.token ||
    session?.user?.accessToken ||
    session?.user?.access_token;

  useEffect(() => {
    Promise.all([
      getAllProductsService(token),
      getCategoriesService(token),
    ]).then(([products, cats]) => {
      setAllProducts(products);
      setCategories(cats);
      if (products.length > 0) {
        const highest = Math.max(...products.map((p) => p.price ?? 0));
        const ceil = Math.ceil(highest / 50) * 50 || 300;
        setSliderValue(ceil);
      }
      setLoading(false);
    });
  }, [token]);

  const sliderMax = useMemo(() => {
    if (allProducts.length === 0) return 300;
    return Math.ceil(Math.max(...allProducts.map((p) => p.price ?? 0)) / 50) * 50 || 300;
  }, [allProducts]);

  const filtered = useMemo(() => {
    return allProducts.filter((p) => {
      const matchSearch = search === "" ||
        (p.name ?? p.productName ?? "").toLowerCase().includes(search.toLowerCase());
      const effectiveMax = maxPrice ?? sliderValue;
      const matchPrice = (p.price ?? 0) <= effectiveMax;
      const matchCat = selectedCategories.length === 0 ||
        selectedCategories.includes(p.categoryId);
      return matchSearch && matchPrice && matchCat;
    });
  }, [allProducts, search, maxPrice, sliderValue, selectedCategories]);

  const toggleCategory = (id) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleReset = () => {
    setSearch("");
    setMaxPrice(null);
    setSliderValue(sliderMax);
    setSelectedCategories([]);
  };

  const getCategoryName = (categoryId) =>
    categories.find((c) => c.categoryId === categoryId)?.name ?? null;

  const getCategoryCount = (catId) =>
    allProducts.filter((p) => p.categoryId === catId).length;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 lg:py-14">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Luxury beauty products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Use the filters to narrow by price and brand.
          </p>
        </div>
        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by product name..."
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 sm:w-72"
        />
      </div>

      <div className="mt-8 flex gap-8 items-start">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-gray-900">Filters</p>
            <button
              onClick={handleReset}
              className="rounded-lg border border-gray-200 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              Reset filters
            </button>
          </div>

          {/* Price range */}
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-lime-700">
              Price range
            </p>
            <p className="mt-1 text-sm text-gray-700">
              $0 – ${maxPrice ?? sliderValue}
            </p>
            <input
              type="range"
              min={0}
              max={sliderMax}
              value={maxPrice ?? sliderValue}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMaxPrice(null);
                setSliderValue(v);
              }}
              className="mt-2 w-full accent-lime-500"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>$0</span>
              <span>${sliderMax}</span>
            </div>
          </div>

          {/* Quick select */}
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Quick select
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {QUICK_PRESETS.map((p) => {
                const active = maxPrice === p.max;
                return (
                  <button
                    key={p.label}
                    onClick={() => {
                      setMaxPrice(p.max);
                      setSliderValue(p.max ?? sliderMax);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "border-lime-400 bg-lime-50 text-lime-800"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categories */}
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Categories
            </p>
            <div className="mt-2 space-y-2">
              {categories.map((cat) => {
                const checked = selectedCategories.includes(cat.categoryId);
                return (
                  <label
                    key={cat.categoryId}
                    className="flex cursor-pointer items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat.categoryId)}
                        className="size-4 rounded accent-lime-500"
                      />
                      <span className="text-sm text-gray-700">{cat.name}</span>
                    </div>
                    <span className="text-xs text-gray-400">{getCategoryCount(cat.categoryId)}</span>
                  </label>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Select none to include all categories.
            </p>
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-100" />
              ))}
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-gray-500">
                Showing <span className="font-semibold text-gray-900">{filtered.length}</span>{" "}
                {filtered.length === 1 ? "product" : "products"}
              </p>
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-20 text-center">
                  <p className="font-semibold text-gray-900">No products found</p>
                  <p className="mt-1 text-sm text-gray-500">Try adjusting your filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((product) => (
                    <ShopCardComponent
                      key={product.productId}
                      product={product}
                      categoryName={getCategoryName(product.categoryId)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

