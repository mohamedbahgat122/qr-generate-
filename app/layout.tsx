import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Branded QR Code Generator",
  description: "Create a branded QR code with your logo and download it as a PNG.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
