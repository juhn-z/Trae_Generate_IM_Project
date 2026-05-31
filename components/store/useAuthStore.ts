import { create } from 'zustand'

interface User {
  id: string
  username: string
  role: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (user: User) => void
  logout: () => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  
  login: (user: User) => {
    set({ 
      user, 
      isAuthenticated: true, 
      isLoading: false 
    })
  },
  
  logout: () => {
    set({ 
      user: null, 
      isAuthenticated: false, 
      isLoading: false 
    })
  },
  
  checkAuth: async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const data = await response.json()
        set({ 
          user: data.user, 
          isAuthenticated: true, 
          isLoading: false 
        })
      } else {
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false 
        })
      }
    } catch (error) {
      console.error('检查认证状态失败:', error)
      set({ 
        user: null, 
        isAuthenticated: false, 
        isLoading: false 
      })
    }
  },
}))
