import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../context/AuthContext'
import { api } from '../../services/api'
import { getPublicUser, getSupabaseClient, isSupabaseConfigured } from '../../services/supabase'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured()) return undefined
    let active = true
    const supabase = getSupabaseClient()

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error('Unable to restore the Supabase session.', error)
        setUser(data.session?.user ? getPublicUser(data.session.user) : null)
        setLoading(false)
        if (data.session) {
          api.getMe()
            .then((profile) => {
              if (active) setUser(profile)
            })
            .catch((profileError) => {
              if (active) console.error('Unable to load the teacher profile.', profileError)
            })
        }
      })
      .catch((error) => {
        if (!active) return
        console.error('Unable to restore the Supabase session.', error)
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser((current) => {
        if (!session?.user) return null
        return current?.id === session.user.id ? current : getPublicUser(session.user)
      })
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      async login(username, password) {
        const teacher = await api.loginWithUsername(username, password)
        setUser(teacher)
        return teacher
      },
      async logout() {
        const { error } = await getSupabaseClient().auth.signOut()
        if (error) throw error
        setUser(null)
      },
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
