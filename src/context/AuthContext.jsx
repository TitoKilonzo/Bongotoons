import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService, profileService } from '../lib/appwrite'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load current user on mount
  const loadUser = useCallback(async () => {
    try {
      const currentUser = await authService.getCurrentUser()
      if (currentUser) {
        setUser(currentUser)
        const userProfile = await profileService.getProfile(currentUser.$id)
        setProfile(userProfile)
      }
    } catch {
      setUser(null)
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadUser() }, [loadUser])

  const register = async (email, password, name) => {
    const u = await authService.register(email, password, name)
    setUser(u)
    const p = await profileService.getProfile(u.$id)
    setProfile(p)
    return u
  }

  const login = async (email, password) => {
    await authService.login(email, password)
    await loadUser()
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
    setProfile(null)
  }

  const refreshProfile = async () => {
    if (user) {
      const p = await profileService.getProfile(user.$id)
      setProfile(p)
    }
  }

  // Check if user can watch (free tier: 3/day limit)
  const canWatch = () => {
    if (!profile) return false
    if (profile.subscription_tier !== 'free') return true
    return (profile.watch_count || 0) < 3
  }

  const incrementWatchCount = async () => {
    if (profile && profile.subscription_tier === 'free') {
      const today = new Date().toDateString()
      if (profile.last_watch_date !== today) {
        await profileService.updateProfile(profile.$id || user.$id, {
          watch_count: 1,
          last_watch_date: today
        })
      } else {
        await profileService.updateProfile(profile.$id || user.$id, {
          watch_count: (profile.watch_count || 0) + 1
        })
      }
      await refreshProfile()
    }
  }

  const value = {
    user, profile, loading,
    register, login, logout,
    refreshProfile, canWatch, incrementWatchCount,
    isLoggedIn: !!user,
    isPremium: profile?.subscription_tier === 'premium',
    isBasic: profile?.subscription_tier === 'basic' || profile?.subscription_tier === 'premium',
    tier: profile?.subscription_tier || 'free'
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
