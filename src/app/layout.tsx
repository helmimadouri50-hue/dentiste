import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cabinet Dentaire Dentistria | Prise de rendez-vous en ligne",
  description: "Prenez rendez-vous en ligne avec le Dr. Sarah Bensaid au cabinet dentaire Dentistria. Soins bucco-dentaires premium, implants dentaires, esthétique du sourire et urgences à Paris.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
