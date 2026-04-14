"use client";

import { ToastProvider } from "@heroui/react";

export default function TopToaster({ children }) {
  return (
    <ToastProvider
      placement="top-center"
      maxVisibleToasts={3}
      toastProps={{
        radius: "full",
        color: "default",
        variant: "flat",
        timeout: 4000,
      }}
    >
      {children}
    </ToastProvider>
  );
}