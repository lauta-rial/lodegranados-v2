// Demo mode — the current deployment is a demo scoped to a single branch
// (Pichincha). Everything here GATES UI entry points only; it removes no
// functionality: the cursos routes/pages (/:branch/cursos, CursoDetail) and
// every other branch's data stay fully intact. To restore the full site after
// the demo, flip these flags (or delete their usages).
export const DEMO = {
  enabled: true,

  // Only this branch is reachable from the landing. Other branches still render
  // their card (the client asked to keep them visible) but don't link anywhere.
  accessibleBranchSlug: 'pichincha',

  // Hide every cursos entry point — landing experience card, navbar link,
  // footer link — without touching the cursos routes or admin. Cursos still
  // work if you know the URL; they're just not advertised.
  hideCursos: true,
}

export function isBranchAccessible(slug: string | null | undefined): boolean {
  if (!DEMO.enabled) return true
  return slug === DEMO.accessibleBranchSlug
}
