/**
 * @param {string|undefined} accessToken  Bearer token from session
 * @param {number} limit
 */
export const getTopSellingProductsService = async (accessToken, limit = 4) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/products/top-selling?limit=${limit}`,
      {
        cache: "no-store",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      }
    );
    const data = await res.json();
    return data?.payload ?? [];
  } catch {
    return [];
  }
};

export const getCategoriesService = async (accessToken) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/categories`,
      {
        cache: "no-store",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      }
    );
    if (res.status === 401) return [];
    const data = await res.json();
    return data?.payload ?? [];
  } catch {
    return [];
  }
};

export const getAllProductsService = async (accessToken) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/products`,
      {
        cache: "no-store",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      }
    );
    if (res.status === 401) return [];
    const data = await res.json();
    return data?.payload ?? [];
  } catch {
    return [];
  }
};

export const getProductsByCategoryService = async (categoryId, accessToken) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/categories/${categoryId}/products`,
      {
        cache: "no-store",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      }
    );
    if (res.status === 401) return [];
    const data = await res.json();
    return data?.payload ?? [];
  } catch {
    return [];
  }
};

export const getProductByIdService = async (productId, accessToken) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/products/${productId}`,
      {
        cache: "no-store",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      }
    );
    if (res.status === 401) return null;
    const data = await res.json();
    return data?.payload ?? null;
  } catch {
    return null;
  }
};

export const createProductService = async (body, accessToken) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || "Failed to create product");
  return data?.payload ?? data;
};

export const updateProductService = async (productId, body, accessToken) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/products/${productId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || "Failed to update product");
  return data?.payload ?? data;
};

export const deleteProductService = async (productId, accessToken) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/products/${productId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message || "Failed to delete product");
  }
};

export const createCategoryService = async (name, accessToken) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || "Failed to create category");
  return data?.payload ?? data;
};
