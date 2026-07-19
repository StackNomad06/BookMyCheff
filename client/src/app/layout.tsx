import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const plusJakartaSans = localFont({
  src: [
    { path: "../../public/fonts/PlusJakartaSans-Light.ttf", weight: "300" },
    { path: "../../public/fonts/PlusJakartaSans-Regular.ttf", weight: "400" },
    { path: "../../public/fonts/PlusJakartaSans-Medium.ttf", weight: "500" },
    { path: "../../public/fonts/PlusJakartaSans-SemiBold.ttf", weight: "600" },
    { path: "../../public/fonts/PlusJakartaSans-Bold.ttf", weight: "700" },
    { path: "../../public/fonts/PlusJakartaSans-ExtraBold.ttf", weight: "800" },
  ],
  variable: "--font-plus-jakarta-sans",
});

const spaceMono = localFont({
  src: "../../public/fonts/SpaceMono-Regular.ttf",
  variable: "--font-space-mono",
  weight: "400",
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
      <body className={`${plusJakartaSans.variable} ${spaceMono.variable} antialiased`}>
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
