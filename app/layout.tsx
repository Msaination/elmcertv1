import type { Metadata } from "next";
import "./globals.css";
import "./certificate-plate.css";

export const metadata: Metadata = {
  title: "ELM Certificate",
  description: "Generate Emalahleni Local Municipality retirement certificates.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
