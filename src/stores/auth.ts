import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { resetAbility, updateAbility } from '@/app/ability'
import { authApi } from '@/api/auth'
import { TOKEN_KEY } from '@/api/http'
import type { Me } from '@/types/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))
  const user = ref<Me | null>(null)
  const isAuthenticated = computed(() => token.value !== null)

  function setUser(value: Me | null): void {
    user.value = value

    if (value) {
      updateAbility(value.abilities)
    } else {
      resetAbility()
    }
  }

  async function login(email: string, password: string): Promise<void> {
    const result = await authApi.login(email, password)

    token.value = result.access_token
    localStorage.setItem(TOKEN_KEY, result.access_token)

    setUser(result.user)
  }

  /** Recupera el perfil tras recargar la página. Si el token ya no sirve, limpia la sesión. */
  async function restore(): Promise<void> {
    if (!token.value || user.value) return
    try {
      user.value = await authApi.me()
    } catch {
      clear()
    }
  }

  async function logout(): Promise<void> {
    try {
      await authApi.logout()
    } catch {
      // Si el token ya venció, igualmente cerramos sesión localmente.
    }
    clear()
  }

  function clear(): void {
    token.value = null
    setUser(null)
    localStorage.removeItem(TOKEN_KEY)
  }

  return { token, user, isAuthenticated, login, restore, logout, clear }
})
