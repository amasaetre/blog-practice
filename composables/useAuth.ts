import type { AuthUser } from '~/types/models'

interface AuthResponse {
  user: AuthUser | null
}

export const useAuth = () => {
  const user = useState<AuthUser | null>('auth:user', () => null)
  const loading = useState<boolean>('auth:loading', () => false)

  const fetchMe = async () => {
    loading.value = true
    try {
      const headers = process.server ? useRequestHeaders(['cookie']) : undefined
      const response = await $fetch<AuthResponse>('/api/auth/me', { headers })
      user.value = response.user
      return response.user
    } finally {
      loading.value = false
    }
  }

  const register = async (payload: { name: string; email: string; password: string }) => {
    const response = await $fetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: payload
    })
    user.value = response.user
    return response.user
  }

  const login = async (payload: { email: string; password: string }) => {
    const response = await $fetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: payload
    })
    user.value = response.user
    return response.user
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
  }

  const updateProfile = async (payload: { name: string; avatarUrl?: string | null }) => {
    const response = await $fetch<AuthResponse>('/api/users/me', {
      method: 'PUT',
      body: payload
    })
    user.value = response.user
    return response.user
  }

  return {
    user,
    loading,
    fetchMe,
    register,
    login,
    logout,
    updateProfile
  }
}
