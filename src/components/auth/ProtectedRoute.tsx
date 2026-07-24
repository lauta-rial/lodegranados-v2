import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return null

  if (!user) {
    // pathname + search, not pathname alone — a gated page reached with query
    // params (a checkout return, a filtered listing) came back stripped after
    // logging in, which silently changed what the user was looking at.
    return <Navigate to="/login" state={{ from: `${location.pathname}${location.search}` }} replace />
  }

  return <>{children}</>
}
