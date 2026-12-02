/** Puerto + adaptador mínimo para guardar el token de sesión. */
export interface TokenStore {
  get(): string | null
  set(token: string): void
  clear(): void
}

const KEY = 'football.token'

export const tokenStorage: TokenStore = {
  get: () => localStorage.getItem(KEY),
  set: (token) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
}
