import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { GlobalShortcut } from "@/components/GlobalShortcut";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "900"], variable: "--font-inter" });
const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-plus-jakarta-sans" });

import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import dynamic from "next/dynamic";

const AuthDialog = dynamic(() => import("@/components/AuthDialog").then(mod => mod.AuthDialog));
const PWAEnabler = dynamic(() => import("@/components/PWAEnabler").then(mod => mod.PWAEnabler));
const BottomNavigation = dynamic(() => import("@/components/BottomNavigation").then(mod => mod.BottomNavigation));

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://yourdomain.com"),
  title: "VedikaVegetable",
  description: "Fresh groceries delivered to your door",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VedikaVegetable",
  },
  openGraph: {
    title: "VedikaVegetable",
    description: "Your fast and fresh grocery delivery app. Order fresh fruits and vegetables online.",
    url: "/",
    siteName: "VedikaVegetable",
    images: [
      {
        url: "/placeholder.png", // Ensure you have this image or a /preview.png in your public folder
        width: 1200,
        height: 630,
        alt: "VedikaVegetable Preview",
      }
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VedikaVegetable",
    description: "Your fast and fresh grocery delivery app. Order fresh fruits and vegetables online.",
    images: ["/placeholder.png"], // Ensure you have this image in your public folder
  },
};

export const viewport = {
  themeColor: "#22C55E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${plusJakartaSans.variable} font-sans antialiased min-h-screen bg-background`}>
        <PWAEnabler />
        <GlobalShortcut />
        <Analytics/>
        <SpeedInsights/>
        <AuthDialog />
        <Sidebar />
        <main className="min-h-[100dvh] pb-24 lg:pb-0">
          {children}
        </main>
        <BottomNavigation />
      </body>
    </html>
  );
}
