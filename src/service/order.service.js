import { checkUnauthorized } from "@/lib/authFetch";

/**
 * POST /api/v1/orders — create an order with a single product
 * @param {string} productId
 * @param {number} orderQty
 * @param {string} accessToken  Bearer token
 */
export const addToCartService = async (productId, orderQty = 1, accessToken) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/orders`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        orderDetailRequests: [{ productId, orderQty }],
      }),
    }
  );

  checkUnauthorized(res);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || "Failed to add to cart");
  }

  return data;
};

/**
 * GET /api/v1/orders — fetch all orders for the current user
 * @param {string} accessToken
 */
export const getOrdersService = async (accessToken) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/orders`,
    {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  checkUnauthorized(res);
  const data = await res.json();
  return data?.payload ?? [];
};

/**
 * POST /api/v1/orders — checkout all cart items at once
 * @param {{ productId: string, qty: number }[]} items
 * @param {string} accessToken
 */
export const checkoutService = async (items, accessToken) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/orders`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        orderDetailRequests: items.map(({ productId, qty }) => ({
          productId,
          orderQty: qty,
        })),
      }),
    }
  );
  checkUnauthorized(res);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || "Checkout failed");
  return data;
};
