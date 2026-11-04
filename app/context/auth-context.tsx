'use client'

import { createContext, useEffect, useCallback, useState} from 'react'

import type { AuthUserResponse } from '../types/auth-api'

import { GetAuthenticatedUser } from '../services/auth/get-authenticated-user'

interface IAuthContextData {
  user: AuthUserResponse | null
  loading: boolean
  profileCompleted: boolean
  SetUser: (user: AuthUserResponse | null) => void
  RefreshUser: () => Promise<void>
}

export const AuthContext = createContext<IAuthContextData | null>(null)

interface IAuthProvider {
  children: React.ReactNode
}

export function AuthProvider({ children }: IAuthProvider) {
  const [ user, setUser ] = useState<AuthUserResponse | null>(null)
  const [ loading, setLoading ] = useState(true)

  const profileCompleted = Boolean(
    user?.name?.trim() && 
    user?.username?.trim() &&
    user?.city?.trim() &&
    user?.state?.trim() &&
    user?.country?.trim()
  )

  function SetUser(user: AuthUserResponse | null) {
    setUser(user)
  }
  
  const RefreshUser = useCallback(async() => {
    try {
      const response = await GetAuthenticatedUser()
      setUser(response?.user ?? null)
    } catch (error) {
      console.error("Failed to Authenticate User", error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function RestoreSession() {
      try {
        const response = await GetAuthenticatedUser()
        if(!cancelled) {
          setUser(response?.user ?? null)
        }
      } catch (error) {
        if(!cancelled) {
          console.error("Failed to Authenticate user", error)
          setUser(null)
        }
      } finally {
        if(!cancelled) {
          setLoading(false)
        }
      }
    }

    void RestoreSession()

    return () => {
      cancelled = true
    }
  }, [])

  return(
    <AuthContext.Provider
      value={{
        user,
        loading,
        profileCompleted,
        SetUser,
        RefreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}