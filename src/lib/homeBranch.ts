// Where a visitor "belongs". There is no user↔branch relation in the schema
// (a user can buy from any number of branches, by design), so the branch we
// send someone back to has to be reconstructed. Every empty state, every
// post-checkout redirect and every "go see the plans" CTA used to fall back
// to `branches[0]` — and useBranches() had no ORDER BY, so that was an
// arbitrary one of the 21 branches. To a user that reads as "the site changed
// my branch on me".
//
// Resolution order (see useHomeBranch):
//   1. user_metadata.home_branch_slug — stamped on their first purchase
//   2. the branch of their most recent subscription/registration
//   3. the last branch they browsed (remembered here)
//   4. null → the branch picker at "/", which is the only honest answer
// Never branches[0].

const LAST_BRANCH_KEY = 'ldg_last_branch'

export function rememberBranchSlug(slug: string | null | undefined) {
  if (!slug) return
  try {
    localStorage.setItem(LAST_BRANCH_KEY, slug)
  } catch {
    // Safari private mode / storage disabled — the other fallbacks still apply.
  }
}

export function getRememberedBranchSlug(): string | null {
  try {
    return localStorage.getItem(LAST_BRANCH_KEY)
  } catch {
    return null
  }
}

// Builds a branch-scoped path, or falls back to the branch picker when we
// genuinely don't know the branch. Keeps every call site from re-deriving
// `slug ? `/${slug}/${path}` : '/'` (and from producing "/club", which
// matches the /:branchSlug route and renders a 404 "no encontramos la
// sucursal club" — the exact bug seen after subscribing).
export function branchPath(slug: string | null | undefined, path = ''): string {
  if (!slug) return '/'
  return path ? `/${slug}/${path}` : `/${slug}`
}
