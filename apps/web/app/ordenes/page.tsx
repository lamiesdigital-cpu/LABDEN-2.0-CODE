"use client";

import Link from "next/link";
import { useState } from "react";

const ESTADOS = [
  "borrador",
  "pendiente",
  "en_revision",
  "en_proceso",
  "terminada",
  "entregada",
  "cancelada",
] as const;

type Estado = (typeof ESTADOS)[number];

type Orden = {
  id: string;
  folio: string;
  paciente: string;
  estado: Estado;
  fecha: string;
};

const ORDENES_EJEMPLO: Orden[] = [
  { id: "1", folio: "ORD-001", paciente: "Juan Pérez", estado: "en_proceso", fecha: "2026-12-15" },
  { id: "2", folio: "ORD-002", paciente: "María López", estado: "pendiente", fecha: "2026-12-16" },
  { id: "3", folio: "ORD-003", paciente: "Carlos Ruiz", estado: "terminada", fecha: "2026-12-14" },
  { id: "4", folio: "ORD-004", paciente: "Ana Gómez", estado: "borrador", fecha: "2026-12-17" },
];

export default function OrdenesPage() {
  const [filtro, setFiltro] = useState<Estado | "todos">("todos");

  const ordenesFiltradas =
    filtro === "todos"
      ? ORDENES_EJEMPLO
      : ORDENES_EJEMPLO.filter((o) => o.estado === filtro);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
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

      <div style={{ marginBottom: "1rem" }}>
        <label>
          Filtrar por estado{" "}
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value as Estado | "todos")}
          >
            <option value="todos">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e.replace("_", " ")}
              </option>
            ))}
          </select>
        </label>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
            <th style={{ padding: "0.5rem" }}>Folio</th>
            <th style={{ padding: "0.5rem" }}>Paciente</th>
            <th style={{ padding: "0.5rem" }}>Estado</th>
            <th style={{ padding: "0.5rem" }}>Fecha</th>
            <th style={{ padding: "0.5rem" }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {ordenesFiltradas.map((orden) => (
            <tr key={orden.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "0.5rem" }}>{orden.folio}</td>
              <td style={{ padding: "0.5rem" }}>{orden.paciente}</td>
              <td style={{ padding: "0.5rem" }}>{orden.estado.replace("_", " ")}</td>
              <td style={{ padding: "0.5rem" }}>{orden.fecha}</td>
              <td style={{ padding: "0.5rem" }}>
                <Link href={`/ordenes/${orden.id}`}>Ver</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {ordenesFiltradas.length === 0 && (
        <p style={{ marginTop: "1rem", color: "#666" }}>No hay órdenes con ese estado.</p>
      )}
    </div>
  );
}
