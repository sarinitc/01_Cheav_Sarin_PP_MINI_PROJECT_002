"use client";

import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { SessionProvider } from "next-auth/react";
import React from "react";

export default function Provider({ children }) {
  return (
    <SessionProvider>
      <HeroUIProvider>
        <ToastProvider
          placement="top-right"
          maxVisibleToasts={3}
          toastProps={{
            radius: "full",
            color: "default",
            variant: "flat",
            timeout: 4000,
          }}
        />
        {children}
      </HeroUIProvider>
    </SessionProvider>
  );
}
