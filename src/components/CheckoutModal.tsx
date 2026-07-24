import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { X, ShieldCheck, ArrowLeft } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'

const field =
  'w-full rounded-lg border border-[var(--color-parchment)] bg-white px-3 py-2.5 text-sm text-[var(--color-dark)] placeholder-[var(--color-muted)] focus:border-[var(--color-wine)] focus:outline-none focus:ring-1 focus:ring-[var(--color-wine)] transition-colors'

type Props = {
  open: boolean
  onClose: () => void
  onConfirm: (name: string, email: string) => void
  title: string
  price: number | null
  spots?: number
  loading: boolean
  error: string | null
}

// The gate a logged-out visitor hits when they try to buy. It used to be a
// bare guest form (name + email) with no way to sign in at all — no Google, no
// link to /login or /register — even though having an account is what makes
// the purchase show up in Mi Cuenta afterwards, with its QR. Now it leads with
// the account options and keeps guest checkout as the explicit third choice.
export function CheckoutModal({ open, onClose, onConfirm, title, price, spots = 1, loading, error }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [guest, setGuest] = useState(false)
  const { signInWithGoogle } = useAuth()
  const location = useLocation()

  // Come back to exactly this page after authenticating, so the visitor lands
  // on the cata/curso/plan they were buying instead of the branch picker.
  const returnTo = `${location.pathname}${location.search}`

  if (!open) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onConfirm(name, email)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-cream)] hover:text-[var(--color-dark)] transition-colors"
        >
          <X size={17} />
        </button>

        <h2 className="font-display text-2xl text-[var(--color-dark)]">
          {guest ? 'Completá tus datos' : 'Antes de continuar'}
        </h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          {title}
          {price != null && (
            <> · <span className="font-semibold text-[var(--color-wine)]">{formatPrice(price * spots)}</span></>
          )}
          {spots > 1 && <span className="ml-1 text-[var(--color-muted)]">({spots} entradas)</span>}
        </p>

        {guest ? (
          <>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--color-dark)]">
                  Nombre completo
                </label>
                <input
                  required
                  autoFocus
                  className={field}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan García"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--color-dark)]">
                  Email
                </label>
                <input
                  required
                  type="email"
                  className={field}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan@email.com"
                />
                <p className="mt-1.5 text-xs text-[var(--color-muted)]">
                  Te mandamos las entradas a este email.
                </p>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 h-12 w-full rounded-full bg-[var(--color-wine)] text-sm font-medium text-white transition-colors hover:bg-[var(--color-wine-dark)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Redirigiendo…' : 'Continuar al pago'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setGuest(false)}
              className="mt-4 flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-dark)] transition-colors"
            >
              <ArrowLeft size={12} /> Volver
            </button>
          </>
        ) : (
          <>
            <p className="mt-5 text-sm text-[var(--color-dark-muted)]">
              Con una cuenta guardás tus entradas y su código QR en <strong>Mi cuenta</strong>, y no tenés que volver a cargar tus datos.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => signInWithGoogle(returnTo).catch(() => {})}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[var(--color-parchment)] bg-white text-sm font-medium text-[var(--color-dark)] transition-colors hover:bg-[var(--color-cream-dark)]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Continuar con Google
              </button>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  state={{ from: returnTo }}
                  className="flex h-11 items-center justify-center rounded-full border border-[var(--color-wine)] text-sm font-medium text-[var(--color-wine)] transition-colors hover:bg-[var(--color-wine)]/5"
                >
                  Ingresar
                </Link>
                <Link
                  to="/register"
                  state={{ from: returnTo }}
                  className="flex h-11 items-center justify-center rounded-full bg-[var(--color-wine)] text-sm font-medium text-white transition-colors hover:bg-[var(--color-wine-dark)]"
                >
                  Crear cuenta
                </Link>
              </div>
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--color-parchment)]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-3 text-xs text-[var(--color-muted)]">o</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGuest(true)}
              className="h-11 w-full rounded-full border border-[var(--color-parchment)] text-sm font-medium text-[var(--color-dark-muted)] transition-colors hover:bg-[var(--color-cream-dark)]"
            >
              Comprar sin cuenta
            </button>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}
          </>
        )}

        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-[var(--color-muted)]">
          <ShieldCheck size={13} />
          Pago seguro vía MercadoPago
        </div>
      </div>
    </div>
  )
}
