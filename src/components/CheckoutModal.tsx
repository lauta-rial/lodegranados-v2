import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { X, ShieldCheck, ArrowLeft } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { GoogleButton } from '@/pages/auth-shared'
import { saveCheckoutIntent, type CheckoutIntent } from '@/lib/checkoutIntent'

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
  // What the visitor is trying to buy. Persisted before any auth navigation so
  // the purchase resumes automatically once they come back signed in (see
  // useResumeCheckout). Omit to disable resume (still fully functional).
  intent?: CheckoutIntent
}

// The gate a logged-out visitor hits when they try to buy. It used to be a
// bare guest form (name + email) with no way to sign in at all — no Google, no
// link to /login or /register — even though having an account is what makes
// the purchase show up in Mi Cuenta afterwards, with its QR. Now it leads with
// the account options and keeps guest checkout as the explicit third choice.
export function CheckoutModal({ open, onClose, onConfirm, title, price, spots = 1, loading, error, intent }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [guest, setGuest] = useState(false)
  const location = useLocation()

  // The modal is rendered unconditionally by its parents (open toggles render,
  // it never unmounts — `if (!open) return null` below), so its state would
  // otherwise persist between openings: reopen after a guest-form session and
  // you'd skip the account-first screen and see stale, pre-filled data. Reset
  // to the initial screen every time it opens.
  useEffect(() => {
    if (open) {
      setGuest(false)
      setName('')
      setEmail('')
    }
  }, [open])

  // Come back to exactly this page after authenticating, so the visitor lands
  // on the cata/curso/plan they were buying instead of the branch picker.
  const returnTo = `${location.pathname}${location.search}`
  // Runs right before any auth navigation (Google redirect, or route change to
  // login/register) so the in-progress purchase can resume on return.
  const persistIntent = () => {
    if (intent) saveCheckoutIntent(intent)
  }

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
              <GoogleButton next={returnTo} onBeforeAuth={persistIntent} />

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  state={{ from: returnTo }}
                  onClick={persistIntent}
                  className="flex h-11 items-center justify-center rounded-full border border-[var(--color-wine)] text-sm font-medium text-[var(--color-wine)] transition-colors hover:bg-[var(--color-wine)]/5"
                >
                  Ingresar
                </Link>
                <Link
                  to="/register"
                  state={{ from: returnTo }}
                  onClick={persistIntent}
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
