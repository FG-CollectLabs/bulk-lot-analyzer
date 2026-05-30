import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { auth, googleProvider } from '../firebase'

const ALLOWED_EMAIL = 'nguye208@gmail.com'

interface Props {
  children: React.ReactNode
}

export function AuthGate({ children }: Props) {
  const [user, setUser] = useState<User | null | undefined>(undefined)

  useEffect(() => {
    return onAuthStateChanged(auth, setUser)
  }, [])

  if (user === undefined) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-sm">Loading…</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 flex flex-col items-center gap-4 w-80">
          <h1 className="text-xl font-semibold text-sky-300">Bulk Lot Analyzer</h1>
          <p className="text-slate-400 text-sm text-center">Sign in to continue</p>
          <button
            onClick={() => signInWithPopup(auth, googleProvider)}
            className="w-full bg-white text-slate-900 font-medium py-2 px-4 rounded hover:bg-slate-100 text-sm"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    )
  }

  if (user.email !== ALLOWED_EMAIL) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 flex flex-col items-center gap-4 w-80">
          <h1 className="text-xl font-semibold text-rose-400">Access Denied</h1>
          <p className="text-slate-400 text-sm text-center">
            {user.email} is not authorized.
          </p>
          <button
            onClick={() => signOut(auth)}
            className="text-slate-500 hover:text-slate-300 text-sm underline"
          >
            Sign out
          </button>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
