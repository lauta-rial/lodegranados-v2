import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useBranches } from '@/hooks/useBranches'
import { getRememberedBranchSlug } from '@/lib/homeBranch'

// The user's own branch, best-effort — see src/lib/homeBranch.ts for why this
// has to be reconstructed rather than read off a column.
//
// Returns a slug or null. null means "we really don't know", and the caller
// should send them to the branch picker at "/" — never to an arbitrary branch.
export function useHomeBranch(): { slug: string | null; isLoading: boolean } {
  const { user } = useAuth()
  const { data: branches, isLoading: branchesLoading } = useBranches()

  // 1. Explicit preference, stamped on their first completed purchase.
  //    Validated against the real branch list so a stale/renamed slug from an
  //    old session can't produce a 404 link.
  const metaSlug = user?.user_metadata?.home_branch_slug as string | undefined
  const metaValid = metaSlug && branches?.some((b) => b.slug === metaSlug) ? metaSlug : null

  // 2. Where they last actually bought something. Only queried when there's no
  //    explicit preference to use — no point paying for it otherwise.
  const { data: purchasedBranchId, isLoading: purchaseLoading } = useQuery<string | null>({
    queryKey: ['home-branch-from-purchases', user?.id],
    queryFn: async () => {
      const { data: subs } = await supabase
        .from('subscriptions')
        .select('branch_id')
        .eq('user_id', user!.id)
        .not('branch_id', 'is', null)
        .order('created_at', { ascending: false })
        .limit(1)
      if (subs?.[0]?.branch_id) return subs[0].branch_id

      const { data: regs } = await supabase
        .from('registrations')
        .select('events(branch_id)')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(1)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (regs?.[0] as any)?.events?.branch_id ?? null
    },
    // Wait for branches to load before deciding. metaValid is computed from
    // `branches?.some(...)`, which is null while branches is still loading —
    // so without the `!branchesLoading` guard this query fires on every
    // authenticated page load even for users whose home_branch_slug is set and
    // would make it moot the instant branches resolves.
    enabled: !!user?.id && !branchesLoading && !metaValid,
    staleTime: 5 * 60 * 1000,
  })

  const purchasedSlug = purchasedBranchId
    ? branches?.find((b) => b.id === purchasedBranchId)?.slug ?? null
    : null

  // 3. The last branch they browsed, this device.
  const remembered = getRememberedBranchSlug()
  const rememberedValid = remembered && branches?.some((b) => b.slug === remembered) ? remembered : null

  return {
    slug: metaValid ?? purchasedSlug ?? rememberedValid,
    isLoading: branchesLoading || (!!user?.id && !metaValid && purchaseLoading),
  }
}

// Stamps the branch a purchase was made in as the user's home branch, once.
// Deliberately does NOT overwrite an existing preference: someone who bought
// in Pichincha and then once in Funes should keep landing on Pichincha.
export async function rememberHomeBranchOnce(slug: string | null | undefined) {
  if (!slug) return
  const { data } = await supabase.auth.getUser()
  if (!data.user) return
  if (data.user.user_metadata?.home_branch_slug) return
  await supabase.auth.updateUser({ data: { home_branch_slug: slug } })
}
