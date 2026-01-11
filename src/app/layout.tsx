import "~/styles/globals.css";

import { GeistSans } from "geist/font/sans";
import { type Metadata } from "next";
import { ClerkProvider } from '@clerk/nextjs'
import { TRPCReactProvider } from "~/trpc/react";
import { Toaster } from "sonner";
import { ThemeProvider } from "~/app/components/theme-provider";



export const metadata: Metadata = {
  title: "Victoria AI - AI-Powered Development Assistant",
  description: "Victoria AI helps you understand codebases, analyze repositories, and transcribe meetings with advanced AI. Connect your GitHub repository and get intelligent insights instantly.",
  keywords: ["AI", "development", "code analysis", "GitHub", "repository", "meeting transcription", "developer tools"],
  authors: [{ name: "Victoria AI Team" }],
  creator: "Victoria AI",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://victoriaai.com",
    title: "Victoria AI - AI-Powered Development Assistant",
    description: "Victoria AI helps you understand codebases, analyze repositories, and transcribe meetings with advanced AI.",
    siteName: "Victoria AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "Victoria AI - AI-Powered Development Assistant",
    description: "Victoria AI helps you understand codebases, analyze repositories, and transcribe meetings with advanced AI.",
  },
  icons: [
    { rel: "icon", url: "/favicon.ico" },
    { rel: "icon", url: "/favicon.svg", type: "image/svg+xml" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${GeistSans.variable}`} suppressHydrationWarning>
        <body>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <TRPCReactProvider>{children}</TRPCReactProvider>
            <Toaster richColors/>
          </ThemeProvider>
          <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        </body>
      </html>
    </ClerkProvider>
  );
}
