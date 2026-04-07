import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { CartProvider } from "@/components/cart/CartProvider";
import { SHOP_NAME } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SHOP_NAME} — The phones you love`,
    template: `%s · ${SHOP_NAME}`,
  },
  description:
    "Manon — a handpicked selection of the latest smartphones, with cash on delivery.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <CartProvider>
          <Nav />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <WhatsAppButton
            variant="floating"
            message="Hi Manon, I'd like some help."
          />
        </CartProvider>
      </body>
    </html>
  );
}
