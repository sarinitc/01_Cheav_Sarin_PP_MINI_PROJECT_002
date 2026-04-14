"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { getOrdersService } from "@/service/order.service";
import { handleUnauthorized } from "@/lib/handleUnauthorized";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function OrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const token =
    session?.user?.token ||
    session?.user?.accessToken ||
    session?.user?.access_token;

  useEffect(() => {
    if (!token) return;
    getOrdersService(token)
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!handleUnauthorized(err)) setLoading(false);
      });
  }, [token]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 lg:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">
        Ordered products
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        {loading ? "Loading…" : `${orders.length} order${orders.length !== 1 ? "s" : ""} from your account.`}
      </p>

      {loading ? (
        <div className="mt-8 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-20 text-center">
          <p className="font-semibold text-gray-900">No orders yet</p>
          <p className="mt-1 text-sm text-gray-500">Orders you place will appear here.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <div
              key={order.orderId}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              {/* Order header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400">
                    Order
                  </p>
                  <p className="mt-0.5 font-semibold text-gray-900">
                    #{order.orderId}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-gray-400">Total</p>
                  <p className="text-2xl font-bold tabular-nums text-gray-900">
                    ${order.totalAmount?.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Meta */}
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-400">User ID</p>
                  <p className="mt-0.5 break-all text-sm text-gray-700">{order.userId}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Order date</p>
                  <p className="mt-0.5 text-sm text-gray-700">
                    {order.orderDate ? formatDate(order.orderDate) : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Line items</p>
                  <p className="mt-0.5 text-sm font-semibold text-gray-900">
                    {order.orderDetailsResponse?.length ?? 0}
                  </p>
                </div>
              </div>

              {/* Order details table */}
              {order.orderDetailsResponse?.length > 0 && (
                <div className="mt-5 rounded-xl bg-gray-50 px-4 py-3">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-gray-400">
                    Order details
                  </p>
                  <div className="space-y-2">
                    {order.orderDetailsResponse.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <p className="text-gray-600">
                          Product{" "}
                          <span className="font-semibold text-gray-900">
                            {item.productName}
                          </span>
                        </p>
                        <p className="shrink-0 text-gray-500">Qty {item.orderQty}</p>
                        <p className="shrink-0 font-semibold tabular-nums text-gray-900">
                          ${item.orderTotal?.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
