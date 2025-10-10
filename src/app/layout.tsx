import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SimpleAuthProvider } from "@/components/auth/SimpleAuthProvider"
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { GlobalLoadingIndicator } from "@/components/common/GlobalLoadingIndicator";
import { GlobalErrorNotifier } from "@/components/common/GlobalErrorNotifier";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Toaster } from "@/components/ui/toaster";
import { OptimizedDecorationsProvider } from "@/components/decorations/OptimizedDecorationsProvider";
import { PerformanceProvider } from "@/components/performance/PerformanceProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Tsuki的个人空间 - 个人生活记录",
  description: "记录生活中的美好瞬间，珍藏个人时光",
  manifest: "/manifest.json",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Tsuki的个人空间",
    startupImage: [
      {
        media: "(device-width: 768px) and (device-height: 1024px)",
        url: "/icon-512.png",
      },
    ],
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "Tsuki的个人空间",
    title: "Tsuki的个人空间 - 个人生活记录",
    description: "记录生活中的美好瞬间，珍藏个人时光",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "Tsuki的个人空间应用图标",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Tsuki的个人空间 - 个人生活记录",
    description: "记录生活中的美好瞬间，珍藏个人时光",
    images: {
      url: "/icon-512.png",
      alt: "Tsuki的个人空间应用图标",
    },
  },
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#4A90E2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${inter.variable} font-sans antialiased`}>
        <ErrorBoundary>
          <PerformanceProvider>
            <ThemeProvider>
              <SimpleAuthProvider>
                <GlobalLoadingIndicator />
                <GlobalErrorNotifier />
                <div className="app-gradient-bg min-h-screen relative">
                  {/* 氛围装饰效果（统一管理，可在主题设置中开关与调节） */}
                  <OptimizedDecorationsProvider />
                  {children}
                </div>
              </SimpleAuthProvider>
              <Toaster />
            </ThemeProvider>
          </PerformanceProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
