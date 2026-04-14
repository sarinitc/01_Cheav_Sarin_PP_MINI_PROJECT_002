"use client";
import { useRouter } from "next/navigation";
import { registerService } from "@/service/register";
import { Button } from "@heroui/react";
import { useForm } from "react-hook-form";
import { addToast } from "@heroui/react";


export default function RegisterFormComponent() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      birthdate: "",
    },
  });

 const onSubmit = async (data) => {
  try {
    console.log("Form submitted:", data);

    const fullName = data.name?.trim() || "";
    const nameParts = fullName.split(" ").filter(Boolean);

    let firstName = "";
    let lastName = "";

    if (nameParts.length === 1) {
      // If user enters only one name → use it for both
      firstName = nameParts[0];
      lastName = nameParts[0]; //  fallback (important)
    } else {
      firstName = nameParts[0];
      lastName = nameParts.slice(1).join(" ");
    }

    const registerData = {
      firstName,
      lastName,
      email: data.email?.trim(),
      password: data.password,
      birthDate: data.birthdate,
    };
    console.log("Register data to be sent to API:", registerData);

    const result = await registerService(registerData);

    console.log("Register success:", result);
     addToast({
          hideIcon: true,
          title: "Login",
          description: "Register successfully",
          classNames: {
          },
          closeIcon: (
            <svg
              fill="none"
              height="32"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="32"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ),
        });
    router.push("/login");
  } catch (error) {
    console.log("Register failed:", error?.response?.data || error.message);
  }
};
  return (<>
    <form
      className="mt-8 space-y-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Full name
        </label>
        <input
          type="text"
          {...register("name", {
            required: "Full name is required.",
            minLength: { value: 2, message: "Name must be at least 2 characters." },
          })}
          placeholder="Jane Doe"
          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none ring-lime-400/20 focus:border-lime-400 focus:ring-2 ${errors.name ? "border-red-400" : "border-gray-200"}`}
        />
        {errors.name && (
          <p className="mt-1.5 text-xs text-red-500">{errors.name.message}</p>
        )}
      </div>
      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          {...register("email", {
            required: "Email is required.",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email address.",
            },
          })}
          placeholder="you@example.com"
          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none ring-lime-400/20 focus:border-lime-400 focus:ring-2 ${errors.email ? "border-red-400" : "border-gray-200"}`}
        />
        {errors.email && (
          <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>
        )}
      </div>
      {/* Password */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Password
        </label>
        <input
          type="password"
          {...register("password", {
            required: "Password is required.",
            minLength: { value: 6, message: "Password must be at least 6 characters." },
          })}
          placeholder="••••••••"
          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none ring-lime-400/20 focus:border-lime-400 focus:ring-2 ${errors.password ? "border-red-400" : "border-gray-200"}`}
        />
        {errors.password && (
          <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>
        )}
      </div>
      {/* Birthdate */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Birthdate
        </label>
        <input
          type="date"
          {...register("birthdate", {
            required: "Birthdate is required.",
            validate: (value) => {
              const dob = new Date(value);
              const today = new Date();
              const age = today.getFullYear() - dob.getFullYear() -
                (today < new Date(today.getFullYear(), dob.getMonth(), dob.getDate()) ? 1 : 0);
              return age >= 18 || "You must be at least 18 years old.";
            },
          })}
          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none ring-lime-400/20 focus:border-lime-400 focus:ring-2 ${errors.birthdate ? "border-red-400" : "border-gray-200"}`}
        />
        {errors.birthdate && (
          <p className="mt-1.5 text-xs text-red-500">{errors.birthdate.message}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="solid"
        className="w-full rounded-full bg-lime-400 py-3.5 text-sm font-semibold text-gray-900 shadow-sm transition hover:bg-lime-300"
      >
        Create account
      </Button>
    </form>
    </>
  );
}
