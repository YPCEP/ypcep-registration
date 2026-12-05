import type { Metadata } from "next";
import { ReactNode, Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "YPCEP Register",
  description: "Register for the Young Professionals Career Engagement Program."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense>{children}</Suspense>
      </body>
    </html>
  );
}
