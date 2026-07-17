import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ChefConnect — Book World-Class Private Chefs",
    template: "%s | ChefConnect",
  },
  description:
    "ChefConnect connects you with top-rated private chefs for weddings, birthdays, corporate events, and intimate dinners. Discover, book, and enjoy unforgettable culinary experiences.",
  keywords: [
    "private chef",
    "book a chef",
    "personal chef",
    "catering",
    "chef booking",
    "ChefConnect",
  ],
  openGraph: {
    title: "ChefConnect — Book World-Class Private Chefs",
    description:
      "Discover and book top private chefs for any occasion. Premium culinary experiences at your table.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
