"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { addToast } from "@heroui/react";
import { getProductByIdService } from "@/service/product.service";
import { useCartStore } from "@/store/cartStore";

function StarRow({ rating }) {
  if (rating == null) return null;
  const full = Math.floor(rating);
  const empty = 5 - full;
  return (
    <span className="flex items-center gap-1 text-amber-400">
      {"★".repeat(full)}
      {"☆".repeat(empty)}
      <span className="ml-1 text-sm tabular-nums text-gray-400">{rating}</span>
    </span>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: session } = useSession();
  const { addItem } = useCartStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

  const token =
    session?.user?.token ||
    session?.user?.accessToken ||
    session?.user?.access_token;

  useEffect(() => {
    getProductByIdService(id, token).then((data) => {
      setProduct(data);
      if (data?.colors?.length) setSelectedColor(data.colors[0]);
      if (data?.sizes?.length) setSelectedSize(data.sizes[0]);
      setLoading(false);
    });
  }, [id, token]);

  const handleAddToCart = () => {
    if (!session) {
      addToast({ title: "Please log in to add to cart", color: "warning" });
      return;
    }
    for (let i = 0; i < qty; i++) {
      addItem({
        productId: product.productId,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      });
    }
    addToast({ title: `Added ${qty} × ${product.name} to cart!`, color: "success" });
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-gray-100" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-6 w-1/4 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-4 w-full animate-pulse rounded-xl bg-gray-100" />
            <div className="h-4 w-5/6 animate-pulse rounded-xl bg-gray-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-20 text-center">
        <p className="text-lg font-semibold text-gray-700">Product not found.</p>
        <Link href="/products" className="mt-4 inline-block text-sm text-lime-700 hover:underline">
          ← Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 lg:py-14">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-gray-400">
        <Link href="/" className="hover:text-gray-700">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-gray-700">Products</Link>
        <span>/</span>
        <span className="font-medium text-gray-700">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="flex items-center justify-center rounded-2xl bg-gray-50 p-8">
          {product.imageUrl ? (
            <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-xl">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 90vw, 45vw"
                className="object-contain"
              />
            </div>
          ) : (
            <div className="flex aspect-square w-full max-w-md items-center justify-center rounded-xl bg-gray-100 text-6xl text-gray-300">
              ◇
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-5">
          {/* Name + stars */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                {product.name}
              </h1>
              {product.star != null && <StarRow rating={product.star} />}
            </div>
          </div>

          {/* Price */}
          <p className="text-3xl font-bold text-lime-600">
            ${product.price?.toFixed(2)}
          </p>

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">Choose a color</p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                      selectedColor === color
                        ? "bg-lime-400 text-gray-900"
                        : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
              {selectedColor && (
                <p className="mt-1.5 text-xs text-gray-400">Selected: {selectedColor}</p>
              )}
            </div>
          )}

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">Choose a size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                      selectedSize === size
                        ? "border border-lime-400 bg-lime-50 text-lime-800"
                        : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span
                      className={`size-2 rounded-full ${
                        selectedSize === size ? "bg-lime-500" : "bg-gray-300"
                      }`}
                    />
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {product.description && product.description !== "string" && (
            <p className="text-sm leading-relaxed text-gray-600">{product.description}</p>
          )}

          {/* Qty + Add to cart */}
          <div className="flex items-center gap-4">
            <div className="flex items-center rounded-xl border border-gray-200 bg-white">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 py-2.5 text-lg text-gray-600 hover:text-gray-900"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="px-4 py-2.5 text-lg text-gray-600 hover:text-gray-900"
              >
                +
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
            >
              🛍️ Add to cart
            </button>
          </div>

          {/* Free returns */}
          <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-lg">↩</span>
              <div>
                <p className="text-sm font-semibold text-gray-900">Free 30-day returns</p>
                <p className="text-xs text-gray-500">See return policy details in cart.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
