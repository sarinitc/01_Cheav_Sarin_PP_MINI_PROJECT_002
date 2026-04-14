export const loginService = async (credentials) => {
  console.log("Login service called with credentials:", credentials);
  // TODO: replace with real API call
  const loginResult = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/auths/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    },
  );
  // console data
    const loginData = await loginResult.json();
    console.log("Login API response:", loginData);
    if (loginData?.status !== '200 OK') {
      throw new Error(loginData.message || "Login failed");
    }
    return {
        payload: loginData.payload
    }
  
};
