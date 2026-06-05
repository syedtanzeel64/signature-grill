import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSummary from "@/components/CartSummary";
import { CartProvider } from "@/context/CartContext";
import { SettingsProvider } from "@/context/SettingsContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Signature Grill | Premium Fast Food Restaurant",
  description: "Signature Grill is a premium, digital-first fast food dining experience serving gourmet burgers, artisan pizzas, fried chicken, shawarma, and more.",
  keywords: "fast food, premium restaurant, gourmet burgers, pizza, fried chicken, shawarma, online ordering",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`} suppressHydrationWarning>
        <CartProvider>
          <SettingsProvider>
            <Navbar />
            <main className="min-h-screen">{children}</main>
            <CartSummary />
            <Footer />
          </SettingsProvider>
        </CartProvider>
      </body>
    </html>
  );
}
