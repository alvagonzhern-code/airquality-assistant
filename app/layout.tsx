import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Técnico Calidad del Aire - Asistente Teledyne",
  description: "Asistente técnico para manuales de instrumentación Teledyne API",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
