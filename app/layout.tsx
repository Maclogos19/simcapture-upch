import type { Metadata, Viewport } from "next";
import "./globals.css";
import QueryProvider from "../providers/QueryProvider";
import { ServiceWorkerRegister } from "../components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "SimCapture UPCH",
  description: "Sistema de simulacion y captura UPCH",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SimCapture",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon-192x192.svg",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#032B5B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased bg-[#f8fafc]">
        <QueryProvider>
          {children}
          <ServiceWorkerRegister />
        </QueryProvider>
      </body>
    </html>
  );
}
