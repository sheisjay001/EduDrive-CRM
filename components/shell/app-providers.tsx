"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { SchoolProvider } from "@/lib/school-context";
import { ToastProvider } from "@/hooks/use-toast";
import { ToastViewport } from "@/components/ui/toast";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <ToastProvider>
      <QueryClientProvider client={client}>
        <SchoolProvider>
          {children}
          <ToastViewport />
        </SchoolProvider>
      </QueryClientProvider>
    </ToastProvider>
  );
}
