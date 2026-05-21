import { ClerkProvider } from '@clerk/nextjs';
import Providers from "./providers";
import AgentP from "./AgentP";
import "./globals.css";

export const metadata = {
  title: "JobAggregator | Votre Portail d'Offres Tech",
  description: "Plateforme d'agrégation d'offres tech",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="fr">
        <body className="antialiased">
          <Providers>
            {children}
            <AgentP />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}