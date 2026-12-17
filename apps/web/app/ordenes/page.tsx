import Link from "next/link";

export default function OrdenesPage() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Órdenes</h1>
        <Link
          href="/ordenes/nueva"
          style={{
            padding: "0.5rem 1rem",
            background: "#1e40af",
            color: "#fff",
            borderRadius: 6,
            textDecoration: "none",
          }}
        >
          Nueva orden
        </Link>
      </div>
      <p>Lista de órdenes (esqueleto).</p>
      <p><em>Pendiente: tabla con estados, filtros y acciones.</em></p>
    </div>
  );
}
