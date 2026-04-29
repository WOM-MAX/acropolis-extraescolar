import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["400", "500", "700", "800"], // Estándares requeridos: 400 normal, 700-800 títulos
});

export const metadata: Metadata = {
  title: "Colegio Acrópolis Extraescolar | Inscripciones",
  description: "Plataforma de inscripciones para actividades extraescolares del Colegio Acrópolis. Talleres, cursos, conversatorios y más.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className={cn("min-h-screen font-sans antialiased", outfit.variable)}>
        {children}
      </body>
    </html>
  );
}
