import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/Header";
import { restoreTheme } from "@/components/Theme";
import { ZipProvider } from "@/components/Zip";
import "./globals.css";
import "./pages.css";

// Kept in the project so the site never falls back to a wider font when Google Fonts can't be reached.
const sans = localFont({ src: "./fonts/host-grotesk-latin.woff2", weight: "300 800", variable: "--font-sans", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains-mono-latin.woff2", weight: "100 800", variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "MyLearning", template: "%s · MyLearning" },
  description: "What I learned in frontend, backend, Web3, AI/ML, DSA and DevOps. Try each idea live, then copy the code or the AI prompt.",
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body>
        <ZipProvider>
          <a className="skip" href="#main">Skip to content</a>
          <Header />
          {children}
        </ZipProvider>
        <Analytics />
      </body>
    </html>
  );
}
