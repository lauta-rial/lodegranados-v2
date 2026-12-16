# Plan: entorno `dev` aislado (dev.lodegranado.club + Supabase separado)

Objetivo: tener **dos ambientes de verdad**, con el mismo código, sin que probar
en dev toque nada de producción.

| | Producción | Dev / Staging |
|---|---|---|
| Branch git | `main` | `dev` |
| URL | `www.lodegranado.club` | `dev.lodegranado.club` |
| Scope Vercel | Production | Preview |
| Supabase | proyecto actual (`ccmjlbkvafkwyvehktxt`) | **proyecto nuevo** |
| MercadoPago | token producción (`APP_USR-`) | token **test** (`TEST-`) |
| Datos | reales | de prueba, descartables |

Clave: `src/lib/supabase.ts` lee `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
de env vars → **no se toca una línea de código**. La misma build pega a un
backend u otro según el scope de Vercel.

---

## Fase 1 — Branch `dev` + dominio

- [ ] Crear branch `dev` desde `main` y pushear.
- [ ] Vercel → Settings → Domains → **Add** `dev.lodegranado.club`, y en su config
      asignarlo a la **branch git `dev`** (Preview). Así cada push a `dev` actualiza
      esa URL fija.
- [ ] GoDaddy → agregar record que muestre Vercel para el subdominio:
      `CNAME dev → cname.vercel-dns.com` (o el host `*.vercel-dns-017.com` que indique).
- [ ] Esperar SSL (Vercel lo emite solo). Verificar `https://dev.lodegranado.club`.

## Fase 2 — Supabase de dev (proyecto nuevo)

- [ ] Crear proyecto Supabase `lodegranados-dev` (misma org). Nota: free tier permite
      2 proyectos; si ya hay otro, puede requerir plan pago.
- [ ] Aplicar **todas** las migraciones de `supabase/migrations/*.sql` al proyecto dev
      (idéntico schema). Vía `supabase db push` linkeado a dev, o `apply_migration` por MCP
      sobre el `project_id` de dev.
- [ ] Deployar las **7 edge functions** al proyecto dev:
      `assign-host`, `create-mp-preference`, `create-mp-subscription`, `invite-sommelier`,
      `manage-staff`, `mp-webhook`, `send-email`. (Respetar `verify_jwt:false` donde
      corresponde — ver create-mp-subscription.)
- [ ] Secrets del proyecto dev:
  - `MP_ACCESS_TOKEN` = **por ahora el mismo valor que prod** (`APP_USR-`). El token vive
    como secret (lo lee `getBranchMp` en `_shared/mp.ts`, no está hardcodeado), así que
    para separarlo después = **cambiar solo este secret** en el proyecto de dev, sin tocar
    código ni redeployar el front.
  - `MP_WEBHOOK_SECRET`, `RESEND_API_KEY` (el mismo por ahora), `SITE_URL=https://dev.lodegranado.club`
- [ ] Auth del proyecto dev:
  - Habilitar email/password + Google.
  - URL Configuration → Site URL `https://dev.lodegranado.club`; Redirect URLs
    `https://dev.lodegranado.club/**`.
  - Google OAuth: agregar el **callback del proyecto dev**
    (`https://<ref-dev>.supabase.co/auth/v1/callback`) al cliente de Google.
- [ ] Seed de datos dev: sucursales, planes, algunas catas/cursos, y las cuentas de test
      (superadmin, admins de sucursal, compradores). Script de seed reutilizable.

## Fase 3 — Env vars por scope en Vercel

- [ ] Vercel → Settings → Environment Variables:
  - `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`:
    - Scope **Production** → valores del Supabase de prod.
    - Scope **Preview** → valores del Supabase de dev.
  - (Si hoy están en "All Environments", separarlos: Production con prod, Preview con dev.)
- [ ] Redeploy de `dev` para que tome las vars de Preview. Verificar en
      `dev.lodegranado.club` que pega al Supabase de dev (p. ej. datos distintos).

## Fase 4 — Flujo de migraciones (dev → prod)

Regla de oro: **migraciones aditivas y compatibles hacia atrás** (agregar columna
nullable, no renombrar/borrar en caliente), para que el front viejo no se rompa en
la ventana entre deploy de DB y de front.

1. Escribir la migración en `supabase/migrations/`.
2. Aplicarla al **Supabase de dev**. Testear en `dev.lodegranado.club`.
3. Merge `dev` → `main` (deploya prod).
4. Aplicar la **misma** migración al Supabase de prod.
5. Edge functions: deployar primero a dev, luego a prod al promover.

## Fase 5 — Tests e2e contra dev

- [ ] Correr la suite apuntando a dev antes de promover:
      `E2E_BASE_URL=https://dev.lodegranado.club` + `SUPABASE_SERVICE_ROLE_KEY` del proyecto dev.
- [ ] Guardar esos valores en un `.env.dev` (no commitear) o pasarlos inline.
- [ ] Verde en dev = luz verde para mergear a `main`.

## Fase 6 — Flujo de trabajo diario

1. Feature branch → PR a `dev`.
2. Merge a `dev` → auto-deploy a `dev.lodegranado.club`.
3. Aplicar migraciones a dev (si hay) + correr e2e contra dev.
4. Verde → merge `dev` → `main` → auto-deploy a `www.lodegranado.club`.
5. Aplicar las mismas migraciones a prod + deployar edge functions a prod.

---

## Gotchas / decisiones

- **MP en dev = sandbox (TEST-):** para probar el *flujo* sin cobros reales. Ojo: el
  preapproval del Club en sandbox puede dar "una de las partes es de prueba" con
  vendedor real + comprador test; en dev ambos son de test, así que sirve para el flujo.
- **Google OAuth:** cada proyecto Supabase tiene su propio callback → el cliente de
  Google debe listar el callback de prod **y** el de dev.
- **Free tier:** 2 proyectos Supabase gratis por org; revisar límites de uso.
- **Nunca** apuntar el webhook de dev a prod ni viceversa (secrets separados).

## Quién hace qué

- **Yo (Claude):** branch `dev`, agregar dominio a Vercel por CLI, crear proyecto
  Supabase dev + migraciones + edge functions + secrets + seed, configurar env vars por
  scope (las que se puedan por CLI/MCP), preparar el `.env.dev` y correr los e2e.
- **Vos:** el DNS en GoDaddy (CNAME `dev`), y lo que solo se toca por dashboard:
  Auth URL config de dev + agregar el callback de dev al cliente de Google + confirmar
  el costo si el proyecto Supabase de dev no entra en free tier.
