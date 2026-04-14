"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { addToast } from "@heroui/react";
import { useCartStore } from "@/store/cartStore";
import { checkoutService } from "@/service/order.service";
import { handleUnauthorized } from "@/lib/handleUnauthorized";

export default function CartPage() {
  const { data: session } = useSession();
  const { items, incrementItem, decrementItem, removeItem, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);

  const token =
    session?.user?.token ||
    session?.user?.accessToken ||
    session?.user?.access_token;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);

  const handleCheckout = async () => {
    if (!token) {
      addToast({ title: "Please log in to checkout", color: "warning" });
      return;
    }
    setLoading(true);
    try {
      await checkoutService(items, token);
      clearCart();
      addToast({ title: "Order placed successfully!", color: "success" });
    } catch (err) {
      if (!handleUnauthorized(err)) {
        addToast({ title: err.message || "Checkout failed", color: "danger" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 lg:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
        Your cart
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        Cart is stored in memory for this visit — refreshing the page clears it.
      </p>

      {items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-20 text-center">
          <p className="text-base font-semibold text-gray-900">Your cart is empty</p>
          <p className="mt-1 text-sm text-gray-500">Open a product, set quantity, then tap "Add to cart".</p>
          <Link
            href="/"
            className="mt-6 rounded-full bg-gray-900 px-8 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Shop products
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-gray-500">
            <span className="font-semibold text-gray-900">{totalQty}</span>{" "}
            {totalQty === 1 ? "product" : "products"} in cart
          </p>

          <div className="mt-4 space-y-3">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
              >
                {/* Image */}
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-gray-300">◇</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                  <p className="mt-0.5 text-xs text-gray-400">${item.price?.toFixed(2)} each</p>
                </div>

                {/* Qty controls + total + remove */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => decrementItem(item.productId)}
                      className="flex size-7 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums">{item.qty}</span>
                    <button
                      onClick={() => incrementItem(item.productId)}
                      className="flex size-7 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-sm font-semibold tabular-nums text-gray-900">
                    ${(item.price * item.qty).toFixed(2)}
                  </p>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="text-xs font-medium text-red-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold text-gray-900">Subtotal</p>
              <p className="text-xl font-bold tabular-nums text-gray-900">
                ${subtotal.toFixed(2)}
              </p>
            </div>
            <p className="mt-1 text-xs text-gray-400">Tax and shipping calculated at checkout (demo).</p>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="mt-5 w-full rounded-2xl bg-gray-900 py-3.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
            >
              {loading ? "Placing order…" : "Checkout"}
            </button>

            <button
              onClick={clearCart}
              className="mt-3 w-full rounded-2xl border border-gray-200 bg-white py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Clear cart
            </button>
          </div>
        </>
      )}
    </div>
  );
}


