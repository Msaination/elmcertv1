import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import "./certificate-plate.css";
import "./workspace.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "ELM Certificate",
  description: "Generate Emalahleni Local Municipality retirement certificates.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
