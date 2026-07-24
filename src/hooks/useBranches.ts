import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Branch } from '@/types/database'

export function useBranches() {
  return useQuery<Pick<Branch, 'id' | 'slug' | 'name' | 'phone'>[]>({
    queryKey: ['branches'],
    queryFn: async () => {
      // ORDER BY is not cosmetic here: callers used to index into this list
      // (`branches[0]`) as a "default branch", and without an explicit order
      // Postgres is free to return the 21 branches in any order at all — so
      // the "default" changed between page loads. Those call sites are gone
      // (see useHomeBranch), but an unordered branch list is still wrong for
      // every picker that renders it.
      const { data } = await supabase.from('branches').select('id, slug, name, phone').order('name')
      return data ?? []
    },
    staleTime: Infinity,
  })
}
