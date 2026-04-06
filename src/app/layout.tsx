import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { BottomNavigation } from "@/components/BottomNavigation";
import { AuthDialog } from "@/components/AuthDialog";
import { GlobalShortcut } from "@/components/GlobalShortcut";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

export const metadata = {
  title: "FarmFresh Grocery",
  description: "Fresh groceries delivered to your door",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-background">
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
