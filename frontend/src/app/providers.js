"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,      // données "fraîches" pendant 5 min
            gcTime: 30 * 60 * 1000,        // gardées en mémoire 30 min après le dernier usage
            refetchOnWindowFocus: false,   // pas de refetch en revenant sur l'onglet
            refetchOnMount: false,         // pas de refetch en revenant sur la page
            retry: 1,
          },
        },
      })
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
