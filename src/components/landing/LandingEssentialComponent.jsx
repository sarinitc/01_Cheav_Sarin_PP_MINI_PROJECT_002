"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import { useSession } from "next-auth/react";
import ProductCardComponent from "../ProductCardComponent";
import {
  getAllProductsService,
  getProductsByCategoryService,
  getCategoriesService,
} from "@/service/product.service";
import { handleUnauthorized } from "@/lib/handleUnauthorized";

const PAGE_SIZE = 8;

export default function LandingEssentialsGrid() {
  const { data: session } = useSession();
  const [activeCategory, setActiveCategory] = useState(null); // null = All
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const token =
    session?.user?.token ||
    session?.user?.accessToken ||
    session?.user?.access_token;

  // Fetch categories once when token is available
  useEffect(() => {
    if (!token) return;
    getCategoriesService(token).then((data) => setCategories(data));
  }, [token]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setShowAll(false);

    const fetchProducts = activeCategory
      ? getProductsByCategoryService(activeCategory, token)
      : getAllProductsService(token);

    fetchProducts
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!handleUnauthorized(err)) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeCategory, token]);

  const visible = showAll ? products : products.slice(0, PAGE_SIZE);
  const canLoadMore = !showAll && products.length > PAGE_SIZE;

  return (
    <section id="shop" className="mx-auto w-full max-w-7xl py-16 lg:py-20">
      <div className="flex flex-col items-center text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
          Our skincare essentials
        </h2>
        <p className="mt-2 max-w-lg text-gray-500">
          Filter by category — browse the full catalog below.
        </p>
      </div>

      {/* Category tabs */}
      <div
        className="mt-10 flex flex-wrap justify-center gap-2"
        role="tablist"
        aria-label="Product categories"
      >
        <Button
          role="tab"
          aria-selected={activeCategory === null}
          onPress={() => setActiveCategory(null)}
          className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
            activeCategory === null
              ? "bg-lime-400 text-gray-900 shadow-sm"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          All
        </Button>
        {categories.map((cat) => {
          const on = activeCategory === cat.categoryId;
          return (
            <Button
              key={cat.categoryId}
              role="tab"
              aria-selected={on}
              onPress={() => setActiveCategory(cat.categoryId)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                on
                  ? "bg-lime-400 text-gray-900 shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.name}
            </Button>
          );
        })}
      </div>

      {/* Product grid */}
      {loading ? (
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {visible.map((product, index) => (
              <ProductCardComponent
                product={product}
                categories={categories}
                key={index}
              />
            ))}
          </div>

          {products.length === 0 && (
            <p className="mt-12 text-center text-gray-500">No products found.</p>
          )}

          {canLoadMore && (
            <div className="mt-12 flex justify-center">
              <Button
                onPress={() => setShowAll(true)}
                className="rounded-full border border-gray-200 bg-white px-10 py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
              >
                Load more
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
