import { useMemo, useState } from 'react'
import { AuthContext } from '../context/AuthContext'
import { authenticate, clearSession, loadSession, saveSession } from '../../models/userModel'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession)

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login(username, password) {
        const teacher = authenticate(username, password)
        if (teacher) {
          saveSession(teacher)
          setUser(teacher)
        }
        return teacher
      },
      logout() {
        clearSession()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
