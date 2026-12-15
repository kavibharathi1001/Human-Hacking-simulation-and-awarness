import type { Metadata, Viewport } from "next";
import branding from "../../branding.config.json";
import "./globals.css";
import { ServiceWorkerRegistrar } from "../components/ServiceWorkerRegistrar";

export const metadata: Metadata = {
  title: `${branding.orgName.en} | ${branding.departmentSubtitle.en}`,
  description: "GIGW 3.0 and DPDP Act 2023 compliant citizen social engineering awareness simulator.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#1d4ed8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-slate-900 antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to Main Content
        </a>
        <ServiceWorkerRegistrar />
        {children}
      </body>
    </html>
  );
}
