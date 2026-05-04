"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "sonner";

export function Providers({ children }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="dt-theme"
    >
      {children}
      <Toaster richColors position="top-right" closeButton />
    </NextThemesProvider>
  );
}
