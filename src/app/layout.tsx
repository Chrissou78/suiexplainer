import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";
import { ContactButton } from '@/components/ContactButton';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sui Transaction Explainer",
  description: "Understand Sui blockchain transactions in plain English. Powered by SuiNS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
          <ContactButton />
        </Providers>
      </body>
    </html>
  );
}