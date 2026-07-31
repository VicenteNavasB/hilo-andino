import "./globals.css";

export const metadata = {
  title: "Hilo Andino — Dashboard financiero",
  description:
    "Evaluación económica y financiera de 'Hilo Andino', marca de moda sostenible de lana/algodón orgánico con exportación de nicho.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600;6..72,700&family=Work+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-wool text-indigo font-body">{children}</body>
    </html>
  );
}
