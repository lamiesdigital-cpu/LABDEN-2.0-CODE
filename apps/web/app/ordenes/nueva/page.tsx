"use client";

import { useState } from "react";

const TIPOS_TRABAJO = ["Fija", "Removible", "Implante", "Barras"] as const;
type TipoTrabajo = (typeof TIPOS_TRABAJO)[number];

export default function NuevaOrdenPage() {
  const [tipoTrabajo, setTipoTrabajo] = useState<TipoTrabajo>("Fija");
  const [paciente, setPaciente] = useState("");
  const [notas, setNotas] = useState("");

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <h1>Nueva orden</h1>

      <section style={{ marginBottom: "1.5rem" }}>
        <label>
          Paciente
          <input
            value={paciente}
            onChange={(e) => setPaciente(e.target.value)}
            style={{ display: "block", width: "100%", marginTop: 4 }}
            placeholder="Nombre del paciente"
          />
        </label>
      </section>

      <section style={{ marginBottom: "1.5rem" }}>
        <div style={{ marginBottom: 8 }}>Tipo de trabajo</div>
        <div style={{ display: "flex", gap: 8 }}>
          {TIPOS_TRABAJO.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setTipoTrabajo(tipo)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: 999,
                border: "1px solid #ccc",
                background: tipoTrabajo === tipo ? "#1e40af" : "#fff",
                color: tipoTrabajo === tipo ? "#fff" : "#000",
                cursor: "pointer",
              }}
            >
              {tipo}
            </button>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "1.5rem" }}>
        <h2>Odontograma</h2>
        <div
          style={{
            border: "1px dashed #999",
            height: 220,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#666",
            background: "#fafafa",
          }}
        >
          Odontograma interactivo (placeholder)
          <br />
          Tipo actual: {tipoTrabajo}
        </div>
      </section>

      <section style={{ marginBottom: "1.5rem" }}>
        <label>
          Notas
          <textarea
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            rows={4}
            style={{ display: "block", width: "100%", marginTop: 4 }}
          />
        </label>
      </section>

      <div style={{ display: "flex", gap: 12 }}>
        <button type="button" style={{ padding: "0.6rem 1.2rem" }}>
          Guardar borrador
        </button>
        <button
          type="button"
          style={{
            padding: "0.6rem 1.2rem",
            background: "#1e40af",
            color: "#fff",
            border: "none",
          }}
        >
          Enviar orden
        </button>
      </div>
    </div>
  );
}
