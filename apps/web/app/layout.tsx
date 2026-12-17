export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <nav style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}>
          <strong>LABDEN 2.0</strong>
          {" | "}
          <a href="/">Inicio</a>
          {" | "}
          <a href="/ordenes">Órdenes</a>
          {" | "}
          <a href="/produccion">Producción</a>
          {" | "}
          <a href="/inventarios">Inventarios</a>
          {" | "}
          <a href="/logistica">Logística</a>
          {" | "}
          <a href="/finanzas">Finanzas</a>
          {" | "}
          <a href="/configuracion">Configuración</a>
        </nav>
        <main style={{ padding: "1rem" }}>{children}</main>
      </body>
    </html>
  );
}
