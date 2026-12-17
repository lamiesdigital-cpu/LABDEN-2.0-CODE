# LABDEN 2.0

Código del nuevo ERP multi-tenant para laboratorios dentales.

Destilado de:
- Web-LABDEN (producto comercial actual)
- inovatech-erp (piloto de profundidad operativa)

## Stack

- TypeScript
- Next.js (frontend)
- Hono (API)
- Drizzle + PostgreSQL
- Turborepo

## Verificación local (sin GitHub Actions)

Todos los checks se corren en tu Mac antes de hacer push:

```bash
npm run verificar
```

Esto incluye lint, typecheck, tests y gitleaks.

## Ramas

- `main`: producción
- `dev`: integración

Todo cambio va por PR a `dev`. Solo David autoriza el pase a `main`.
