import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { ConfigProviders } from "./providers";
import AppWrapper from "@/components/shared/AppWrapper";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const centuryGothic = localFont({
  src: [
    {
      path: "/font/CenturyGothicPaneuropeanRegular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "/font/CenturyGothicPaneuropeanItalic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "/font/CenturyGothicPaneuropeanBold.ttf",
      weight: "700",
      style: "bold",
    },
    {
      path: "/font/CenturyGothicPaneuropeanBoldItalic.ttf",
      weight: "700",
      style: "italic",
    },
    {
      path: "/font/CenturyGothicPaneuropeanLight.ttf",
      weight: "300",
      style: "light",
    },
    {
      path: "/font/CenturyGothicPaneuropeanLightItalic.ttf",
      weight: "300",
      style: "italic",
    },
    {
      path: "/font/CenturyGothicPaneuropeanSemiBold.ttf",
      weight: "600",
      style: "semibold",
    },
    {
      path: "/font/CenturyGothicPaneuropeanSemiBoldItalic.ttf",
      weight: "600",
      style: "italic",
    },
    {
      path: "/font/CenturyGothicPaneuropeanBlack.ttf",
      weight: "900",
      style: "black",
    },
    {
      path: "/font/CenturyGothicPaneuropeanBlackItalic.ttf",
      weight: "900",
      style: "italic",
    },
  ],
  variable: "--font-century-gothic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Onyx Renders LLC",
  description: "Onyx Renders offers high-quality 3D architectural rendering, visualization, animations, and Pano360. From interior & exterior 3D renderings to walkthroughs & virtual tours, we bring designs to life.",
};

// Browser/app chrome colour (Onyx teal) for the installed app and mobile browsers.
export const viewport: Viewport = {
  themeColor: "#114046",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // data-scroll-behavior: smooth scrolling (globals.css) — Next.js turns it off during route changes.
  return (
    <html lang="en" data-scroll-behavior="smooth">
      {/* Installable app (PWA): rendered in <head> directly — Next.js streams `metadata` tags into
          <body>, where browsers ignore a manifest link (Chrome then reports "no manifest"). The
          manifest is the static public/manifest.webmanifest; icons in public/icons/. */}
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" sizes="180x180" />
        <meta name="application-name" content="Onyx Renders" />
        <meta name="apple-mobile-web-app-title" content="Onyx Renders" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className={`${poppins.variable} ${centuryGothic.variable} antialiased min-h-screen flex flex-col`}>
        <ConfigProviders>
          <Toaster toastOptions={{
            success: {
              style: {
                background: '#296D76',
                color: 'white',
              },
            },
            error: {
              style: {
                background: '#DD4949',
                color: 'white',
              },
            },
          }} position="bottom-right" reverseOrder={false} />
          {/* Header, footer, page transition and scroll-to-top live in AppWrapper. */}
          <AppWrapper>{children}</AppWrapper>
        </ConfigProviders>
      </body>
    </html>
  );
}
