import "@/app/styles/globals.css";
import { siteMetadata, structuredDataJsonLd } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/react";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import ThemeContextProvider from "./context/theme-context";
import MotionProvider from "@/components/utils/motion-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = siteMetadata;

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#030712" },
    ],
    colorScheme: "dark light",
};

const themeInitScript = `
try {
    var theme = localStorage.getItem('theme');
    var isDark = theme === 'dark' || (theme !== 'light' && !window.matchMedia('(prefers-color-scheme: light)').matches);
    document.documentElement.classList.toggle('dark', isDark);
} catch (err) {}
`;

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="scroll-smooth" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: themeInitScript,
                    }}
                />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(structuredDataJsonLd).replace(
                            /</g,
                            "\\u003c"
                        ),
                    }}
                />
            </head>
            <body
                className={`${inter.className} text-gray-950 background no-scrollbar dark:background-dark dark:text-opacity-95 overflow-y-scroll transition-colors dark:bg-gray-950 dark:bg-gradient-to-r dark:bg-auto dark:text-gray-50 relative`}
            >
                <div
                    className="absolute inset-0 z-0 pointer-events-none hidden dark:block"
                    style={{
                        backgroundColor: '#030712',
                        backgroundImage: `
                            radial-gradient(circle at 25% 25%, #151515 0.5px, transparent 1px),
                            radial-gradient(circle at 75% 75%, #0d0d0d 0.5px, transparent 1px)
                        `,
                        backgroundSize: '10px 10px',
                        imageRendering: 'pixelated',
                    }}
                />
                <div className="relative z-10">
                    <ThemeContextProvider>
                        <MotionProvider>{children}</MotionProvider>
                    </ThemeContextProvider>
                </div>
                <Analytics />
            </body>
        </html>
    );
}
