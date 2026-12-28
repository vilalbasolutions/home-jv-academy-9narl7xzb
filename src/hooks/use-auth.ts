import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'

/** Utilizador autenticado do PocketBase (coleção users). */
export interface AuthUser {
  id: string
  email: string
  name?: string
}

interface AuthState {
  /** Utilizador atual (null quando não autenticado). */
  user: AuthUser | null
  /** true enquanto o authStore hidrata a partir do localStorage. */
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  signup: (email: string, password: string, name: string) => Promise<AuthUser>
  logout: () => void
}

/**
 * Wrapper do pb.authStore do PocketBase:
 * mantém o estado de autenticação reativo em toda a app.
 */
export function useAuth(): AuthState {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const model = pb.authStore.record
    return model && model.id ? { id: model.id, email: model.email, name: model.get('name') } : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sync = () => {
      const model = pb.authStore.record
      setUser(
        model && model.id ? { id: model.id, email: model.email, name: model.get('name') } : null,
      )
    }
    // pocketbase: authStore emite 'change' e onChange devolve a função de unsubscribe
    const unsubscribe = pb.authStore.onChange(sync)
    setLoading(false)
    return unsubscribe
  }, [])

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const auth = await pb.collection('users').authWithPassword(email, password)
    return { id: auth.record.id, email: auth.record.email, name: auth.record.get('name') }
  }

  const signup = async (email: string, password: string, name: string): Promise<AuthUser> => {
    const record = await pb
      .collection('users')
      .create({ email, password, passwordConfirm: password, name })
    // Login automático logo após o cadastro
    const auth = await pb.collection('users').authWithPassword(email, password)
    return {
      id: record.id || auth.record.id,
      email: auth.record.email,
      name: auth.record.get('name'),
    }
  }

  const logout = () => pb.authStore.clear()

  return { user, loading, login, signup, logout }
}
