"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { addToast } from "@heroui/react";
import {
  createProductService,
  updateProductService,
  createCategoryService,
  getCategoriesService,
} from "@/service/product.service";

export default function ProductFormModal({
  token,
  product,        // null = create, object = edit
  categories: initialCategories,
  onClose,
  onSaved,
  onCategoriesUpdated,
}) {
  const isEdit = !!product;
  const [categories, setCategories] = useState(initialCategories);
  const [saving, setSaving] = useState(false);

  // Category creation state
  const [showCatInput, setShowCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [catSaving, setCatSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      colors: product?.colors?.join(", ") ?? "",
      sizes: product?.sizes?.join(", ") ?? "",
      imageUrl: product?.imageUrl ?? "",
      price: product?.price ?? "",
      categoryId: product?.categoryId ?? "",
    },
  });

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const body = {
        name: data.name.trim(),
        description: data.description.trim(),
        colors: data.colors ? data.colors.split(",").map((s) => s.trim()).filter(Boolean) : [],
        sizes: data.sizes ? data.sizes.split(",").map((s) => s.trim()).filter(Boolean) : [],
        imageUrl: data.imageUrl.trim(),
        price: Number(data.price),
        categoryId: data.categoryId,
      };

      if (isEdit) {
        await updateProductService(product.productId, body, token);
        addToast({ title: "Product updated!", color: "success" });
      } else {
        await createProductService(body, token);
        addToast({ title: "Product created!", color: "success" });
      }
      onSaved();
    } catch (err) {
      addToast({ title: err.message || "Save failed", color: "danger" });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    setCatSaving(true);
    try {
      await createCategoryService(newCatName.trim(), token);
      const updated = await getCategoriesService(token);
      setCategories(updated);
      onCategoriesUpdated(updated);
      const created = updated.find((c) => c.name === newCatName.trim());
      if (created) setValue("categoryId", created.categoryId);
      setNewCatName("");
      setShowCatInput(false);
      addToast({ title: `Category "${newCatName.trim()}" created!`, color: "success" });
    } catch (err) {
      addToast({ title: err.message || "Failed to create category", color: "danger" });
    } finally {
      setCatSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? "Edit product" : "Create product"}
          </h2>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-6 py-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              {...register("name", { required: "Name is required." })}
              className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 ${errors.name ? "border-red-400" : "border-gray-200"}`}
              placeholder="Skin Care Morning"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              {...register("description")}
              rows={3}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20"
              placeholder="Product description..."
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Price ($)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              {...register("price", {
                required: "Price is required.",
                min: { value: 0, message: "Price must be positive." },
              })}
              className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 ${errors.price ? "border-red-400" : "border-gray-200"}`}
              placeholder="1000"
            />
            {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price.message}</p>}
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Image URL</label>
            <input
              {...register("imageUrl")}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20"
              placeholder="https://..."
            />
          </div>

          {/* Colors */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Colors <span className="text-gray-400 font-normal">(comma separated)</span>
            </label>
            <input
              {...register("colors")}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20"
              placeholder="Red, Green, Blue"
            />
          </div>

          {/* Sizes */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Sizes <span className="text-gray-400 font-normal">(comma separated)</span>
            </label>
            <input
              {...register("sizes")}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20"
              placeholder="small, medium, large"
            />
          </div>

          {/* Category */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <button
                type="button"
                onClick={() => setShowCatInput((v) => !v)}
                className="text-xs font-medium text-lime-700 hover:underline"
              >
                {showCatInput ? "Cancel" : "+ New category"}
              </button>
            </div>

            {showCatInput && (
              <div className="mt-2 flex gap-2">
                <input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20"
                  placeholder="Evening Routine"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleCreateCategory())}
                />
                <button
                  type="button"
                  disabled={catSaving || !newCatName.trim()}
                  onClick={handleCreateCategory}
                  className="rounded-xl bg-lime-400 px-4 py-2 text-sm font-semibold text-gray-900 transition hover:bg-lime-300 disabled:opacity-50"
                >
                  {catSaving ? "…" : "Add"}
                </button>
              </div>
            )}

            <select
              {...register("categoryId", { required: "Category is required." })}
              className={`mt-2 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 ${errors.categoryId ? "border-red-400" : "border-gray-200"}`}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.categoryId} value={cat.categoryId}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-red-500">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-gray-900 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
            >
              {saving ? "Saving…" : isEdit ? "Save changes" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
