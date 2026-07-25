import { Link } from 'react-router-dom'
import { Wine, MapPin, User, Loader2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useHomeBranch } from '@/hooks/useHomeBranch'
import { branchPath } from '@/lib/homeBranch'

export function Bienvenido() {
  const { user } = useAuth()
  const { slug: homeSlug, isLoading } = useHomeBranch()
  const name = user?.email?.split('@')[0] ?? ''

  // This page is where the account-confirmation link lands, and that link is
  // opened from an email client — often in a fresh tab, sometimes in another
  // browser — so there's no in-app navigation state to return to. It used to
  // push everyone to the branch picker unconditionally. When we do know their
  // branch (remembered from browsing, or from an earlier purchase), take them
  // there instead of making them choose again.
  const hasBranch = !!homeSlug

  // Resolving the home branch touches the branch list (and possibly the
  // purchase history), so it isn't known on first paint. Deciding the CTA
  // before it resolves would flash "Elegí tu sucursal" → "/" and could send a
  // user who taps during that window to the picker despite having a home
  // branch. Hold the action area until it settles.
  if (isLoading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-wine)]/10">
          <Wine size={36} className="text-[var(--color-wine)]" />
        </div>
        <h1 className="mt-8 font-display text-4xl font-light text-[var(--color-dark)]">
          ¡Bienvenido/a{name ? `, ${name}` : ''}!
        </h1>
        <p className="mt-4 text-[var(--color-dark-muted)]">Tu cuenta fue confirmada.</p>
        <div className="mt-10 flex items-center justify-center text-[var(--color-muted)]">
          <Loader2 size={20} className="animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-wine)]/10">
        <Wine size={36} className="text-[var(--color-wine)]" />
      </div>

      <h1 className="mt-8 font-display text-4xl font-light text-[var(--color-dark)]">
        ¡Bienvenido/a{name ? `, ${name}` : ''}!
      </h1>
      <p className="mt-4 text-[var(--color-dark-muted)]">
        {hasBranch
          ? 'Tu cuenta fue confirmada. Ya sos parte de la comunidad Lo de Granados — te esperan catas, cursos y el Club DeVinos.'
          : 'Tu cuenta fue confirmada. Ya sos parte de la comunidad Lo de Granados — elegí tu sucursal para descubrir catas, cursos y el Club DeVinos.'}
      </p>

      <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          to={branchPath(homeSlug)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-wine)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--color-wine-dark)]"
        >
          <MapPin size={16} />
          {hasBranch ? 'Ir a mi sucursal' : 'Elegí tu sucursal'}
        </Link>
        <Link
          to="/mi-cuenta"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--color-parchment)] px-6 text-sm font-medium text-[var(--color-dark-muted)] transition-colors hover:bg-[var(--color-cream-dark)]"
        >
          <User size={16} />
          Mi cuenta
        </Link>
      </div>

      {hasBranch && (
        <Link
          to="/"
          className="mt-6 inline-block text-xs text-[var(--color-muted)] hover:text-[var(--color-dark)] transition-colors"
        >
          Ver todas las sucursales
        </Link>
      )}
    </div>
  )
}
