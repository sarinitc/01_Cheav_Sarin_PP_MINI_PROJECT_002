"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { addToast } from "@heroui/react";
import {
  getAllProductsService,
  getCategoriesService,
  deleteProductService,
} from "@/service/product.service";
import { handleUnauthorized } from "@/lib/handleUnauthorized";
import ProductFormModal from "@/components/manage/ProductFormModal";

function StarRow({ rating }) {
  if (rating == null)
    return <p className="text-xs text-gray-300">☆☆☆☆☆ —</p>;
  const full = Math.floor(rating);
  return (
    <p className="text-xs text-amber-400">
      {"★".repeat(full)}{"☆".repeat(5 - full)}
      <span className="ml-1 text-gray-400">{rating}</span>
    </p>
  );
}

function DotsMenu({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex size-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
      >
        ···
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-20 min-w-[130px] rounded-xl border border-gray-100 bg-white py-1 shadow-lg">
          <button
            onClick={() => { setOpen(false); onEdit(); }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <span>✏️</span> Edit
          </button>
          <button
            onClick={() => { setOpen(false); onDelete(); }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <span>🗑️</span> Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default function ManageProductsPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null); // null = create mode

  const token =
    session?.user?.token ||
    session?.user?.accessToken ||
    session?.user?.access_token;

  const loadData = () => {
    Promise.all([getAllProductsService(token), getCategoriesService(token)]).then(
      ([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    if (token !== undefined) loadData();
  }, [token]);

  const handleDelete = async (product) => {
    if (!confirm(`Delete "${product.name}"?`)) return;
    try {
      await deleteProductService(product.productId, token);
      setProducts((prev) => prev.filter((p) => p.productId !== product.productId));
      addToast({ title: `"${product.name}" deleted.`, color: "success" });
    } catch (err) {
      if (!handleUnauthorized(err)) {
        addToast({ title: err.message || "Delete failed", color: "danger" });
      }
    }
  };

  const handleSaved = () => {
    setModalOpen(false);
    setEditProduct(null);
    setLoading(true);
    loadData();
  };

  const getCategoryName = (catId) =>
    categories.find((c) => c.categoryId === catId)?.name ?? null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 lg:py-14">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <button
          onClick={() => { setEditProduct(null); setModalOpen(true); }}
          className="flex items-center gap-1.5 rounded-full bg-lime-400 px-5 py-2.5 text-sm font-semibold text-gray-900 shadow-sm transition hover:bg-lime-300"
        >
          + Create product
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-20 text-center">
          <p className="font-semibold text-gray-900">No products yet</p>
          <p className="mt-1 text-sm text-gray-500">Click "+ Create product" to add one.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product.productId}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              {/* Dots menu */}
              <div className="absolute right-2 top-2 z-10">
                <DotsMenu
                  onEdit={() => { setEditProduct(product); setModalOpen(true); }}
                  onDelete={() => handleDelete(product)}
                />
              </div>

              {/* Image */}
              <div className="relative aspect-square overflow-hidden bg-gray-50">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-4xl text-gray-200">
                    ◇
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-1 flex-col gap-1 p-3">
                <StarRow rating={product.star} />
                <p className="line-clamp-2 text-sm font-semibold text-gray-900">
                  {product.name}
                </p>
                <p className="text-sm font-bold text-gray-800">${product.price}</p>
                {getCategoryName(product.categoryId) && (
                  <span className="mt-1 self-start rounded-full bg-lime-50 px-2 py-0.5 text-xs font-medium text-lime-700">
                    {getCategoryName(product.categoryId)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <ProductFormModal
          token={token}
          product={editProduct}
          categories={categories}
          onClose={() => { setModalOpen(false); setEditProduct(null); }}
          onSaved={handleSaved}
          onCategoriesUpdated={(cats) => setCategories(cats)}
        />
      )}
    </div>
  );
}
