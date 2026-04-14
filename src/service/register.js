import apiClient from "@/lib/apiClient";

/**
 * @param {Object} params
 * @param {string} params.email
 * @param {string} params.password
 * @param {string} params.firstName
 * @param {string} params.lastName
 * @param {string} params.birthDate
 */
export const registerService = async (params) => {
  try {
    const payload = {
      email: params.email,
      password: params.password,
      firstName: params.firstName,
      lastName: params.lastName,
      birthDate: params.birthDate,
    };

    console.log("Register payload:", payload);

    const res = await apiClient.post("/api/v1/auths/register", payload);

    console.log("Register API response:", res.data);

    return res.data;
  } catch (error) {
    console.error("Register API error:", error?.response?.data || error.message);
    throw error;
  }
};