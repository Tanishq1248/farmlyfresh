import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { BottomNavigation } from "@/components/BottomNavigation";
import { AuthDialog } from "@/components/AuthDialog";
import { GlobalShortcut } from "@/components/GlobalShortcut";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { PWAEnabler } from "@/components/PWAEnabler"

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://yourdomain.com"),
  title: "ShreeNathAgro",
  description: "Fresh groceries delivered to your door",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ShreeNathAgro",
  },
  openGraph: {
    title: "ShreeNathAgro",
    description: "Your fast and fresh grocery delivery app. Order fresh fruits and vegetables online.",
    url: "/",
    siteName: "ShreeNathAgro",
    images: [
      {
        url: "/placeholder.png", // Ensure you have this image or a /preview.png in your public folder
        width: 1200,
        height: 630,
        alt: "ShreeNathAgro Preview",
      }
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ShreeNathAgro",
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
      <body className="antialiased min-h-screen bg-background">
        <PWAEnabler />
        <GlobalShortcut />
        <Analytics/>
        <SpeedInsights/>
        <AuthDialog />
        <Sidebar />
        <main className="lg:ml-64 min-h-[100dvh] pb-24 lg:pb-0">
          {children}
        </main>
        <BottomNavigation />
      </body>
    </html>
  );
}
