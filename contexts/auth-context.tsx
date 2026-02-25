'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { useRouter } from 'next/navigation'

interface MockUser {
  uid: string
  email: string
  displayName: string
}

interface AuthContextType {
  user: MockUser | null
  loading: boolean
  signUp: (email: string, password: string, name: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: false,
  signUp: async () => {},
  signIn: async () => {},
  logout: async () => {}
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(null)
  const router = useRouter()

  const signUp = async (email: string, password: string, name: string) => {
    await new Promise(resolve => setTimeout(resolve, 800))
    setUser({ uid: 'mock-user-1', email, displayName: name })
  }

  const signIn = async (email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 800))
    setUser({ uid: 'mock-user-1', email, displayName: email.split('@')[0] })
  }

  const logout = async () => {
    setUser(null)
    router.push('/login')
  }

  return (
    <AuthContext.Provider value={{ user, loading: false, signUp, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
